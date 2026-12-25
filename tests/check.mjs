// 上線前檢查：node tests/check.mjs（不連資料庫，用假資料；這個 repo 是公開的，不要放真的客人帳號）
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const root=new URL('../site/',import.meta.url);
const read=f=>fs.readFileSync(new URL(f,root),'utf8');
const script=f=>read(f).match(/<script type="module">([\s\S]*?)<\/script>/)[1];

// 1. 三個頁面和共用檔的語法
for(const f of ['app/index.html','order/index.html','track/index.html'])execFileSync(process.execPath,['--check','--input-type=module','-'],{input:script(f),stdio:['pipe','inherit','inherit']});
for(const f of ['icons.js','app/config.js'])new Function(read(f));

// 2. 把管理頁載進來（瀏覽器和 Firebase 都用假的），測分貨、順位、分包、金額
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:any(),set:()=>true,apply:()=>any(),construct:()=>any()});
class FieldPath{constructor(...a){this.a=a}}
const names=[...script('app/index.html').matchAll(/import \{([^}]*)\}/g)].flatMap(m=>m[1].split(','));
const env={window:{FIREBASE_CONFIG:{}},document:any(),navigator:{userAgent:''},location:{hash:'',search:'',href:'https://x.test/app/',origin:'https://x.test'},localStorage:any(),history:any(),addEventListener(){},setInterval(){},ic:()=>'',...Object.fromEntries(names.map(n=>[n,any()])),FieldPath};
const src=script('app/index.html').replace(/^import .*$/gm,'').trimEnd().replace(/\}$/,`return{slipPlan,slipAfter,slipDups,nameHit,slipUnits,slipMatch,slipCtx,parseSlips,alloc,batchAlloc,orderPkgs,info,nextSeq,queueAddons,flat,
  load:d=>{products=d.products;orders=d.orders;trips=d.trips||[];cfg={rate:4,...d.cfg}}}}`);
const T=new Function(...Object.keys(env),src)(...Object.values(env));
const P=(o={})=>({id:'a',name:'吊飾',twd:100,hkd:10,variants:['喆'],bought:{'喆':2},...o});
const O=(id,seq,o={})=>({id,seq,customer:id,status:'已確認',items:[{p:'a',v:'喆',q:1}],...o});

// 先下單先分到；Ruby／Hunghua 最優先；取消的不分
T.load({products:[P()],orders:[O('c1',1),O('c2',2),O('Ruby',3),O('c0',0,{status:'取消'})]});
let A=T.alloc();
assert.deepEqual(['c1','c2','Ruby','c0'].map(k=>A.res[k+'|0'].g),[1,0,1,0]);
// 金額只收買到的，運費另外加
T.load({products:[P({done:true})],orders:[O('c1',1,{items:[{p:'a',v:'喆',q:3}],shipFee:50})]});
A=T.alloc();assert.equal(T.info(O('c1',1,{items:[{p:'a',v:'喆',q:3}],shipFee:50}),A).due,250);
// 新單排在所有加購後面
T.load({products:[P()],orders:[O('c1',5),O('c2',6,{items:[{p:'a',v:'喆',q:1,seq:9}]})]});
assert.equal(T.nextSeq(),10);
assert.match(script('app/index.html'),/seq:d\.seq\?\?nextSeq\(\)/);
// 編輯時加量的部分排到最後，原本的不動
assert.deepEqual(T.queueAddons([{p:'a',v:'喆',q:1}],[{p:'a',v:'喆',q:2}]),[{p:'a',v:'喆',q:1},{p:'a',v:'喆',q:1,seq:10}]);
// 賣貨便照到貨批次拆包；「到齊一起出」合成最晚那包
const two={items:[{p:'a',v:'喆',q:2}]},cfg={batches:['早','晚']},trips=[{at:1,arr:'早',items:{'a|喆':1}},{at:2,arr:'晚',items:{'a|喆':1}}];
for(const [tog,keys] of [[false,['賣貨便｜早','賣貨便｜晚']],[true,['賣貨便｜晚']]]){
  const o=O('c1',1,{...two,tog});T.load({products:[P()],orders:[o],trips,cfg});A=T.alloc();
  assert.deepEqual(Object.keys(T.orderPkgs(o,A,T.batchAlloc(A)).pk),keys)}
