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
  .emblem>svg{stroke:none!important}.wrap .emblem{aspect-ratio:1.27;width:min(165px,20vh)}.wrap.paying .emblem{width:80px}
  .emblem:before{inset:0 8%}.orbit{width:92%;margin:-46% 0 0 -46%;border:2px solid transparent;border-top-color:#f0abfc;border-bottom-color:#22d3ee;animation-duration:6s}
  .paying .orbit{display:none}.glint{animation:glint 3.2s ease-in-out infinite;stroke:none}
  @keyframes glint{0%,30%{transform:translateX(0) skewX(-18deg)}80%,100%{transform:translateX(230px) skewX(-18deg)}}
  .word{width:min(300px,100%)}.word>svg{filter:drop-shadow(0 0 6px #c026d3)}
  .vault{position:relative;flex:none;width:80px;height:80px;display:flex;align-items:center;justify-content:center;perspective:300px}
  .vault i{position:absolute;inset:0;border-radius:50%;border:3px solid transparent;border-top-color:#f0abfc;border-bottom-color:#a855f7;box-shadow:0 0 14px #a855f766;animation:spin 2.4s linear infinite}
  .vault i+i{inset:9px;border-color:transparent;border-left-color:#22d3ee;border-right-color:#ff4d6d;animation:spin 1.6s linear infinite reverse}
  .bg .vault svg{width:38px;height:38px;color:#fff;stroke-width:3.2;filter:drop-shadow(0 0 8px #e879f9);animation:turn 2.4s ease-in-out infinite}
  @keyframes turn{from{transform:perspective(300px) rotateY(0)}to{transform:perspective(300px) rotateY(360deg)}}
  .brand>img.hero{width:100%;max-width:340px;height:auto;max-height:30vh;object-fit:contain;border-radius:0;mix-blend-mode:lighten}
  .wrap.paying .brand>img.hero{max-width:220px;max-height:15vh}
  .glow img.vault{width:92px;height:92px;flex:none;object-fit:contain;mix-blend-mode:lighten;animation:turn 3s linear infinite}
  .sign img{height:26px;width:auto;mix-blend-mode:lighten}
  .picks{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0 0}
  .pickb{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;padding:9px 6px;border:2px solid #ffffff2e;border-radius:13px;background:#14042e;color:#fff;font:800 14px system-ui;transition:transform .12s}
  .pickb.on{border-color:var(--c);background:linear-gradient(135deg,color-mix(in srgb,var(--c) 55%,#14042e),#14042e);box-shadow:0 0 14px var(--c)}
  .pickb:active{transform:scale(.95)}
  .pickb>img,.pickb>.badge{width:32px;height:32px;flex:none;border-radius:8px;object-fit:contain;background:#fff}
  .pickb>.badge{display:flex;align-items:center;justify-content:center;color:var(--c);font:900 18px system-ui}
  .pickb .tick{display:none}.pickb.on .tick{display:flex;width:22px;height:22px;top:-9px;right:-6px;background:var(--c)}.pickb .tick svg{width:14px;height:14px}
  .sendto{margin:10px 0 7px;font-size:12.5px;font-weight:700;text-align:center;color:#ffd86b}
  .typing .picks,.typing .sendto{display:none}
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
  let plan = { n: 1, unit: 'month', life: false }, picked = '';
  let lang = 'en', chosen = '', deal = null;  // deal: the applied promo
  try { lang = localStorage.getItem('lic_lang') === 'bn' ? 'bn' : 'en'; } catch {}
  // text typed in the panel is shown only in the language it was written in
  const own = (text, fallback) => text && /[\u0980-\u09FF]/.test(text) === (lang === 'bn') ? text : fallback;

  // artwork cut from the owner's reference design
  const ART = {brand: 'data:image/webp;base64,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', lock: 'data:image/webp;base64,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', sign: 'data:image/webp;base64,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'};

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
    let [icon, head, msg, noPay] = L[kind];
    const state = kind === 'pending' && d?.payment?.verification;
    const note = state && {
      en: { VERIFIED: 'Payment verified. Awaiting approval.', MANUAL_REVIEW: 'Manual review required.', DUPLICATE: 'Manual review required.', PENDING: 'Automatic verification in progress.' },
      bn: { VERIFIED: 'পেমেন্ট মিলেছে। অনুমোদনের অপেক্ষায়।', MANUAL_REVIEW: 'ম্যানুয়ালি যাচাই করা হবে।', DUPLICATE: 'ম্যানুয়ালি যাচাই করা হবে।', PENDING: 'স্বয়ংক্রিয় যাচাই চলছে।' }
    }[lang][state];
    if (note) msg = note;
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
    if (t.logo) { pic(t.logo, brand); markup('', '<b>MODS <em>PRO</em></b><small>— Premium Apps &amp; More —</small>', brand); }
    else { const i = add('img', 'hero', '', brand); i.src = ART.brand; i.alt = 'MODS PRO, Premium Apps & More'; }
    if (cfg) wrap.classList.add('paying'); else add('div', 'warn', '!', wrap);
    const alertBox = add('div', 'panel alert', '', add('div', 'glow', '', wrap));
    if (kind === 'pending') { const i = add('img', 'vault', '', alertBox); i.src = ART.lock; i.alt = ''; }
    else markup('shield', ICON.lock, alertBox);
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
    if (t.footer) foot.textContent = t.footer;
    else { const i = add('img', '', '', foot); i.src = ART.sign; i.alt = 'Made by Mods Pro'; }
    foot.prepend(el('i', '', null)); foot.append(el('i', '', null));
  }
  function payForm(cfg, pr, t, wrap, add, markup, L) {
    const ready = cfg.methods.filter(x => x.number || x.qrUrl), list = ready.length ? ready : cfg.methods;
    const pick = add('div', 'panel', '', wrap);
    markup('head', ICON.wallet + '<span></span>', pick).lastChild.textContent = L.pick;
    const tabs = list.length > 1 ? add('div', 'picks', '', pick) : null;
    const hint = tabs && add('p', 'sendto', '', pick);
    const slot = add('div', '', '', pick);
    let method;
    const tone = m => [[/bkash|বিকাশ/i, '#e2136e'], [/nagad|নগদ/i, '#f6821f'], [/rocket|রকেট/i, '#9b36a8'], [/upay|উপায়/i, '#1565d8']]
      .find(([re]) => re.test(m.name))?.[1] || '#8b5cf6';
    const logo = (m, box) => {
      const badge = () => box.prepend(el('span', m.name.charAt(0)));
      if (!m.logoUrl) return badge();
      const i = el('img', ''); i.alt = ''; i.onerror = () => { i.remove(); badge(); box.firstChild.className = 'badge'; }; i.src = m.logoUrl; box.prepend(i);
    };
    const select = m => {
      picked = m.name; slot.textContent = '';
      if (method) method.value = m.name;
      tabs?.querySelectorAll('button').forEach(b => { const on = b.dataset.name === m.name; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      if (hint) hint.textContent = m.number ? (lang === 'en' ? `▼ Send money to this ${m.name} number ▼` : `▼ এই ${m.name} নম্বরে টাকা পাঠান ▼`) : '';
      const card = add('div', 'method', '', slot); card.style.setProperty('--c', tone(m));
      if (!tabs) markup('tick', ICON.check, card);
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
    };
    for (const m of tabs ? list : []) {
      const b = add('button', 'pickb', '', tabs); b.type = 'button'; b.dataset.name = m.name; b.style.setProperty('--c', tone(m));
      add('b', '', m.name, b); logo(m, b); markup('tick', ICON.check, b);
      if (b.firstChild.tagName === 'SPAN') b.firstChild.className = 'badge';
      b.onclick = () => select(m);
    }
    const first = list.find(m => m.name === picked) || list[0];
    select(first);
    const form = add('form', 'panel', '', wrap);
    method = add('input', '', '', form); method.type = 'hidden'; method.name = 'method'; method.value = picked;
    [['trxId', 'text'], ['amount', 'decimal'], ['sender', 'tel']].forEach(([n, mode]) => {
      const field = markup('field', ICON[n], form);
      const i = add('input', '', '', field); i.name = n; i.placeholder = L[n]; i.setAttribute('aria-label', L[n]); i.inputMode = mode; i.required = true;
    });
    let count, unit, life;
    const SIZE = { day: 1, week: 7, month: 30, year: 365 };
    const total = () => Math.floor(Number(count?.value) || 0) * SIZE[unit?.value || 'day'];
    if (pr) {
      const f = markup('field', ICON.note, form);
      count = add('input', '', '', f); count.name = 'count'; count.type = 'number'; count.min = 1; count.step = 1; count.inputMode = 'numeric'; count.value = plan.n; count.onfocus = () => count.select(); count.setAttribute('aria-label', 'Duration');
      unit = add('select', 'unit', '', f); unit.name = 'unit'; unit.setAttribute('aria-label', 'Duration unit');
      for (const [v, n] of [['day', 'Day', 'দিন'], ['week', 'Week', 'সপ্তাহ'], ['month', 'Month', 'মাস'], ['year', 'Year', 'বছর']].map(([v, en, bn]) => [v, lang === 'bn' ? bn : en])) add('option', '', n, unit).value = v;
      unit.value = plan.unit;
      if (pr.lifetime > 0) {
        const l = add('label', 'life', '', form); life = add('input', '', '', l); life.type = 'checkbox'; life.name = 'lifetime'; life.checked = plan.life;
        markup('crown', ICON.crown, l);
        const txt = add('div', 'txt', '', l); add('b', '', 'Lifetime Access', txt); add('small', '', 'Pay once, no expiry', txt);
        add('strong', '', 'BDT ' + pr.lifetime, l); markup('dot', ICON.check, l);
        count.disabled = unit.disabled = life.checked;
      }
    }
    const base = () => !pr ? Number(cfg.amount) : life?.checked ? pr.lifetime : total() > 0 ? Math.max(1, Math.ceil(pr.annual * total() / 365 - 1e-9)) : 0;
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
        : pr && !life?.checked && (total() < 1 || total() > 36500) ? ['count', lang === 'bn' ? 'কমপক্ষে ১ দিন, সর্বোচ্চ ১০০ বছর লিখুন।' : 'Enter from 1 day up to 100 years.'] : null;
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
      const res = await fetch(api + '/checkLicense?clientId=' + id + '&device=' + dev);
      if (!res.ok) throw new Error('server');  // an outage must not look like an expired license
      const d = await res.json();
      try { localStorage.setItem(store, JSON.stringify({ allowed: d.allowed, status: d.status, at: Date.now(), until: d.left ? Date.now() + d.left : 0 })); } catch {}
      clearTimeout(timer);
      if (d.left < 3e5) timer = setTimeout(check, d.left + 1000);  // lock right when a short trial ends
      if (d.allowed) { announce(d.announcement); return hide(); }
      if (d.status === 'SUSPENDED') screen('suspended', { design: d.design });
      else if (d.status === 'DEVICE_BLOCKED') screen('device', { contact: d.contact });
      else if (d.payment?.status === 'PENDING') { screen('pending', { payment: d.payment }); timer = setTimeout(check, 4000); }
      else screen('expired', d);
    } catch {
      let c; try { c = JSON.parse(localStorage.getItem(store)); } catch {}
      if (c?.allowed && Date.now() - c.at < Number(s.dataset.offlineHours || 24) * 36e5 && !(c.until && Date.now() > c.until)) return;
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
