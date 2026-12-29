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
  .typing .field{margin-bottom:5px}.typing .field input{padding:7px 0}.typing .main{padding:9px}`;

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
    if (t.logo) pic(t.logo, brand); else brand.innerHTML = ICON.crown;
    markup('', '<b>MODS <em>PRO</em></b><small>— Premium Apps &amp; More —</small>', brand);
    const alertBox = add('div', 'panel alert', '', wrap);
    markup('shield', ICON.lock, alertBox);
    const info = add('div', '', '', alertBox);
    const h = add('h2', '', '', info), custom = kind === 'expired' && own(t.title, '');
    if (custom) h.textContent = custom; else h.innerHTML = head;
    if (cfg) {
      const price = add('div', 'price', 'Amount: ', info);
      add('b', '', 'BDT ' + cfg.amount, price);
    }
    const fallback = kind === 'expired' && !cfg ? noPay : msg;
    add('p', '', kind === 'expired' ? own(t.subtitle, fallback) : fallback, info);
    if (d?.contact) {
      const a = add('a', '', '🎧 ' + d.contact.text + ' ↗', wrap);
      a.href = d.contact.url; a.target = '_blank'; a.rel = 'noopener';
      a.style.cssText = 'align-self:center;margin:2px 0 12px;padding:8px 18px;border-radius:12px;background:linear-gradient(90deg,#f59e0b,#f97316);color:#fff;font-weight:800;text-decoration:none;box-shadow:0 0 14px #a855f7';
    }
    if (kind === 'expired' && d?.payment?.status === 'REJECTED') add('div', 'bad', L.rejected + d.payment.reason, wrap);
    if (cfg) payForm(cfg, d.pricing, t, wrap, add, markup, L);
    else if (kind !== 'suspended') {
      const b = add('button', 'main', L.retry, wrap);
      b.onclick = () => { b.disabled = true; check().finally(() => b.disabled = false); };
    }
    markup('feats', ['bolt', 'safe', 'help'].map((k, i) => `<div>${ICON[k]}<span>${L.feats[i]}</span></div>`).join(''), wrap);
    if (t.support) add('p', 'foot', t.support, wrap);
    add('p', 'foot', t.footer || 'Made by Mods Pro', wrap);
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
      c.onclick = () => navigator.clipboard?.writeText(m.number).then(() => c.textContent = L.copied, () => {});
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
    const btn = add('button', 'main', '', form); btn.innerHTML = ICON.send; add('span', '', own(t.buttonText, L.submit), btn);
    form.onsubmit = async e => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(form));
      const wrong = v.trxId.replace(/[^a-z0-9]/gi, '').length < 6 ? ['trxId', L.eTrx]
        : !(Number(v.amount) > 0) ? ['amount', L.eAmount]
        : !/^\+?\d{11,14}$/.test(v.sender.trim()) ? ['sender', L.eSender]
        : pr && !life?.checked && (total() < pr.min || total() > pr.max) ? ['count', `Choose between ${pr.min} and ${pr.max} days.`] : null;
      if (wrong) { alert(wrong[1]); form.querySelector(`input[name="${wrong[0]}"]`).focus(); return; }
      btn.disabled = true;
      try {
        const r = await fetch(api + '/submitPayment', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId: id, device: dev, ...Object.fromEntries(new FormData(form)), days: total() }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        check();
      } catch (x) { alert(x.message); btn.disabled = false; }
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