// update 是逐鍵合併：只會寫到有列出來的那一鍵
assert.deepEqual(T.flat({shop:{x:1}}).map(x=>x.a||x),[['shop','x'],1]);
// 貼紙對照：遮罩姓名、同一人兩張、別檔的帳號
for(const [q,n,x] of [['陳安','陳*安',true],['陳小安','陳*安',true],['陳*安','陳*安',true],['陳','陳*安',true],['陳雲','陳*安',false],['林小安','陳*安',false],['温彤','溫*彤',true]])assert.equal(T.nameHit(q,n),x,q+' '+n);
assert.deepEqual(T.slipUnits('手機支架喆 x1 俊 x2').map(u=>u.name+u.mem),['手機支架喆','手機支架俊','手機支架俊']);
const slips=T.parseSlips([[['x'],['訂單編號','收件人姓名','取件地址','商品名稱\n(品名/規格)','狀態'],['N1','王*明','甲門市','c1 吊飾喆 x1','訂單成立'],['N2','王*明','甲門市','c1 吊飾喆x1','訂單成立'],['N3','李*華','乙門市','c2吊飾喆 x1','訂單成立'],['N4','張*美','丙門市','c9 吊飾喆 x1','訂單成立'],['N5','張*美','丙門市','c9 吊飾喆 x1','已取消']]]);
assert.deepEqual(slips.map(s=>s.a),['c1','c1','c2','c9']);
T.load({products:[P({bought:{'喆':4}})],orders:[O('c1',1,{items:[{p:'a',v:'喆',q:2}]}),O('c2',2)],cfg:{slips:Object.fromEntries(slips.map(s=>[s.no,s]))}});
assert.deepEqual(slips.map(s=>T.slipMatch(s,T.slipCtx()).st),['split','split','ok','none']);
assert.equal(T.slipMatch({no:'M',n:'李*華',s:'',a:'c2',t:''},T.slipCtx()).st,'ok');
assert.ok(!/\['t',/.test(script('app/index.html').match(/const SLF=.*/)[0]),'品項不開放修改');
// 同名記號：不同客人才算，同一人兩張不算
assert.equal(T.slipDups()('王*明'),0);assert.equal(T.slipDups([{n:'陳*安',a:'x'},{n:'陳*安',a:'y'}])('陳*安'),2);
// 再匯入是合併：手動改過的欄位留著、Excel 沒有的先留著、手動加的單換成正式單
const S1={no:'N1',n:'王*明',s:'甲',a:'c1',t:'吊飾喆 x1',d:'',m:''};
T.load({products:[P()],orders:[],cfg:{slips:{N1:{...S1,s:'改過',ed:['s']},N2:{...S1,no:'N2',a:'c2'},M1:{...S1,no:'M1',a:'c3',man:true}}}});
const pl=T.slipPlan([{...S1,d:'777'},{...S1,no:'N3',a:'c3'}]);
assert.deepEqual([pl.add,pl.upd,pl.gone.map(x=>x.no),pl.del,pl.set.N1.s,pl.set.N1.d],[1,1,['N2'],['M1'],'改過','777']);
assert.deepEqual(Object.keys(T.slipAfter(pl)).sort(),['N1','N2','N3']);pl.rm=true;assert.deepEqual(Object.keys(T.slipAfter(pl)).sort(),['N1','N3']);
// 內容少寫一件時，只放在有那件商品的那一包，不會跑到別批
const N1={no:'N1',n:'王*明',a:'c1',t:'吊飾喆 x1'},N2={no:'N2',n:'王*明',a:'c1',t:'吊飾漢 x1'};
T.load({products:[P({variants:['喆','漢','奎'],bought:{'喆':1,'漢':1,'奎':1}})],trips:[{at:1,arr:'早',items:{'a|漢':1}},{at:2,arr:'晚',items:{'a|喆':1,'a|奎':1}}],
  orders:[O('c1',1,{items:['喆','漢','奎'].map(v=>({p:'a',v,q:1}))})],cfg:{batches:['早','晚'],slips:{N1,N2}}});
assert.deepEqual([N1,N2].map(s=>{const m=T.slipMatch(s,T.slipCtx());return m.st+m.pk.map(p=>p.k)}),['diff賣貨便｜晚','ok賣貨便｜早']);
// 姓名、門市只留在管理頁，不會帶到 public/
assert.ok(!/slips/i.test(script('app/index.html').match(/function pubPkgs[\s\S]*?function loginView/)[0]));
console.log('檢查通過');
