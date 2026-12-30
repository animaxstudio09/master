(() => {
  const s = document.currentScript, id = s.dataset.app || s.dataset.client, api = s.dataset.api || 'https://frosty-lab-a47b.freefire368401.workers.dev';
  const store = 'lic_' + id;
  let box, shown, timer, dev = '';
  try {
    dev = localStorage.getItem('lic_dev') || [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('lic_dev', dev);
  } catch {}
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const el = (tag, text, parent, css) => {
    const e = document.createElement(tag); if (text) e.textContent = text;
    if (css) e.style.cssText = css; parent?.appendChild(e); return e;
  };
  const CSS = `
  *{box-sizing:border-box;margin:0;padding:0}
  .bg{position:absolute;inset:0;overflow:auto;padding:calc(env(safe-area-inset-top) + 18px) 14px 24px;color:#fff;background:radial-gradient(circle at 0 0,#4a12a8 0,transparent 35%),radial-gradient(circle at 100% 100%,#5b0f8f 0,transparent 35%),#0a0424;font:15px/1.5 system-ui,sans-serif;text-align:center}
  .wrap{max-width:430px;margin:auto}
  .lang{display:flex;justify-content:flex-end;gap:6px;margin-bottom:10px}
  .lang button{border:1px solid #7c3aed;border-radius:99px;padding:4px 12px;background:none;color:inherit;font:600 12px system-ui}
  .lang button.on{background:linear-gradient(90deg,#7c3aed,#ec4899);border-color:transparent}
  svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .brand{display:flex;justify-content:center;align-items:center;gap:10px;margin-bottom:16px}
  .brand>svg{width:58px;height:58px;color:#a855f7;filter:drop-shadow(0 0 10px #a855f7)}
  .brand>img{width:58px;height:58px;object-fit:contain;border-radius:12px}
  .brand b{display:block;font-size:30px;font-weight:900;line-height:1.1;letter-spacing:.02em}
  .brand em{font-style:normal;color:#c04bff}
  .brand small{display:block;font-size:12px;opacity:.85}
  .panel{position:relative;margin-bottom:16px;padding:14px;border-radius:22px;border:1.5px solid #8b2cf5;background:rgba(30,12,80,.55);backdrop-filter:blur(10px);animation:glow 3s ease-in-out infinite}
  @keyframes glow{0%,100%{box-shadow:0 0 10px #7c3aed77}50%{box-shadow:0 0 26px #c026d3bb}}
  .alert{display:flex;align-items:center;gap:12px;border-color:#ff2d55;background:linear-gradient(135deg,#4c0519,#7f0d2a);animation:red 2.4s ease-in-out infinite}
  @keyframes red{0%,100%{box-shadow:0 0 14px #ff2d5588}50%{box-shadow:0 0 34px #ff2d55}}
  .shield{flex:none;width:84px;color:#ff5470;filter:drop-shadow(0 0 12px #ff2d55)}
  .shield svg{width:84px;height:84px;stroke-width:1.4}
  .alert>div:last-child{flex:1;min-width:0}
  h2{font-size:1.45em;font-weight:900;line-height:1.25}
  h2 em{font-style:normal;color:#ff3348}
  .price{font-weight:800;font-size:1.05em}
  .price b{color:#ffd21f;font-size:1.6em}
  .alert p{font-size:.82em;opacity:.9}
  .head{display:flex;align-items:center;gap:10px;margin:-14px -14px 14px;padding:11px 16px;border-radius:20px 20px 0 0;background:linear-gradient(90deg,#6d28d9aa,transparent);font-weight:800;text-align:left}
  .method{position:relative;padding:16px;border-radius:18px;border:2px solid var(--c);background:linear-gradient(135deg,color-mix(in srgb,var(--c) 45%,#14042e),#14042e);box-shadow:0 0 22px var(--c);text-align:left}
  .tick{position:absolute;top:-11px;right:-7px;width:30px;height:30px;border-radius:50%;background:#d946ef;display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px #d946ef}
  .who{display:flex;align-items:center;gap:14px}
  .who img,.badge{width:64px;height:64px;flex:none;border-radius:14px;object-fit:contain;background:#fff;padding:4px}
  .badge{display:flex;align-items:center;justify-content:center;color:var(--c);font:900 30px system-ui}
  .who b{display:block;font-size:1.3em}
  .row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;padding:10px 12px;border-radius:12px;background:#0008}
  .num{font-size:1.3em;font-weight:800;letter-spacing:.05em;word-break:break-all}
  .copy{flex:none;border:0;border-radius:9px;padding:8px 14px;background:var(--c);color:#fff;font:700 13px system-ui}
  .method p{margin-top:10px;font-size:.9em;opacity:.9}
  .method>img{display:block;max-width:100%;max-height:220px;margin:12px auto 0;border-radius:12px}
  .field{display:flex;align-items:center;gap:12px;margin-bottom:11px;padding:0 14px;border-radius:var(--r);border:1.5px solid #6d28d9;background:#0d0530;transition:.25s}
  .field:focus-within{border-color:#ec4899;box-shadow:0 0 16px #ec489988}
  .field input{flex:1;min-width:0;padding:14px 0;border:0;outline:0;background:none;color:inherit;font:16px system-ui}
  .field input::placeholder{color:currentColor;opacity:.65}
  .main{display:flex;justify-content:center;align-items:center;gap:10px;width:100%;margin-top:4px;padding:16px;border:0;border-radius:99px;background:var(--btn,linear-gradient(90deg,#6d28ff,#ff0fa8,#6d28ff));background-size:200% 100%;animation:flow 3s linear infinite;color:#fff;font:800 1.1em system-ui;box-shadow:0 0 24px #d946efaa}
  @keyframes flow{to{background-position:-200% 0}}
  .main:active{transform:scale(.98)}
  .main:disabled{opacity:.55}
  .feats{display:grid;grid-template-columns:repeat(3,1fr);margin:6px 0 16px;font-size:.8em;font-weight:700}
  .feats div{display:flex;justify-content:center;align-items:center;gap:7px;text-align:left}
  .feats div+div{border-left:1px solid #ffffff33}
  .feats svg{color:#22c3ff}
  .bad{margin-bottom:14px;padding:10px;border-radius:12px;background:#ff465a2e;border:1px solid #ff465a88}
  .foot{margin-top:8px;font-size:.85em;opacity:.8;white-space:pre-line}
  @media(max-width:380px){.shield,.shield svg{width:64px}.shield svg{height:64px}.alert h2{font-size:1.2em}}@media(max-width:300px){.shield{display:none}}
  @media(prefers-reduced-motion:reduce){*{animation:none!important}}
  .bg{padding:calc(env(safe-area-inset-top) + 10px) 12px 10px;font-size:14px;line-height:1.35}
  .bg:before,.bg:after{content:"";position:absolute;top:8px;width:54px;height:18px;background:repeating-linear-gradient(120deg,#8b2cf5 0 9px,transparent 9px 18px)}
  .bg:before{left:0}.bg:after{right:0;transform:scaleX(-1)}
  .wrap{min-height:100%;display:flex;flex-direction:column;justify-content:center}
  .wrap>*{flex:none}
  .lang{justify-content:center;margin:0 0 6px}
  .lang button{padding:2px 10px;font-size:11px}
  .brand{margin-bottom:8px;gap:8px}
  .brand>svg,.brand>img{width:44px;height:44px}
  .brand b{font-size:25px}.brand small{font-size:11px}
  .panel{margin-bottom:9px;padding:9px;border-radius:16px}
  .alert{gap:8px;padding:10px 8px}
  .shield{width:76px}.shield svg{width:76px;height:76px}
  h2,.alert h2{font-size:21px;white-space:nowrap}
  .price{font-size:15px}.price b{font-size:23px}
  .alert p{margin-top:2px;font-size:11.5px}
  .head{margin:-9px -9px 9px;padding:6px 12px;border-radius:14px 14px 0 0}
  .head svg{width:20px;height:20px}
  .method{padding:9px 10px;border-radius:13px}
  .tick{width:24px;height:24px;top:-8px;right:-5px}.tick svg{width:16px;height:16px}
  .who{gap:10px}
  .who img,.badge{width:74px;height:54px;border-radius:10px}
  .who>div{flex:1;min-width:0;border-left:1px solid #ffffff55;padding-left:10px}
  .who b{font-size:15px}.who span{font-size:11px;opacity:.8}
  .num{display:block;font-size:18px;opacity:1}
  .who span.num{font-size:18px;opacity:1}
  .copy{padding:6px 9px;font-size:11px}
  .method p{margin-top:6px;font-size:11.5px}
  .method>img{max-height:130px;margin-top:8px}
  .field{margin-bottom:7px;gap:10px;padding:0 11px}
  .field svg{width:19px;height:19px}
  .field input{padding:9px 0}
  .main{margin-top:1px;padding:11px;font-size:16px}
  .feats{margin:0 0 6px;font-size:11px}.feats svg{width:21px;height:21px}
  .bad{margin-bottom:8px;padding:6px}
  .foot{margin-top:2px;font-size:11.5px}
  .who img,.badge{width:58px}.who span.badge{font-size:28px;opacity:1;background:#fff}
  .who{gap:8px}.who>div{padding-left:8px}.who span.num{font-size:17px;letter-spacing:0;white-space:nowrap}
  .apply{flex:none;border:0;border-radius:8px;padding:6px 14px;background:linear-gradient(90deg,#7c3aed,#ec4899);color:#fff;font:700 12px system-ui}
  .deal{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 10px;margin-bottom:8px;padding:7px 10px;border-radius:12px;border:1.5px dashed #34d399;background:#064e3b88;box-shadow:0 0 18px #10b98188}
  .deal s{opacity:.65}.deal b{font-size:21px;color:#ffd21f}.deal em{font-style:normal;font-weight:700;font-size:12px;color:#6ee7b7}
  @media(max-width:340px){.shield,.who img,.badge{display:none}}
  .panel,.alert,.main{animation:none;backdrop-filter:none;box-shadow:0 0 14px #7c3aed88}
  .alert{box-shadow:0 0 18px #ff2d5599}
 .unit{flex:none;border:1px solid #8b2cf5;border-radius:9px;padding:6px 10px;background:#1c0b4a;color:#fff;font:700 13px system-ui}
  .life{display:flex;align-items:center;gap:10px;margin-bottom:7px;padding:9px 11px;border-radius:var(--r);border:1.5px solid #b7791f;background:linear-gradient(135deg,#3b2306,#160a38);text-align:left;cursor:pointer}
  .life input{position:absolute;opacity:0;width:1px;height:1px}
  .life .crown{color:#ffd21f;display:flex}.life .crown svg{width:28px;height:28px}
  .life .txt{flex:1}.life b{display:block;font-size:14px}.life small{font-size:11px;opacity:.75}
  .life strong{color:#ffd21f;font-size:16px;white-space:nowrap}
  .life .dot{width:22px;height:22px;border-radius:50%;border:2px solid #ffd21f88;display:flex;align-items:center;justify-content:center;color:transparent}
  .life .dot svg{width:14px;height:14px;stroke-width:3}
  .life:has(input:checked){border-color:#ffd21f;box-shadow:0 0 16px #f59e0b99}
  .life input:checked~.dot{background:#ffd21f;color:#1c0b4a}
  .life input:focus-visible~.dot{outline:2px solid #fff}
  .typing .lang,.typing .brand,.typing .alert,.typing .head,.typing .feats,.typing .foot,.typing .tick,.typing:before,.typing:after{display:none}
  .typing{padding-top:6px}.typing .wrap{justify-content:flex-start}
  .typing .head+.method{margin:0}.typing .badge,.typing .who img{height:40px}
  .typing .panel{margin-bottom:6px;padding:7px}.typing .method{padding:6px 8px}
  .typing .field{margin-bottom:5px}.typing .field input{padding:7px 0}.typing .gbtn{padding:9px 26px}
  .bg{background:radial-gradient(ellipse at 50% 0,#4c10a8 0,transparent 45%),radial-gradient(ellipse at 100% 100%,#6d12b8 0,transparent 40%),#07021a}
  .fx{position:absolute;inset:0;overflow:hidden;pointer-events:none}
  .fx i{position:absolute;bottom:-12px;width:4px;height:4px;border-radius:50%;background:#e9b8ff;box-shadow:0 0 8px 2px #a855f7;opacity:0;animation:rise 11s linear infinite}
  .fx i:nth-child(3n){width:9px;height:9px;border-radius:0;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);box-shadow:none;background:#fff}
  @keyframes rise{10%,80%{opacity:.7}to{transform:translateY(-105vh) rotate(360deg);opacity:0}}
  .fx b{position:absolute;left:-40%;width:45%;height:2px;background:linear-gradient(90deg,transparent,#d946ef,transparent);transform:rotate(-35deg);opacity:0;animation:streak 7s linear infinite}
  @keyframes streak{0%{transform:translate(0,0) rotate(-35deg);opacity:0}8%{opacity:.8}30%,100%{transform:translate(340%,-60vw) rotate(-35deg);opacity:0}}
  .emblem{position:relative;width:min(170px,21vh);aspect-ratio:1.5;flex:none;animation:float 4s ease-in-out infinite}
  @keyframes float{50%{transform:translateY(-5px)}}
  .emblem>svg,.emblem>img{width:100%;height:100%;object-fit:contain;fill:initial;stroke:none;filter:drop-shadow(0 0 10px #a855f7)}
  .emblem:before{content:"";position:absolute;inset:5% 18%;border-radius:50%;background:radial-gradient(#a855f7aa,transparent 70%);animation:pulse 3s ease-in-out infinite}
  @keyframes pulse{50%{opacity:.35;transform:scale(1.2)}}
  .orbit{position:absolute;left:50%;top:50%;width:76%;aspect-ratio:1;margin:-38% 0 0 -38%;border-radius:50%;border:1.5px dashed #c084fc66;animation:spin 14s linear infinite}
  .orbit u{position:absolute;text-decoration:none;color:#ffd86b;font-size:11px;text-shadow:0 0 6px #ffd21f}
  @keyframes spin{to{transform:rotate(360deg)}}
  .wrap .brand{flex-direction:column;gap:0}.wrap:not(.paying) .brand{order:-1}
  .wrap.paying .brand{flex-direction:row;gap:6px}.paying .emblem{width:82px}
  .brand b{font:italic 900 34px/1 system-ui;letter-spacing:0;filter:drop-shadow(0 3px 0 #3b0764) drop-shadow(0 0 10px #a855f7)}.paying .brand b{font-size:27px}
  .lang button{clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,9px 100%,0 50%);border:0;border-radius:0;background:#2a0d63;padding:6px 18px;font-size:12px}
  .lang button.on{background:linear-gradient(90deg,#7c3aed,#d946ef)}
  .warn{align-self:center;z-index:1;width:44px;height:38px;margin-bottom:-19px;background:linear-gradient(#ff6b7d,#e11d48);clip-path:polygon(50% 0,100% 100%,0 100%);color:#fff;font:900 20px/46px system-ui}
  .wrap .glow{margin-bottom:10px;filter:drop-shadow(0 0 9px #ff1f4b);animation:pulse2 2.6s ease-in-out infinite}
  @keyframes pulse2{50%{filter:drop-shadow(0 0 3px #ff1f4b)}}
  .glow .alert{margin:0;padding:22px 12px 18px;border:0;border-radius:0;box-shadow:none;isolation:isolate;background:linear-gradient(135deg,#ff2d55,#7c3aed 50%,#ff2d55);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 18px,100% calc(100% - 18px),calc(100% - 18px) 100%,18px 100%,0 calc(100% - 18px),0 18px)}
  .glow .alert:before{content:"";position:absolute;inset:2.5px;z-index:-1;clip-path:inherit;background:linear-gradient(135deg,#12031f,#2b0413 70%,#4c0519)}
  .shield{color:#d8b4fe;filter:drop-shadow(0 0 10px #a855f7);animation:float 3.5s ease-in-out infinite}
  .shield+div{border-left:1px solid #fff6;padding-left:8px}
  h2 em,h2 em{color:#f02cf0}.price~p+*,.price+p{margin-top:4px}.paying h2 em{color:#ff3348}
  .load{height:4px;margin-top:10px;overflow:hidden;background:#fff2}
  .load:after{content:"";display:block;width:40%;height:100%;background:linear-gradient(90deg,#d946ef,#ff2d55);animation:load 1.4s ease-in-out infinite}
  @keyframes load{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
  .gbtn{--hex:polygon(20px 0,calc(100% - 20px) 0,100% 50%,calc(100% - 20px) 100%,20px 100%,0 50%);--in:linear-gradient(180deg,#3b0d8f,#14042e);position:relative;isolation:isolate;overflow:hidden;display:flex;flex:none;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0 0 10px;padding:14px 26px;border:0;border-radius:0;clip-path:var(--hex);background:#7c3aed;color:#fff;font:800 17px system-ui;text-decoration:none;box-shadow:none;transition:transform .12s}
  .gbtn:before{content:"";position:absolute;left:-10%;top:50%;width:120%;aspect-ratio:1;margin-top:-60%;z-index:-2;background:conic-gradient(transparent,#fff,#f0abfc,transparent 25%,transparent 50%,#fff,#f0abfc,transparent 75%);animation:spin 4s linear infinite}
  .gbtn:after{content:"";position:absolute;inset:3px;z-index:-1;clip-path:var(--hex);background:linear-gradient(105deg,transparent 40%,#fff4 50%,transparent 60%) 0 0/250% 100%,var(--in);animation:sweep 3.5s linear infinite}
  @keyframes sweep{from{background-position:150% 0,0 0}to{background-position:-100% 0,0 0}}
  .gbtn:active{transform:scale(.95)}.gbtn:disabled{opacity:.7}
  .gbtn.gold{--in:linear-gradient(180deg,#ffd836,#f59e0b);background:#b45309;color:#1a0b00}
  .gbtn.send{--in:var(--btn,linear-gradient(90deg,#6d28d9,#c026d3,#6d28d9));justify-content:center;margin:2px 0 0}
  .gbtn.busy svg{animation:spin .8s linear infinite}
  .apply,.copy{border-radius:0;clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px);padding:8px 14px}
  .copy:active,.apply:active{transform:scale(.92)}.copy.done{background:#16a34a}
  .tick{animation:beat 1.8s ease-in-out infinite}@keyframes beat{50%{transform:scale(1.18)}}
  .paying .emblem{width:66px}.wrap.paying .brand{margin-bottom:4px}.paying .lang{margin-bottom:3px}
  .paying .gbtn{padding-top:9px;padding-bottom:9px;margin-bottom:7px;font-size:15px}.paying .glow .alert{padding:9px 10px}.paying .glow{margin-bottom:7px}
  .paying .feats{padding:3px}
  .field.wrong{border-color:#ff2d55;animation:shake .35s 2}@keyframes shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
  .feats{padding:9px 4px;border:1.5px solid #7c3aed;background:#14063acc;clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%,0 50%)}
  .word{width:min(290px,100%)}.word>svg{stroke:none!important;display:block;width:100%;height:auto;filter:drop-shadow(0 0 9px #a855f7aa)}
  .paying .word{width:min(225px,64%)}.paying .emblem{width:92px}.wrap.paying .brand{gap:2px}
  .sign{display:flex;align-items:center;justify-content:center;gap:8px;opacity:1}
  .sign i{width:52px;height:2px;background:linear-gradient(90deg,transparent,#d946ef)}.sign i:last-child{transform:scaleX(-1)}
  .sign svg{width:20px;height:20px;color:#ffd21f;filter:drop-shadow(0 0 5px #ffd21f);animation:float 3s ease-in-out infinite}
  .sign span{font:italic 800 14px system-ui;letter-spacing:.06em;background:linear-gradient(90deg,#c084fc,#fff,#f0abfc,#c084fc) 0 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sweep2 4s linear infinite}
  @keyframes sweep2{to{background-position:-250% 0}}
  .typing .warn,.typing~.fx{display:none}.typing .glow{display:none}
  @media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important}.fx{display:none}}`;

  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICON = {
    crown: svg('<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.500-2-8-6-8-11V5z"/><path d="M8 15h8l1-6-3 2.500L12 8l-2 3.500L7 9z"/>'),
    lock: svg('<ellipse cx="12" cy="12" rx="11.500" ry="4" transform="rotate(-16 12 12)" opacity=".6"/><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.500-2-8-6-8-11V5z"/><rect x="8.500" y="11" width="7" height="5.500" rx="1"/><path d="M10 11V9.500a2 2 0 014 0V11"/>'),
    wallet: svg('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12h5M6 6l10-3v3"/>'),
    check: svg('<path d="M5 12l5 5 9-10"/>'),
    trxId: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>'),
    amount: svg('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0"/>'),
    sender: svg('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'),
    note: svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>'),
    send: svg('<path d="M21 3L3 10l7 3 3 7zM10 13l5-5"/>'),
    ticket: svg('<path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4zM14 7v10"/>'),
    bolt: svg('<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>'),
    safe: svg('<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.500-2-8-6-8-11V5z"/><path d="M8 12l3 3 5-6"/>'),
    again: svg('<path d="M20 11a8 8 0 00-14-4L4 9M4 4v5h5M4 13a8 8 0 0014 4l2-2M20 20v-5h-5"/>'),
    help: svg('<path d="M4 15v-3a8 8 0 0116 0v3M4 14h3v5H4zM17 14h3v5h-3zM19 19c0 2-3 2-6 2"/>')
  };

  const TEXT = {
    en: {
      expired: ['🔒', 'LICENSE <em>EXPIRED</em>', 'Send money to the number below to renew your license.', 'Please contact the developer to unlock this app.'],
      pending: ['⏳', 'Verifying Payment', 'We have received your details. The app will open automatically once verified.'],
      suspended: ['⛔', 'License Suspended', 'Please contact the developer.'],
      device: ['📵', 'Other Device', 'This license is registered to another phone. Contact the developer.'],
      offline: ['📡', 'No Connection', 'Turn on your internet and try again.'],
      due: 'Amount to pay', s1: 'Choose a method and send money', s2: 'Submit your payment details',
      pick: 'Select Payment Method', wallet: 'Mobile Banking', feats: ['Instant<br>Access', 'Secure<br>Payment', '24/7<br>Support'],
      promo: 'Promo code (optional)', apply: 'Apply', saved: 'You save', bad: 'Invalid promo code',
      eTrx: 'Transaction ID must have at least 6 letters or numbers.', eAmount: 'Enter the amount you sent.', eSender: 'Enter the full 11-digit number you sent from.',
      copy: 'Copy', copied: 'Copied ✓', help: 'Send the exact amount to this number.',
      trxId: 'Transaction ID', amount: 'Amount', sender: 'Sender number', note: 'Reference (optional)',
      submit: 'Submit Payment', retry: 'Check again', rejected: 'Your last payment was rejected: '
    },
    bn: {
      expired: ['🔒', 'লাইসেন্সের মেয়াদ শেষ', 'অ্যাপটি চালু করতে নিচের নিয়মে পেমেন্ট করুন।', 'অ্যাপটি চালু করতে ডেভেলপারের সাথে যোগাযোগ করুন।'],
      pending: ['⏳', 'পেমেন্ট যাচাই হচ্ছে', 'আপনার তথ্য জমা হয়েছে। যাচাই হলে অ্যাপ নিজে থেকেই চালু হবে।'],
      suspended: ['⛔', 'লাইসেন্স স্থগিত', 'ডেভেলপারের সাথে যোগাযোগ করুন।'],
      device: ['📵', 'অন্য ডিভাইস', 'এই লাইসেন্স অন্য ফোনে রেজিস্টার করা। ডেভেলপারের সাথে যোগাযোগ করুন।'],
      offline: ['📡', 'ইন্টারনেট সংযোগ নেই', 'ইন্টারনেট চালু করে আবার চেষ্টা করুন।'],
      due: 'পরিশোধ করতে হবে', s1: 'মাধ্যম বেছে টাকা পাঠান', s2: 'পেমেন্টের তথ্য জমা দিন',
      pick: 'পেমেন্ট মাধ্যম', wallet: 'মোবাইল ব্যাংকিং', feats: ['দ্রুত<br>চালু', 'নিরাপদ<br>পেমেন্ট', '২৪/৭<br>সাপোর্ট'],
      promo: 'প্রোমো কোড (ঐচ্ছিক)', apply: 'যোগ করুন', saved: 'আপনার সাশ্রয়', bad: 'প্রোমো কোডটি সঠিক নয়',
      eTrx: 'Transaction ID কমপক্ষে ৬টি ইংরেজি অক্ষর বা সংখ্যা হতে হবে।', eAmount: 'কত টাকা পাঠিয়েছেন সেটা লিখুন।', eSender: 'যে নম্বর থেকে পাঠিয়েছেন সেটার ১১টি সংখ্যা লিখুন।',
      copy: 'কপি', copied: 'কপি হয়েছে ✓', help: 'এই নম্বরে সঠিক পরিমাণ টাকা পাঠান।',
      trxId: 'Transaction ID', amount: 'কত টাকা পাঠিয়েছেন', sender: 'যে নম্বর থেকে পাঠিয়েছেন', note: 'রেফারেন্স (ঐচ্ছিক)',
      submit: 'পেমেন্ট জমা দিন', retry: 'আবার চেক করুন', rejected: 'আগের পেমেন্ট বাতিল হয়েছে: '
    }
  };
  let plan = { n: 1, unit: 'month', life: false };
  let lang = 'en', chosen = '', deal = null;  // deal: the applied promo
  try { lang = localStorage.getItem('lic_lang') === 'bn' ? 'bn' : 'en'; } catch {}
  // text typed in the panel is shown only in the language it was written in
  const own = (text, fallback) => text && /[\u0980-\u09FF]/.test(text) === (lang === 'bn') ? text : fallback;

  const EMBLEM = `<svg viewBox="0 0 150 100"><defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6a8"/><stop offset="0.5" stop-color="#ffc21f"/><stop offset="1" stop-color="#d97706"/></linearGradient><linearGradient id="es" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#a5a0c8"/><stop offset="1" stop-color="#f5f3ff"/></linearGradient><linearGradient id="ew" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0abfc"/><stop offset="0.5" stop-color="#9333ea"/><stop offset="1" stop-color="#3b0764"/></linearGradient><linearGradient id="ei" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b21b6"/><stop offset="1" stop-color="#12032e"/></linearGradient></defs><g id="wg" fill="url(#ew)" stroke="#f5d0fe" stroke-width=".8"><path d="M50 36C35 30 18 24 3 10c2 17 14 30 45 37z"/><path d="M49 49C35 48 20 43 9 34c4 16 18 26 42 27z"/><path d="M52 63c-12 1-24-2-33-8 6 14 19 22 39 19z"/></g><use href="#wg" transform="matrix(-1 0 0 1 150 0)"/><path d="M75 2l35 12v35c0 24-19 39-35 49-16-10-35-25-35-49V14z" fill="url(#es)"/><path d="M75 8l29 10v31c0 19-15 32-29 41-14-9-29-22-29-41V18z" fill="url(#ei)" stroke="#c084fc" stroke-width="1.5"/><g fill="url(#eg)" stroke="#7c2d12" stroke-width=".8"><path d="M57 62l-6-31 14 13 10-21 10 21 14-13-6 31z"/><path d="M57 66h36l-2 8H59z"/><circle cx="51" cy="30" r="3.5"/><circle cx="75" cy="22" r="4"/><circle cx="99" cy="30" r="3.5"/></g><path d="M75 46l6 8-6 7-6-7z" fill="#e11d48" stroke="#fecdd3"/></svg>`;
  const WORDMARK = `<svg viewBox="0 0 270 84" role="img" aria-label="MODS PRO, Premium Apps and More"><defs><linearGradient id="ts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#f4f2ff"/><stop offset="0.52" stop-color="#aaa4cc"/><stop offset="1" stop-color="#fff"/></linearGradient><linearGradient id="tp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbc2ff"/><stop offset="0.5" stop-color="#e23cf5"/><stop offset="0.52" stop-color="#8b14c9"/><stop offset="1" stop-color="#d05cff"/></linearGradient></defs><g font-family="system-ui,sans-serif" font-weight="900" font-style="italic" font-size="49" text-anchor="middle"><text x="133" y="49" textLength="250" lengthAdjust="spacingAndGlyphs" fill="#4c0d86" stroke="#4c0d86" stroke-width="8" stroke-linejoin="round">MODS PRO</text><text x="133" y="45" textLength="250" lengthAdjust="spacingAndGlyphs" stroke="#180331" stroke-width="4" paint-order="stroke" fill="url(#ts)">MODS <tspan fill="url(#tp)">PRO</tspan></text></g><path d="M38 60h194l12 11-12 11H38L26 71z" fill="#1e0750" stroke="#a855f7" stroke-width="1.5"/><path d="M4 71h18M248 71h18" stroke="#d946ef" stroke-width="3"/><text x="135" y="75.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12.5" font-weight="700" letter-spacing=".8" fill="#fff">PREMIUM APPS &amp; MORE</text></svg>`;

  const hide = () => { box?.remove(); box = shown = null; };
  function announce(ann) {
    let seen; try { seen = localStorage.getItem('mods_ann_seen'); } catch {}
    if (!ann?.id || ann.id === seen) return;
    try { localStorage.setItem('mods_ann_seen', ann.id); } catch {}
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.6)';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      .c{max-width:380px;width:100%;background:#17093A;border:1.5px solid #8b2cf5;border-radius:20px;padding:20px;color:#fff;text-align:center;font:15px/1.5 system-ui,sans-serif;box-shadow:0 0 30px #8b2cf5aa}
      img{max-width:100%;max-height:160px;border-radius:12px;margin-bottom:10px;object-fit:cover}
      h3{font-size:1.2em;margin-bottom:6px}p{opacity:.9;margin-bottom:14px;white-space:pre-line}
      a,button{display:inline-block;margin:4px;padding:10px 20px;border-radius:99px;border:0;font:700 14px system-ui;text-decoration:none;cursor:pointer}
      .go{background:linear-gradient(90deg,#7c3aed,#ec4899);color:#fff}.x{background:#ffffff22;color:#fff}</style>
      <div class="c">
        ${ann.imageUrl ? `<img src="${esc(ann.imageUrl)}">` : ''}
        ${ann.title ? `<h3>${esc(ann.title)}</h3>` : ''}
        ${ann.message ? `<p>${esc(ann.message)}</p>` : ''}
        ${ann.buttonLink ? `<a class="go" href="${esc(ann.buttonLink)}" target="_blank" rel="noopener">${esc(ann.buttonText || 'OK')}</a>` : ''}
        <button class="x" id="x">${ann.buttonLink ? 'Close' : esc(ann.buttonText || 'OK')}</button>
      </div>`;
    root.getElementById('x').onclick = () => host.remove();
    document.body.append(host);
  }
  function screen(kind, d) {
    const sig = kind + JSON.stringify(d || {});
    if (sig === shown) return;  // do not wipe a half-filled form
    hide(); shown = sig;
    const L = TEXT[lang], t = d?.design || {};
    const cfg = kind === 'expired' && d?.paymentConfig?.methods?.length ? d.paymentConfig : null;
    const [icon, head, msg, noPay] = L[kind];
    box = el('div', '', document.body, 'position:fixed;inset:0;z-index:2147483647');
    const root = box.attachShadow({ mode: 'open' });  // the app's own CSS cannot break this screen
    el('style', CSS, root);
    const bg = el('div', '', root); bg.className = 'bg';
    const fx = el('div', '', root); fx.className = 'fx';
    for (let n = 0; n < 14; n++) el('i', '', fx, `left:${(n * 37) % 97}%;animation-delay:-${(n * 1.7) % 11}s`);
    el('b', '', fx, 'top:45%'); el('b', '', fx, 'top:88%;animation-delay:3.5s');
    const view = window.visualViewport;
    let full = 0, width = 0;
    const fit = () => {
      if (!view || view.scale > 1.05) return;
      const host = root.host;
      if (!host.isConnected) return view.removeEventListener('resize', fit);
      if (view.width !== width) { width = view.width; full = 0; }  // phone was rotated
      full = Math.max(full, view.height);
      host.style.top = view.offsetTop + 'px'; host.style.height = view.height + 'px'; host.style.bottom = 'auto';
      const typing = view.height < full * .75 && root.activeElement?.tagName === 'INPUT';
      if (typing === bg.classList.contains('typing')) return;
      bg.classList.toggle('typing', typing);
      if (typing) setTimeout(() => root.activeElement?.scrollIntoView({ block: 'nearest' }), 50);
      else bg.scrollTop = 0;
    };
    view?.addEventListener('resize', fit);
    bg.addEventListener('focusin', () => setTimeout(fit, 300));
    fit();
    if (t.bg) bg.style.background = t.bg2 ? `linear-gradient(${t.bg},${t.bg2})` : t.bg;
    if (t.text) bg.style.color = t.text;
    if (t.font) bg.style.fontFamily = t.font;
    if (t.fontSize) bg.style.fontSize = t.fontSize + 'px';
    bg.style.setProperty('--r', (t.radius ?? 14) + 'px');
    if (t.button) bg.style.setProperty('--btn', t.button);
    const add = (tag, cls, text, parent) => { const e = el(tag, text, parent); if (cls) e.className = cls; return e; };
    // markup() is only for the fixed icons and texts written in this file
    const markup = (cls, html, parent) => { const e = add('div', cls, '', parent); e.innerHTML = html; return e; };
    const wrap = add('div', 'wrap', '', bg), switcher = add('div', 'lang', '', wrap);
    [['en', 'English'], ['bn', 'বাংলা']].forEach(([code, name]) => {
      const b = add('button', lang === code ? 'on' : '', name, switcher);
      b.onclick = () => {
        if (lang === code) return;
        const typed = [...root.querySelectorAll('input')].map(i => [i.name, i.value]);
        lang = code;
        try { localStorage.setItem('lic_lang', code); } catch {}
        shown = null; screen(kind, d);
        typed.forEach(([n, v]) => { const i = box.shadowRoot.querySelector(`input[name="${n}"]`); if (i && n !== 'method') i.value = v; });
      };
    });
    const pic = (u, parent) => { el('img', '', parent).src = u; };
    if (t.banner) pic(t.banner, wrap);
    const brand = add('div', 'brand', '', wrap);
    const emblem = add('div', 'emblem', '', brand);
    if (t.logo) pic(t.logo, emblem); else emblem.innerHTML = EMBLEM;
    markup('orbit', '<u style="left:6%;top:12%">✦</u><u style="right:4%;top:30%">✦</u><u style="left:45%;bottom:-6px">✦</u>', emblem);
    markup('word', WORDMARK, brand);
    if (cfg) wrap.classList.add('paying'); else add('div', 'warn', '!', wrap);
    const alertBox = add('div', 'panel alert', '', add('div', 'glow', '', wrap));
    markup('shield', ICON.lock, alertBox);
    const info = add('div', '', '', alertBox);
    const h = add('h2', '', '', info), custom = kind === 'expired' && own(t.title, '');
    if (custom) h.textContent = custom; else h.innerHTML = head.includes('<em>') ? head : head.replace(/(\S+)$/, '<em>$1</em>');
    if (cfg) {
      const price = add('div', 'price', 'Amount: ', info);
      add('b', '', 'BDT ' + cfg.amount, price);
    }
    const fallback = kind === 'expired' && !cfg ? noPay : msg;
    add('p', '', kind === 'expired' ? own(t.subtitle, fallback) : fallback, info);
    if (kind === 'pending') add('div', 'load', '', info);
    if (kind === 'expired' && d?.payment?.status === 'REJECTED') add('div', 'bad', L.rejected + (lang === 'en' && /[\u0980-\u09FF]/.test(d.payment.reason) ? 'Transaction ID or amount did not match' : d.payment.reason), wrap);
    if (d?.contact) {
      const l = add('a', 'gbtn gold', '', wrap); l.innerHTML = ICON.help + '<span></span><b>›</b>';
      l.querySelector('span').textContent = d.contact.text; l.href = d.contact.url; l.target = '_blank'; l.rel = 'noopener';
    }
    if (cfg) payForm(cfg, d.pricing, t, wrap, add, markup, L);
    else if (kind !== 'suspended') {
      const b = add('button', 'gbtn', '', wrap); b.innerHTML = ICON.again + `<span>${L.retry}</span><b>»</b>`;
      b.onclick = () => {
        b.disabled = true; b.classList.add('busy');
        // keep the spinner visible long enough to be seen
        Promise.all([check(), new Promise(r => setTimeout(r, 700))]).finally(() => { b.disabled = false; b.classList.remove('busy'); });
      };
    }
    markup('feats', ['bolt', 'safe', 'help'].map((k, i) => `<div>${ICON[k]}<span>${L.feats[i]}</span></div>`).join(''), wrap);
    if (t.support) add('p', 'foot', t.support, wrap);
    const foot = add('p', 'foot sign', '', wrap);
    foot.innerHTML = '<i></i>' + ICON.crown + '<span></span><i></i>';
    foot.querySelector('span').textContent = t.footer || 'Made by Mods Pro';
  }
  function payForm(cfg, pr, t, wrap, add, markup, L) {
    const m = cfg.methods[0];  // only the method selected in the master panel
    const color = [[/bkash|বিকাশ/i, '#e2136e'], [/nagad|নগদ/i, '#f6821f'], [/rocket|রকেট/i, '#9b36a8'], [/upay|উপায়/i, '#1565d8']]
      .find(([re]) => re.test(m.name))?.[1] || '#8b5cf6';
    const pick = add('div', 'panel', '', wrap);
    markup('head', ICON.wallet + '<span></span>', pick).lastChild.textContent = L.pick;
    const card = add('div', 'method', '', pick); card.style.setProperty('--c', color);
    markup('tick', ICON.check, card);
    const who = add('div', 'who', '', card);
    const badge = () => { const s = add('span', 'badge', m.name.charAt(0)); who.prepend(s); };
    const name = add('div', '', '', who); add('b', '', m.name, name); add('span', m.number ? 'num' : '', m.number || L.wallet, name);
    if (m.logoUrl) { const i = el('img', ''); i.alt = m.name; i.onerror = () => { i.remove(); badge(); }; i.src = m.logoUrl; who.prepend(i); }
    else badge();
    if (m.number) {
      const c = add('button', 'copy', L.copy, who);
      c.onclick = () => navigator.clipboard?.writeText(m.number).then(() => { c.textContent = L.copied; c.classList.add('done'); setTimeout(() => { c.textContent = L.copy; c.classList.remove('done'); }, 1800); }, () => {});
    }
    if (own(m.instructions, '')) add('p', '', m.instructions, card);
    if (m.qrUrl) { const i = add('img', '', '', card); i.alt = 'QR'; i.src = m.qrUrl; }
    const form = add('form', 'panel', '', wrap);
    const method = add('input', '', '', form); method.type = 'hidden'; method.name = 'method'; method.value = m.name;
    [['trxId', 'text'], ['amount', 'decimal'], ['sender', 'tel']].forEach(([n, mode]) => {
      const field = markup('field', ICON[n], form);
      const i = add('input', '', '', field); i.name = n; i.placeholder = L[n]; i.setAttribute('aria-label', L[n]); i.inputMode = mode; i.required = true;
    });
    let count, unit, life;
    const SIZE = { day: 1, week: 7, month: 30, year: 365 };
    const total = () => Math.floor(Number(count?.value) || 0) * SIZE[unit?.value || 'day'];
    if (pr) {
      const f = markup('field', ICON.note, form);
      count = add('input', '', '', f); count.name = 'count'; count.type = 'number'; count.min = 1; count.value = plan.n; count.setAttribute('aria-label', 'Duration');
      unit = add('select', 'unit', '', f); unit.name = 'unit'; unit.setAttribute('aria-label', 'Duration unit');
      for (const [v, n] of [['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']]) add('option', '', n, unit).value = v;
      unit.value = plan.unit;
      if (pr.lifetime > 0) {
        const l = add('label', 'life', '', form); life = add('input', '', '', l); life.type = 'checkbox'; life.name = 'lifetime'; life.checked = plan.life;
        markup('crown', ICON.crown, l);
        const txt = add('div', 'txt', '', l); add('b', '', 'Lifetime Access', txt); add('small', '', 'Pay once, no expiry', txt);
        add('strong', '', 'BDT ' + pr.lifetime, l); markup('dot', ICON.check, l);
        count.disabled = unit.disabled = life.checked;
      }
    }
    const base = () => !pr ? Number(cfg.amount) : life?.checked ? pr.lifetime : Math.round(pr.annual * total() * 100 / 365) / 100;
    const line = markup('field', ICON.ticket, form);
    const code = add('input', '', '', line); code.name = 'promo'; code.placeholder = L.promo; code.setAttribute('aria-label', L.promo); code.maxLength = 30;
    const apply = add('button', 'apply', L.apply, line); apply.type = 'button';
    const result = add('div', '', '', form), top = wrap.querySelector('.price b');
    const show = () => {
      result.textContent = ''; result.className = deal ? 'deal' : '';
      const pay = deal ? deal.final : base();
      top.textContent = 'BDT ' + pay;
      form.querySelector('input[name="amount"]').value = pay || '';
      if (!deal) return;
      add('s', '', '৳' + deal.price, result); add('span', '', '→', result); add('b', '', '৳' + deal.final, result);
      add('em', '', `${L.saved} ৳${deal.discount}`, result);
    };
    if (deal && deal.price !== base()) deal = null;
    if (deal) code.value = deal.code;
    show();
    if (pr) {
      const change = () => {
        plan = { n: count.value, unit: unit.value, life: !!life?.checked };
        count.disabled = unit.disabled = plan.life;
        deal = null; show();
      };
      count.oninput = unit.onchange = change;
      if (life) life.onchange = change;
    }
    code.oninput = () => { deal = null; show(); };
    apply.onclick = async () => {
      if (!code.value.trim()) return;
      apply.disabled = true;
      try {
        const r = await fetch(api + '/applyPromo', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId: id, code: code.value, days: total(), lifetime: life?.checked }) });
        const j = await r.json();
        if (!r.ok) throw new Error(r.status === 429 ? j.error : L.bad);
        deal = j; code.value = j.code; show();
      } catch (x) {
        deal = null; show(); result.className = 'bad'; result.textContent = x.message;
      }
      apply.disabled = false;
    };
    const btn = add('button', 'gbtn send', '', form); btn.innerHTML = ICON.send; add('span', '', own(t.buttonText, L.submit), btn);
    form.onsubmit = async e => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(form));
      const wrong = v.trxId.replace(/[^a-z0-9]/gi, '').length < 6 ? ['trxId', L.eTrx]
        : !(Number(v.amount) > 0) ? ['amount', L.eAmount]
        : !/^\+?\d{11,14}$/.test(v.sender.trim()) ? ['sender', L.eSender]
        : pr && !life?.checked && (total() < pr.min || total() > pr.max) ? ['count', `Choose between ${pr.min} and ${pr.max} days.`] : null;
      if (wrong) {
        const bad = form.querySelector(`input[name="${wrong[0]}"]`), box2 = bad.parentElement;
        box2.classList.add('wrong'); setTimeout(() => box2.classList.remove('wrong'), 900);
        alert(wrong[1]); bad.focus(); return;
      }
      btn.disabled = true; btn.classList.add('busy'); btn.querySelector('svg').outerHTML = ICON.again;
      try {
        const r = await fetch(api + '/submitPayment', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId: id, device: dev, ...Object.fromEntries(new FormData(form)), days: total() }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        check();
      } catch (x) { alert(x.message); btn.disabled = false; btn.classList.remove('busy'); btn.querySelector('svg').outerHTML = ICON.send; }
    };
  }
  async function check() {
    try {
      const d = await (await fetch(api + '/checkLicense?clientId=' + id + '&device=' + dev)).json();
      try { localStorage.setItem(store, JSON.stringify({ allowed: d.allowed, status: d.status, at: Date.now(), until: d.left ? Date.now() + d.left : 0 })); } catch {}
      clearTimeout(timer);
      if (d.left < 3e5) timer = setTimeout(check, d.left + 1000);  // lock right when a short trial ends
      if (d.allowed) { announce(d.announcement); return hide(); }
      if (d.status === 'SUSPENDED') screen('suspended', { design: d.design });
      else if (d.status === 'DEVICE_BLOCKED') screen('device', { contact: d.contact });
      else if (d.payment?.status === 'PENDING') screen('pending');
      else screen('expired', d);
    } catch {
      let c; try { c = JSON.parse(localStorage.getItem(store)); } catch {}
      if (c?.allowed && Date.now() - c.at < 864e5 && !(c.until && Date.now() > c.until)) return;
      if (!box) screen('offline');
    }
  }
  const start = () => { check(); setInterval(check, 300000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });  // back to the app: check at once
  };
  document.body ? start() : addEventListener('DOMContentLoaded', start);
})();

// ===== Developer Profile =====
;(() => {
  const DB = 'https://mod098-default-rtdb.firebaseio.com/devProfile';
  const tag = document.currentScript;
  const key = tag && (tag.dataset.key || tag.dataset.app || tag.dataset.client);
  if (!key || !/^[\w-]+$/.test(key)) return;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const get = p => fetch(`${DB}/${p}.json`).then(r => r.ok ? r.json() : null);
  let info, sent = false;

  function ping() {
    if (sent) return;
    sent = true;
    let id;
    try { id = localStorage.getItem('dp_id'); } catch (e) {}
    if (!id) {
      id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      try { localStorage.setItem('dp_id', id); } catch (e) {}
    }
    fetch(`${DB}/installs/${key}/${id}.json`, { method: 'PUT', body: '{".sv":"timestamp"}' }).catch(() => {});
  }

  // marker first, then data-target, then a ".menu" that looks like a profile menu
  function spot() {
    const m = document.querySelector('[data-dev-profile]');
    if (m) return m;
    if (tag.dataset.target) return document.querySelector(tag.dataset.target);
    return [...document.querySelectorAll('.menu')].find(e => /log ?out|edit profile|লগ ?আউট/i.test(e.textContent));
  }

  function add() {
    const box = spot();
    if (!box || box.querySelector('.dp-btn')) return;
    box.querySelectorAll('[data-v="developer"]').forEach(b => b.style.display = 'none');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dp-btn';
    b.innerHTML = '<span class="ic" style="background:#e1f4fb;color:#0369a1">&lt;/&gt;</span>Developer Profile<span class="ch">›</span>';
    if (!box.classList.contains('menu'))
      b.style.cssText = 'display:flex;gap:12px;align-items:center;width:100%;padding:14px;margin:8px 0;border:1px solid #8884;border-radius:14px;background:transparent;color:inherit;font:inherit';
    b.onclick = open;
    box.insertBefore(b, box.querySelector('.danger'));
    ping();
  }

  function open() {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;background:#0d0b1a;color:#fff;padding:calc(env(safe-area-inset-top) + 16px) 20px 32px;text-align:center;font-family:system-ui,sans-serif';
    const num = String(info.whatsapp || '').replace(/\D/g, '');
    d.innerHTML = `<div style="max-width:420px;margin:auto">
      <button data-x style="display:block;background:#fff2;color:#fff;border:0;border-radius:12px;padding:10px 16px">← Back</button>
      ${/^https:\/\//.test(info.photo) ? `<img src="${esc(info.photo)}" alt="" style="width:136px;height:136px;border-radius:50%;object-fit:cover;border:4px solid #ffd36a;margin-top:24px">` : ''}
      <h2 style="margin:14px 0 4px;font-size:28px">${esc(info.name)}</h2>
      <div style="color:#ffd36a">${esc(info.title)}</div>
      <p style="line-height:1.8;color:#ddd">${esc(info.about)}</p>
      <ul style="list-style:none;padding:0;text-align:left">${String(info.services || '').split('\n').filter(Boolean)
        .map(s => `<li style="padding:12px 0;border-bottom:1px solid #fff2">✅ ${esc(s)}</li>`).join('')}</ul>
      ${num ? `<a href="https://wa.me/${num}" target="_blank" rel="noopener" style="display:block;margin-top:20px;padding:16px;border-radius:16px;background:#128c7e;color:#fff;font-weight:700;text-decoration:none">Message on WhatsApp</a>` : ''}</div>`;
    d.querySelector('[data-x]').onclick = () => d.remove();
    document.body.append(d);
  }

  async function start() {
    const k = await get('keys/' + key);
    if (!k || !k.active) return;
    info = await get('info');
    if (!info) return;
    add();
    new MutationObserver(add).observe(document.body, { childList: true, subtree: true });
  }
  const go = () => start().catch(e => console.warn('developer profile', e));
  document.body ? go() : addEventListener('DOMContentLoaded', go);
})();
