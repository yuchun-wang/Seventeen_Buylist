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
const src=script('app/index.html').replace(/^import .*$/gm,'').trimEnd().replace(/\}$/,`return{alloc,batchAlloc,orderPkgs,info,nextSeq,queueAddons,flat,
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
console.log('檢查通過');
