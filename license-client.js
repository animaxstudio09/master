(() => {
  const s = document.currentScript, id = s.dataset.client, api = s.dataset.api;
  const store = 'lic_' + id;
  let box, shown, timer;
  const el = (tag, text, parent, css) => {
    const e = document.createElement(tag); if (text) e.textContent = text;
    if (css) e.style.cssText = css; parent?.appendChild(e); return e;
  };
  const hide = () => { box?.remove(); box = shown = null; };
  function screen(title, d) {
    const sig = title + JSON.stringify(d || {});
    if (sig === shown) return;  // do not wipe a half-filled form
    hide(); shown = sig;
    box = el('div', '', document.body, 'position:fixed;inset:0;z-index:2147483647;background:#0f1220;color:#fff;overflow:auto;padding:24px;font:16px system-ui;text-align:center');
    const t = d?.design || {};
    if (t.bg) box.style.background = t.bg2 ? `linear-gradient(${t.bg},${t.bg2})` : t.bg;
    if (t.text) box.style.color = t.text;
    if (t.font) { box.style.fontFamily = t.font; box.style.fontSize = t.fontSize + 'px'; }
    const pic = u => { if (u) el('img', '', box, 'max-width:100%;max-height:140px;display:block;margin:auto').src = u; };
    pic(t.banner); pic(t.logo);
    el('h2', title, box);
    if (d?.paymentConfig && t.title) el('h3', t.title, box);
    if (t.subtitle) el('p', t.subtitle, box);
    [t.support, t.footer].forEach(x => x && el('p', x, box, 'order:9'));
    box.style.display = 'flex'; box.style.flexDirection = 'column';
    if (d?.payment?.status === 'REJECTED') el('p', 'PAYMENT REJECTED: ' + d.payment.reason, box);
    const cfg = d?.paymentConfig;
    if (!cfg) return;
    el('p', 'Amount: BDT ' + cfg.amount, box);
    const form = el('form', '', box, 'max-width:360px;margin:auto');
    const css = 'display:block;width:100%;box-sizing:border-box;padding:12px;margin:8px 0;border-radius:8px;border:0;font:16px system-ui;color:#000;background:#fff';
    cfg.methods.forEach(m => {
      el('p', `${m.name} ${m.number || ''} ${m.instructions || ''}`, form);
      if (m.qrUrl) { const i = el('img', '', form, 'max-width:220px'); i.alt = 'QR ছবি পাওয়া যায়নি'; i.src = m.qrUrl; }
    });
    const sel = el('select', '', form, css); sel.name = 'method';
    cfg.methods.forEach(m => el('option', m.name, sel));
    [['trxId', 'Transaction ID'], ['amount', 'Amount'], ['sender', 'Sender number'], ['note', 'Reference (optional)']]
      .forEach(([n, p]) => { const i = el('input', '', form, css); i.name = n; i.placeholder = p; i.required = n !== 'note'; });
    const btn = el('button', t.buttonText || 'Submit payment', form, css);
    if (t.button) btn.style.background = t.button;
    form.querySelectorAll('input,select,button').forEach(x => x.style.borderRadius = (t.radius ?? 8) + 'px');
    form.onsubmit = async e => {
      e.preventDefault(); btn.disabled = true;
      try {
        const r = await fetch(api + '/submitPayment', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId: id, ...Object.fromEntries(new FormData(form)) }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        check();
      } catch (x) { alert(x.message); btn.disabled = false; }
    };
  }
  async function check() {
    try {
      const d = await (await fetch(api + '/checkLicense?clientId=' + id)).json();
      try { localStorage.setItem(store, JSON.stringify({ allowed: d.allowed, status: d.status, at: Date.now(), until: d.left ? Date.now() + d.left : 0 })); } catch {}
      clearTimeout(timer);
      if (d.left < 3e5) timer = setTimeout(check, d.left + 1000);  // lock right when a short trial ends
      if (d.allowed) return hide();
      if (d.status === 'SUSPENDED') screen('LICENSE SUSPENDED', { design: d.design });
      else if (d.payment?.status === 'PENDING') screen('PENDING VERIFICATION');
      else screen('LICENSE EXPIRED', d);
    } catch {
      let c; try { c = JSON.parse(localStorage.getItem(store)); } catch {}
      if (c?.allowed && (c.status === 'PAID_LIFETIME' || (Date.now() - c.at < 864e5 && !(c.until && Date.now() > c.until)))) return;
      if (!box) screen('ইন্টারনেট সংযোগ দিয়ে আবার চেষ্টা করুন');
    }
  }
  const start = () => { check(); setInterval(check, 60000 * 5); };
  document.body ? start() : addEventListener('DOMContentLoaded', start);
})();

// ===== Developer Profile =====
;(() => {
  const DB = 'https://mod098-default-rtdb.firebaseio.com/devProfile';
  const tag = document.currentScript;
  const key = tag && (tag.dataset.key || tag.dataset.client);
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
