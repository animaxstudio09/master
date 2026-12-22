(() => {
  const s = document.currentScript, id = s.dataset.client, api = s.dataset.api;
  const store = 'lic_' + id;
  let box, shown;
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
      try { localStorage.setItem(store, JSON.stringify({ allowed: d.allowed, status: d.status, at: Date.now() })); } catch {}
      if (d.allowed) return hide();
      if (d.status === 'SUSPENDED') screen('LICENSE SUSPENDED', { design: d.design });
      else if (d.payment?.status === 'PENDING') screen('PENDING VERIFICATION');
      else screen('LICENSE EXPIRED', d);
    } catch {
      let c; try { c = JSON.parse(localStorage.getItem(store)); } catch {}
      if (c?.allowed && (c.status === 'PAID_LIFETIME' || Date.now() - c.at < 864e5)) return;
      if (!box) screen('ইন্টারনেট সংযোগ দিয়ে আবার চেষ্টা করুন');
    }
  }
  const start = () => { check(); setInterval(check, 60000 * 5); };
  document.body ? start() : addEventListener('DOMContentLoaded', start);
})();
