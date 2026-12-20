// 網站共用圖示：同一種線條風格（24×24、圓角線條、跟著文字顏色）
(function(){
  const P={
    alert:'<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.2"/><path d="M12 17.2v.1"/>',
    box:'<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4Z"/><path d="M3.5 7.5 12 11.5l8.5-4"/><path d="M12 11.5v9"/>',
    meet:'<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.8 19c.6-3.2 2.7-5 5.2-5s4.6 1.8 5.2 5"/><path d="M14 14.2c.8-.5 1.6-.7 2.5-.7 2.1 0 3.8 1.5 4.3 4.5"/>',
    cart:'<path d="M3 4.5h2.2l2.2 10.5h10.2l2-7.5H6.4"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>',
    lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 14.5v2"/>',
    note:'<path d="M14.5 4.5 19.5 9.5 9 20H4v-5Z"/><path d="m12.5 6.5 5 5"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    chat:'<path d="M4 5.5h16v10H10l-4.5 4v-4H4Z"/><path d="M8 10.5h8"/>',
    speaker:'<path d="M4 10v4h3l7 4.5v-13L7 10Z"/><path d="M17.5 9.5a3.5 3.5 0 0 1 0 5"/>',
    search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
    sparkle:'<path d="M12 3.5 13.8 10.2 20.5 12 13.8 13.8 12 20.5 10.2 13.8 3.5 12 10.2 10.2Z"/>',
    chart:'<path d="M5 20V13"/><path d="M12 20V5"/><path d="M19 20v-9"/>',
    link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    arrow:'<path d="M4 12h15"/><path d="m14 7 5 5-5 5"/>',
    swap:'<path d="M4 8h14"/><path d="m14.5 4.5 3.5 3.5-3.5 3.5"/><path d="M20 16H6"/><path d="m9.5 12.5-3.5 3.5 3.5 3.5"/>',
    fee:'<path d="M3.5 7.5 12 3.5l8.5 4v4"/><path d="M3.5 7.5v9L12 20.5"/><path d="M12 11.5 3.5 7.5"/><path d="M17.5 14v6M14.5 17h6"/>'
  };
  window.ic=(n,cls)=>`<svg class="icn${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
})();
