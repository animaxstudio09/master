// MODS PRO server for Cloudflare Workers (free plan)
// Settings needed: SERVICE_ACCOUNT, ENC_KEY, RECEIVER_SECRET (secrets), API_KEY, DB_URL, PANEL_ORIGIN
// Cron Trigger: * * * * *
const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64url = buf => b64(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

let ENV, cached = { exp: 0, token: '' };

async function accessToken() {
  if (Date.now() < cached.exp && cached.token) return cached.token;
  const sa = JSON.parse(ENV.SERVICE_ACCOUNT);
  const now = Math.floor(Date.now() / 1000);
  const part = o => b64url(enc.encode(JSON.stringify(o)));
  const header = part({ alg: 'RS256', typ: 'JWT' });
  const payload = part({
    iss: sa.client_email,
    iat: now,
    exp: now + 3600,
    aud: 'https://oauth2.googleapis.com/token',
    scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email'
  });
  const signingInput = header + '.' + payload;
  const pkcs8 = unb64(sa.private_key.replace(/-----[^-]+-----|\s+/g, ''));
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pkcs8,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(signingInput));
  const jwt = signingInput + '.' + b64url(sig);

  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt
  });
  if (!r.ok) throw new Error('Service account rejected');
  const data = await r.json();
  cached = { token: data.access_token, exp: Date.now() + 3000000 };
  return cached.token;
}

async function db(path, method = 'GET', body, headers = {}, query = '') {
  const base = String(ENV.DB_URL || '').replace(/\/+$/, '');
  const cleanPath = String(path || '').replace(/^\/+|\/+$/g, '');
  const suffix = cleanPath ? `/${cleanPath}.json` : '/.json';
  const r = await fetch(`${base}${suffix}${query}`, {
    method,
    headers: {
      Authorization: 'Bearer ' + await accessToken(),
      ...headers
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (!r.ok && r.status !== 412) {
    const txt = await r.text().catch(() => '');
    throw new Error(`Database error ${r.status}${txt ? ': ' + txt.slice(0, 120) : ''}`);
  }
  return r;
}

const read = async (p, q = '') => (await db(p, 'GET', undefined, {}, q)).json();
const write = (p, v) => db(p, v === null ? 'DELETE' : 'PUT', v === null ? undefined : v);
const patch = (v, p = '') => db(p, 'PATCH', v);

// Safe concurrent update: write only if nobody changed the value meanwhile
async function tx(path, change) {
  for (let i = 0; i < 5; i++) {
    const r = await db(path, 'GET', undefined, { 'X-Firebase-ETag': 'true' });
    const old = await r.json();
    const next = change(old);
    if (next === undefined) return { ok: false, value: old };
    const etag = r.headers.get('ETag');
    const headers = etag ? { 'if-match': etag } : {};
    const w = await db(path, 'PUT', next, headers);
    if (w.status !== 412) return { ok: true, value: next };
  }
  return { ok: false, value: null };
}

class Fail extends Error {
  constructor(m, status = 400) {
    super(m);
    this.status = typeof status === 'number' ? status : 400;
  }
}
const fail = (m, s = 400) => { throw new Fail(m, s); };
const clean = (v, n = 100) => String(v ?? '').trim().slice(0, n);
// Opaque client IDs look like a random analytics/tracking string, not a license
// key — old "CL-XXXXXXXXXXXXXXXX" IDs already given out keep working.
const validId = id => /^(CL|PAY)-[A-F0-9]{16}$/.test(id) || /^[a-f0-9]{24}$/.test(id);
const newOpaqueId = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
const newId = p => p + '-' + [...crypto.getRandomValues(new Uint8Array(8))]
  .map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();

const log = (event, adminId, clientId = null, refId = null) =>
  db('adminLogs', 'POST', { event, adminId, clientId, refId, at: Date.now() }).catch(() => {});

const getClient = async id => (validId(id) && await read('clients/' + id)) || fail('Client not found', 404);
const statusOf = l => !l ? 'UNKNOWN' : l.suspended ? 'SUSPENDED' : l.lifetime ? 'PAID_LIFETIME' : Date.now() < l.trialEndsAt ? 'TRIAL_ACTIVE' : 'TRIAL_EXPIRED';

const https = u => {
  const s = clean(u, 500);
  if (!s) return '';
  try {
    const parsed = new URL(s);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
};

// logo: an https link or a small picture uploaded from the panel
const picture = v => typeof v === 'string' && v.length < 80000 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : https(v);

const promoCode = v => clean(v, 30).toUpperCase().replace(/[^A-Z0-9]/g, '');

// The server alone decides the discounted price
const sha = async s => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const pricing = async () => (await read('systemSettings/pricing')) || {};
// null keeps the old behaviour (fixed amount, lifetime) until an annual price is saved
function planFor(pr, b) {
  if (!(pr.annual > 0)) return null;
  if (b.lifetime === true || b.lifetime === 'on') {
    if (!(pr.lifetime > 0)) fail('Lifetime is not for sale');
    return { lifetime: true, price: pr.lifetime };
  }
  const days = Number(b.days);
  // any length from 1 day; 36500 days (100 years) only keeps dates valid
  if (!Number.isInteger(days) || days < 1 || days > 36500) fail('Days must be 1-36500');
  // whole taka, rounded up, so the buyer can send the exact amount
  return { days, price: Math.max(1, Math.ceil(pr.annual * days / 365 - 1e-9)) };
}

async function quote(client, raw, clientId, plan) {
  const code = promoCode(raw);
  const price = plan?.price || Number((client.paymentConfig || await read('systemSettings/paymentConfig'))?.amount) || 0;
  if (!code) return { code: '', price, discount: 0, final: price };
  const p = await read('systemSettings/promos/' + code);
  if (!p || !price || (p.client && p.client !== clientId)) fail('Invalid promo code');
  const off = p.type === 'percent' ? Math.round(price * p.value / 100) : p.value;
  const final = Math.max(1, price - off);
  return { code, price, discount: price - final, final };
}

async function limit(name, ip, max) {
  const hour = Math.floor(Date.now() / 3600000);
  const who = b64url(await crypto.subtle.digest('SHA-256', enc.encode(ip || 'unknown'))).slice(0, 24);
  const r = await tx(name + '/' + who, v => v?.hour !== hour ? { hour, n: 1 } : v.n < max ? { hour, n: v.n + 1 } : undefined);
  if (!r.ok) fail('Too many attempts, try later', 429);
}

const cleanPayment = d => {
  const src = d && typeof d === 'object' ? d : {};
  if (!(Number(src.amount) > 0)) fail('Amount must be above 0', 400);
  return {
    amount: Number(src.amount),
    methods: (Array.isArray(src.methods) ? src.methods : []).slice(0, 10).map(m => ({
      name: clean(m?.name, 40),
      number: clean(m?.number, 40),
      instructions: clean(m?.instructions, 500),
      qrUrl: https(m?.qrUrl),
      logoUrl: picture(m?.logoUrl),
      enabled: m?.enabled !== false
    })).filter(m => m.name)
  };
};

const cleanDesign = d => {
  const src = d && typeof d === 'object' ? d : {};
  const colors = Object.fromEntries(
    ['bg', 'bg2', 'text', 'button'].map(k => [k, /^#[0-9a-f]{6}$/i.test(src[k] || '') ? src[k] : null])
  );
  return Object.fromEntries(Object.entries({
    title: clean(src.title),
    subtitle: clean(src.subtitle, 200),
    buttonText: clean(src.buttonText, 40),
    support: clean(src.support, 300),
    footer: clean(src.footer, 200),
    logo: https(src.logo),
    banner: https(src.banner),
    font: ['system-ui', 'serif', 'monospace'].includes(src.font) ? src.font : 'system-ui',
    fontSize: Math.min(22, Math.max(12, Number(src.fontSize) || 16)),
    radius: Math.min(30, Math.max(0, Number(src.radius) || 0)),
    ...colors
  }).filter(([, v]) => v !== null));
};

const aes = async use => crypto.subtle.importKey(
  'raw',
  await crypto.subtle.digest('SHA-256', enc.encode(ENV.ENC_KEY)),
  'AES-GCM',
  false,
  [use]
);

async function seal(text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes('encrypt'), enc.encode(text));
  return b64(iv) + '.' + b64(ct);
}

async function open(box) {
  const [ivB64, dataB64] = String(box || '').split('.');
  if (!ivB64 || !dataB64) throw new Error('Invalid ciphertext');
  const iv = unb64(ivB64);
  const data = unb64(dataB64);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await aes('decrypt'), data));
}

const tg = async (token, method, body) => (await fetch(`https://api.telegram.org/bot${token}/${method}`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
})).json();

// Only Telegram knows this value, so nobody else can press the buttons
const hookSecret = async () => b64url(await crypto.subtle.digest('SHA-256', enc.encode('tg-hook:' + ENV.ENC_KEY)));

const payButtons = id => ({ inline_keyboard: [[
  { text: '✅ Approve', callback_data: 'askok:' + id },
  { text: '❌ Reject', callback_data: 'askno:' + id }
]] });

// after an automatic approval the owner can still block that license from Telegram
const suspendButtons = id => ({ inline_keyboard: [[{ text: '⛔ টাকা আসেনি? সাসপেন্ড করুন', callback_data: 'asksus:' + id }]] });
const planText = plan => !plan || plan.lifetime ? 'Lifetime' : plan.days + ' দিন';
async function paymentText(id) {
  const p = (await read('paymentRequests/' + id)) || {};
  const name = (await read(`clients/${p.clientId}/profile/name`)) || '';
  return `অ্যাপ: ${p.appName || ''}\nনাম: ${name}\n${p.method} ৳${p.amount} (${planText(p.plan)})\nনম্বর: ${p.sender}\nTrxID: ${p.trxId}\nLicense: ${p.clientId}\nPayment Request ID: ${id}`;
}

async function connectButtons(origin) {
  try {
    const t = await read('telegramConfig');
    if (!t?.token) return 'NOT_CONFIGURED';
    const j = await tg(await open(t.token), 'setWebhook', {
      url: origin + '/telegram', secret_token: await hookSecret(), allowed_updates: ['callback_query', 'message']
    });
    return j.ok ? 'BUTTONS READY' : 'BUTTONS FAILED: ' + j.description;
  } catch {
    return 'BUTTONS FAILED: could not reach Telegram';
  }
}

async function telegramUpdate(update) {
  const t = await read('telegramConfig');
  if (!t?.token) return;
  const token = await open(t.token);
  if (update?.message) return telegramCommand(update.message, t, token);
  const q = update?.callback_query;
  if (q && t.userIds && !list(t.userIds).includes(String(q.from?.id))) return tg(token, 'answerCallbackQuery', { callback_query_id: q.id, text: 'Not allowed', show_alert: true });
  if (!q?.message) return;
  const answer = (text, alert = false) => tg(token, 'answerCallbackQuery', { callback_query_id: q.id, text: String(text || '').slice(0, 190), show_alert: alert });
  const where = { chat_id: q.message.chat.id, message_id: q.message.message_id };
  if (String(where.chat_id) !== String(t.chatId)) return answer('Not allowed', true);

  const [action, id] = String(q.data || '').split(':');
  if (!validId(id) || !id.startsWith('PAY-')) return answer('Bad request', true);

  if (['asksus', 'sus', 'unsus'].includes(action)) {
    const p = await read('paymentRequests/' + id);
    if (!p) return answer('NOT FOUND', true);
    const keys = (text, data) => tg(token, 'editMessageReplyMarkup', { ...where, reply_markup: { inline_keyboard: [[{ text, callback_data: data + ':' + id }]] } });
    if (action === 'asksus') { await keys('✖️ হ্যাঁ, লাইসেন্স বন্ধ করো', 'sus'); return answer('নিশ্চিত করুন'); }
    try {
      await admin.setSuspended({ clientId: p.clientId, suspended: action === 'sus' }, 'telegram:' + q.from.id);
    } catch (e) {
      return answer(e instanceof Fail ? e.message : 'Server error, আবার চেষ্টা করুন', true);
    }
    if (action === 'sus') await keys('↩️ আবার চালু করুন', 'unsus');
    else await keys('⛔ টাকা আসেনি? সাসপেন্ড করুন', 'asksus');
    return answer(action === 'sus' ? 'লাইসেন্স সাসপেন্ড হয়েছে' : 'লাইসেন্স আবার চালু হয়েছে', true);
  }

  // Show what the database says now: buttons if still waiting, else the final status
  const refresh = async () => {
    const p = await read('paymentRequests/' + id);
    if (p?.status === 'PENDING' || p?.status === 'PROCESSING') {
      return tg(token, 'editMessageReplyMarkup', { ...where, reply_markup: payButtons(id) });
    }
    const status = p?.status === 'APPROVED' ? 'APPROVED ✅' : p?.status === 'REJECTED' ? 'REJECTED ❌' : 'NOT FOUND';
    return tg(token, 'editMessageText', { ...where, text: String(q.message.text || id).replace(/Status: .*/, 'Status: ' + status) });
  };

  try {
    if (action === 'askok' || action === 'askno') {
      const p = await read('paymentRequests/' + id);
      const ok0 = action === 'askok';
      if (p?.status !== 'PENDING' && p?.status !== 'PROCESSING' && !(ok0 && p?.status === 'REJECTED')) {
        await refresh();
        return answer('Already decided');
      }
      const ok = action === 'askok';
      await tg(token, 'editMessageReplyMarkup', { ...where, reply_markup: { inline_keyboard: [
        [{ text: ok ? '✔️ হ্যাঁ, টাকা পেয়েছি — Approve' : '✖️ হ্যাঁ, Reject করো', callback_data: (ok ? 'ok:' : 'no:') + id }],
        [{ text: '↩️ ফিরে যান', callback_data: 'back:' + id }]
      ] } });
      return answer('নিশ্চিত করুন');
    }
    if (action === 'ok' || action === 'no') {
      const r = await admin.decidePayment(
        { paymentId: id, approve: action === 'ok', reason: action === 'ok' ? '' : 'Transaction ID or amount did not match' },
        'telegram:' + q.from.id
      );
      await refresh();
      return answer(r.status);
    }
    await refresh();
    return answer('OK');
  } catch (e) {
    await refresh().catch(() => {});
    return answer(e instanceof Fail ? e.message : 'Server error, আবার চেষ্টা করুন', true);
  }
}

async function notify(text, reply_markup) {
  let result = 'NOT_CONFIGURED';
  try {
    const t = await read('telegramConfig');
    if (t && t.enabled === false) result = 'DISABLED';
    else if (t && t.token && t.chatId) {
      const token = await open(t.token);
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: t.chatId, text, reply_markup })
      });
      const j = await r.json();
      result = j.ok ? 'SENT' : 'FAILED: ' + (j.description || r.status);
    }
  } catch {
    result = 'FAILED: could not reach Telegram';
  }
  await write('telegramStatus', { result, at: Date.now() }).catch(() => {});
  return result;
}

// Trial length chosen in the panel
const UNITS = { second: 1e3, minute: 6e4, hour: 36e5, day: 864e5, week: 6048e5, month: 2592e6, year: 31536e6 };
function period(d) {
  const unit = d.unit || 'day', n = Number(d.amount || 7), now = Date.now();
  if (unit === 'lifetime') return { lifetime: true, trialEndsAt: now };
  const ms = n * UNITS[unit];
  if (!Object.hasOwn(UNITS, unit) || !(n > 0) || !(ms <= 100 * UNITS.year)) fail('Enter a correct time');
  return { lifetime: false, trialEndsAt: now + Math.round(ms) };
}

// ===== Payment verification gateway. It never activates a license: only decidePayment does. =====
const gwConfig = async () => ({ enabled: false, providers: 'bkash,nagad,rocket', receiverId: '', lookbackMin: 20, waitSec: 60, ...(await read('systemSettings/gateway')) });
const list = v => String(v || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
// 11-digit mobile number; drops +88 and the extra check digit of a 12-digit Rocket number
const last11 = v => {
  const d = String(v || '').replace(/\D/g, '').replace(/^88/, '');
  return d.startsWith('01') ? d.slice(0, 11) : d.slice(-11);
};

async function verify(id) {
  const g = await gwConfig(), p = await read('paymentRequests/' + id);
  if (!g.enabled || p?.status !== 'PENDING') return null;
  const ev = await read('gatewayEvidence/' + p.trxId);
  const age = Date.now() - p.submittedAt, range = g.lookbackMin * 6e4;
  let state = 'PENDING', reason = 'Waiting for payment evidence', checks = {};
  if (ev) {
    const all = Object.entries((await read('paymentRequests')) || {});
    const used = await read('approvedTransactions/' + p.trxId);
    checks = {
      source: list(g.providers).includes(ev.provider) && String(p.method).toLowerCase().includes(ev.provider),
      transaction: !ev.conflict && (!used || used === id) && !all.some(([k, o]) => k !== id && o.trxId === p.trxId && o.status !== 'REJECTED'),
      amount: ev.currency === 'BDT' && p.expected > 0 && ev.amount === p.expected && p.amount === p.expected,
      sender: !!ev.sender && last11(ev.sender) === last11(p.sender),
      request: Math.abs(p.submittedAt - ev.paidAt) <= range
    };
    const failed = Object.keys(checks).filter(k => !checks[k]);
    state = !failed.length ? 'VERIFIED' : !checks.transaction ? 'DUPLICATE' : 'MANUAL_REVIEW';
    // reserve the transaction only after every check passed
    if (state === 'VERIFIED' && !(await tx('gatewayClaims/' + p.trxId, v => !v || v === id ? id : undefined)).ok) state = 'DUPLICATE';
    reason = state === 'VERIFIED' ? '' : 'Failed: ' + (failed.join(', ') || 'transaction already claimed');
  } else if (age > g.waitSec * 1000 &&
      // while the phone is offline nobody can know yet: keep waiting (30 minutes at most)
      (age > 18e5 || (await read('systemSettings/gatewayStatus/beatAt')) >= p.submittedAt + g.waitSec * 1000)) {
    state = 'MANUAL_REVIEW'; reason = 'No payment evidence received in time';
  }
  if (p.verification?.state === state && p.verification?.reason === reason) return p.verification;
  const v = { state, reason, checks, at: Date.now() };
  await patch({ [`paymentRequests/${id}/verification`]: v, [`clients/${p.clientId}/lastPayment/verification`]: state });
  await log('VERIFY_' + state, 'gateway', p.clientId, id);
  return v;
}

// Auto decision for prices up to the amount set in the panel. Returns 'APPROVED', 'REJECTED' or null.
async function autoDecide(id, v) {
  if (!v || v.state === 'PENDING') return null;
  const p = await read('paymentRequests/' + id);
  const g = await gwConfig();
  const approve = v.state === 'VERIFIED';
  if (p?.status !== 'PENDING' || !(p.expected > 0)) return null;
  let reason = '';
  if (!approve) {
    const ev = await read('gatewayEvidence/' + p.trxId);
    // cannot be judged: an SMS without a sender number, or a method that is not a mobile wallet
    if ((ev && !ev.sender) || !/bkash|nagad|rocket/i.test(p.method)) return null;
    reason = 'Payment did not match. Check the Transaction ID, amount and sender number, then submit again.';
  }
  try {
    const r = await admin.decidePayment({ paymentId: id, approve, reason }, 'auto');
    return r.status;
  } catch (e) {
    console.error('autoDecide', e);  // stays pending for manual decision
    return null;
  }
}

async function verifyAndNotify(id) {
  const before = (await read(`paymentRequests/${id}/verification/state`));
  const v = await verify(id);
  const auto = await autoDecide(id, v);
  if (auto) return notify(`MODS PRO — AUTO ${auto}\n${await paymentText(id)}\n${v.reason}`,
    auto === 'REJECTED' ? { inline_keyboard: [[{ text: '✔️ তবুও Approve', callback_data: 'askok:' + id }]] } : suspendButtons(id));
  if (v && v.state !== 'PENDING' && v.state !== before && (await read(`paymentRequests/${id}/status`)) === 'PENDING') {
    await notify(`MODS PRO — AUTO CHECK: ${v.state}\nPayment Request ID: ${id}\n${v.reason || 'All checks matched. Waiting for your approval.'}`, payButtons(id));
  }
}

// what happened to each receipt, shown inside the receiver app
async function receiptResults(trxs) {
  const want = (Array.isArray(trxs) ? trxs : []).slice(0, 30).map(t => clean(t, 40).toUpperCase());
  if (!want.length) return {};
  const all = Object.values((await read('paymentRequests')) || {}).sort((a, b) => (a.submittedAt || 0) - (b.submittedAt || 0));
  return Object.fromEntries(want.map(t => {
    const mine = all.filter(p => p.trxId === t);
    const p = mine.find(x => x.status === 'APPROVED') || mine.pop();
    const state = !p ? 'waiting' : p.status === 'APPROVED' ? 'success' : p.status === 'REJECTED' ? 'rejected'
      : ['MANUAL_REVIEW', 'DUPLICATE'].includes(p.verification?.state) ? 'review' : 'checking';
    return [t, state];
  }));
}

// an SMS that arrives after the automatic rejection still approves a payment that matches completely
async function approveLate(id, p) {
  const g = await gwConfig(), ev = await read('gatewayEvidence/' + p.trxId);
  const ok = g.enabled && p.status === 'REJECTED' && p.decidedBy === 'auto' && ev && !ev.conflict
    && list(g.providers).includes(ev.provider) && String(p.method).toLowerCase().includes(ev.provider)
    && ev.currency === 'BDT' && p.expected > 0 && ev.amount === p.expected && p.amount === p.expected
    && !!ev.sender && last11(ev.sender) === last11(p.sender)
    && Math.abs(p.submittedAt - ev.paidAt) <= g.lookbackMin * 6e4;
  if (!ok) return;
  try {
    await admin.decidePayment({ paymentId: id, approve: true }, 'auto');
    await notify(`MODS PRO — AUTO APPROVED (SMS দেরিতে এসেছে)\n${await paymentText(id)}`, suspendButtons(id));
  } catch (e) {
    console.error('approveLate', e);
  }
}

// the website's payment requests, listed inside the receiver app
async function recentRequests() {
  return Object.values((await read('paymentRequests')) || {})
    .sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0)).slice(0, 30)
    .map(p => ({ app: p.appName || '', method: p.method, trxId: p.trxId, amount: p.amount, sender: p.sender,
      status: p.status, at: p.submittedAt, license: p.clientId, plan: planText(p.plan) }));
}

async function receiverEvent(request) {
  const raw = await request.text();
  if (!ENV.RECEIVER_SECRET || raw.length > 2000) fail('Rejected', 401);
  const h = n => request.headers.get(n) || '';
  const who = h('X-Receiver-Id'), ts = h('X-Timestamp'), sig = h('X-Signature').toLowerCase();
  const key = await crypto.subtle.importKey('raw', enc.encode(ENV.RECEIVER_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const bytes = /^[a-f0-9]{64}$/.test(sig) && new Uint8Array(sig.match(/../g).map(x => parseInt(x, 16)));
  if (!bytes || !(Math.abs(Date.now() - Number(ts)) < 3e5) || !await crypto.subtle.verify('HMAC', key, bytes, enc.encode(`${who}.${ts}.${raw}`))) fail('Bad signature', 401);
  const g = await gwConfig();
  if (!g.receiverId || who !== g.receiverId) fail('Unknown receiver', 403);
  const phone = /^[\w-]{1,40}$/.test(who) && await read('systemSettings/receiverPhones/' + who);
  if (phone && await read(`clients/${phone}/license/suspended`)) fail('This phone is blocked', 403);
  await limit('rateReceiver', who, 600);
  let b; try { b = JSON.parse(raw); } catch { fail('Bad JSON'); }
  await patch({ at: Date.now(), receiverId: who }, 'systemSettings/gatewayStatus');
  // the app sends its heartbeat after its messages, so a beat means "everything received so far is here"
  if (b.type === 'heartbeat') await patch({ beatAt: Date.now() }, 'systemSettings/gatewayStatus');
  if (b.type === 'heartbeat') return { ok: true, results: await receiptResults(b.trx), requests: await recentRequests() };
  const ev = {
    eventId: clean(b.eventId, 64), provider: clean(b.provider, 20).toLowerCase(), trxId: clean(b.trxId, 40).toUpperCase().replace(/[^A-Z0-9]/g, ''),
    amount: Number(b.amount), currency: clean(b.currency, 3), sender: clean(b.sender, 20), paidAt: Number(b.paidAt), receiverId: who, receivedAt: Date.now()
  };
  if (!ev.eventId || ev.trxId.length < 6 || !(ev.amount > 0) || !(ev.paidAt > 0)) fail('Missing payment fields');
  // first evidence wins; repeats change nothing, contradictions are flagged
  await tx('gatewayEvidence/' + ev.trxId, old => !old ? ev
    : old.amount === ev.amount && old.provider === ev.provider && old.sender === ev.sender ? undefined : { ...old, conflict: true });
  await patch({ lastPaymentAt: Date.now() }, 'systemSettings/gatewayStatus');
  for (const [id, p] of Object.entries((await read('paymentRequests')) || {})) {
    if (p.trxId !== ev.trxId) continue;
    if (p.status === 'PENDING') await verifyAndNotify(id);
    else await approveLate(id, p);
  }
  return { ok: true, results: await receiptResults([ev.trxId]) };
}

const admin = {
  async createShop(d, uid) {
    const r = await admin.createClient({ ...d, appName: 'Admin Panel' }, uid);
    await write(`clients/${r.clientId}/profile/shop`, true);
    return r;
  },
  async saveShopVideos(d, uid) {
    await write('systemSettings/shopVideos', { firebase: https(d.firebase), worker: https(d.worker), setup: https(d.setup) });
    await log('SHOP_VIDEOS_SAVED', uid);
    return { ok: true };
  },
  async saveGateway(d, uid) {
    await write('systemSettings/gateway', {
      enabled: d.enabled === true, providers: list(d.providers).join(','), receiverId: clean(d.receiverId, 40),
      lookbackMin: Math.min(1440, Math.max(1, Number(d.lookbackMin) || 20)),
      waitSec: Math.min(1800, Math.max(15, Number(d.waitSec) || 60)),
    });
    await log('GATEWAY_SAVED', uid);
    return { ok: true };
  },
  async recheckPayments() {
    for (const [id, p] of Object.entries((await read('paymentRequests')) || {})) if (p.status === 'PENDING') await verifyAndNotify(id);
    return { ok: true };
  },
  async createClient(d, uid) {
    const name = clean(d.name), appName = clean(d.appName);
    if (!name) fail('Name is required');
    const id = newOpaqueId(), now = Date.now();
    await write('clients/' + id, {
      profile: { name, contact: clean(d.contact), appName: appName || 'Not connected yet', createdAt: now },
      license: { deviceLock: true, trialStartedAt: now, ...period(d), suspended: false }
    });
    // Developer Profile list
    await write('devProfile/keys/' + id, { appName: appName || name, active: true });
    await log('CLIENT_CREATED', uid, id);
    return { clientId: id };
  },
  async deviceControl(d, uid) {
    await getClient(d.clientId);
    if (typeof d.lock === 'boolean') await write(`clients/${d.clientId}/license/deviceLock`, d.lock);
    else await write(`clients/${d.clientId}/device`, null);
    await log(d.lock === undefined ? 'DEVICE_RESET' : 'DEVICE_LOCK_' + d.lock, uid, d.clientId);
    return { ok: true };
  },
  async saveLicenseSettings(d, uid) {
    const n = v => Math.max(0, Number(v) || 0);
    await write('systemSettings/pricing', { annual: n(d.annual), lifetime: n(d.lifetime) });
    await write('systemSettings/contact', https(d.url) ? { url: https(d.url), text: clean(d.text, 30) || 'Contact Developer' } : null);
    await log('LICENSE_SETTINGS_SAVED', uid);
    return { ok: true };
  },
  async saveAppUpdate(d, uid) {
    const version = clean(d.version, 20), url = https(d.url);
    if (!d.off && (!/^\d+(\.\d+){0,3}$/.test(version) || !url)) fail('Give a version like 1.0.2 and an https:// link');
    await write('systemSettings/appUpdate', d.off ? null : { version, url });
    await log(d.off ? 'APP_UPDATE_OFF' : 'APP_UPDATE_' + version, uid);
    return { ok: true };
  },
  async setSuspended(d, uid) {
    await getClient(d.clientId);
    await write(`clients/${d.clientId}/license/suspended`, d.suspended === true);
    await log(d.suspended ? 'LICENSE_SUSPENDED' : 'LICENSE_RESTORED', uid, d.clientId);
    return { ok: true };
  },
  async updateClient(d, uid) {
    const c = await getClient(d.clientId), base = 'clients/' + d.clientId;
    if (d.action === 'edit') {
      const name = clean(d.name), appName = clean(d.appName);
      if (!name || !appName) fail('Name and app name are required');
      await patch({ name, appName, contact: clean(d.contact) }, base + '/profile');
    } else if (d.action === 'archive') {
      await write(base + '/profile/archived', d.archived === true);
    } else if (d.action === 'settime') {
      // a time chosen by hand also counts for the owner's phone
      await patch({ ...period(d), ...(c.profile?.receiverApp ? { manual: true } : {}) }, base + '/license');
    } else if (d.action === 'auto') {
      await write(base + '/license/manual', null);
    } else if (d.action === 'extend') {
      const days = Number(d.days);
      if (!(days >= 1 && days <= 90)) fail('Days must be 1-90');
      await write(base + '/license/trialEndsAt', Math.max(Date.now(), Number(c.license?.trialEndsAt) || 0) + days * 86400000);
    } else {
      fail('Unknown action');
    }
    await log('CLIENT_' + String(d.action).toUpperCase(), uid, d.clientId);
    return { ok: true };
  },
  async deleteClient(d, uid) {
    // a deleted phone would register again with a new free trial
    if ((await getClient(d.clientId)).profile?.receiverApp) fail('This is a receiver app phone. Block it instead.');
    const id = d.clientId, pays = (await read('paymentRequests')) || {};
    const changes = { [`clients/${id}`]: null, [`devProfile/keys/${id}`]: null, [`devProfile/installs/${id}`]: null };
    // unfinished requests go too; approved ones stay in the money history
    for (const [k, p] of Object.entries(pays)) if (p.clientId === id && p.status !== 'APPROVED') changes['paymentRequests/' + k] = null;
    await patch(changes);
    await log('CLIENT_DELETED', uid, id);
    return { ok: true };
  },
  // start the accounts again after testing: clients, settings and used transaction IDs stay
  async resetStats(d, uid) {
    const clients = (await read('clients')) || {};
    const changes = { paymentRequests: null, adminLogs: null, rate: null, ratePromo: null, 'devProfile/installs': null };
    for (const id of Object.keys(clients)) {
      changes[`clients/${id}/pendingPayment`] = null;
      changes[`clients/${id}/lastPayment`] = null;
    }
    await patch(changes);
    await log('STATS_RESET', uid);
    return { ok: true };
  },
  async saveAnnouncement(d, uid) {
    const target = d.target || 'global';
    if (target !== 'global') await getClient(target);
    const path = (target === 'global' ? 'systemSettings' : 'clients/' + target) + '/announcement';
    if (d.clear) { await write(path, null); } else {
      await write(path, { id: newId('ANN'), title: clean(d.title, 80), message: clean(d.message, 500), imageUrl: https(d.imageUrl), buttonText: clean(d.buttonText, 30), buttonLink: https(d.buttonLink) });
    }
    await log('ANNOUNCEMENT_SAVED', uid, target === 'global' ? null : target);
    return { ok: true };
  },
  async saveWinback(d, uid) {
    await write('systemSettings/winback', { enabled: d.enabled === true, days: Math.min(90, Math.max(1, Number(d.days) || 3)), percent: Math.min(90, Math.max(1, Number(d.percent) || 20)) });
    await log('WINBACK_SAVED', uid);
    return { ok: true };
  },
  async savePromo(d, uid) {
    const code = promoCode(d.code), type = d.type === 'percent' ? 'percent' : 'flat', value = Number(d.value);
    if (code.length < 3) fail('Code needs at least 3 letters or numbers (A-Z, 0-9)');
    if (!(value > 0) || (type === 'percent' && value >= 100)) fail('Enter a correct discount');
    await write('systemSettings/promos/' + code, { type, value });
    await log('PROMO_SAVED', uid);
    return { ok: true };
  },
  async deletePromo(d, uid) {
    const code = promoCode(d.code);
    if (!code) fail('No code');
    await write('systemSettings/promos/' + code, null);
    await log('PROMO_DELETED', uid);
    return { ok: true };
  },
  async saveSettings(d, uid) {
    const isGlobal = d.target === 'global';
    if (!isGlobal) await getClient(d.target);
    if (!['payment', 'design'].includes(d.kind)) fail('Unknown setting');
    const value = d.reset ? null : d.kind === 'payment' ? cleanPayment(d.value) : cleanDesign(d.value);
    await write(`${isGlobal ? 'systemSettings' : 'clients/' + d.target}/${d.kind === 'payment' ? 'paymentConfig' : 'design'}`, value);
    await log(d.kind.toUpperCase() + '_SAVED', uid, isGlobal ? null : d.target);
    return { ok: true };
  },
  async decidePayment(d, uid) {
    const id = String(d.paymentId || ''), approve = d.approve === true, reason = clean(d.reason, 300);
    if (!validId(id)) fail('Bad payment ID');
    if (!approve && !reason) fail('Give a rejection reason');
    let was;
    const lock = await tx('paymentRequests/' + id, p => {
      was = p?.status;
      const stale = p?.status === 'PROCESSING' && Date.now() - (p.lockedAt || 0) > 60000;
      // a rejected payment can still be approved by the admin
      return p && (p.status === 'PENDING' || stale || (approve && p.status === 'REJECTED')) ? { ...p, status: 'PROCESSING', lockedAt: Date.now() } : undefined;
    });
    if (!lock.ok) fail('Already decided or in progress', 409);
    const p = lock.value, trx = 'approvedTransactions/' + p.trxId;
    if (approve) {
      if (!(await tx(trx, v => v === null || v === id ? id : undefined)).ok) {
        await write(`paymentRequests/${id}/status`, was === 'REJECTED' ? 'REJECTED' : 'PENDING');
        fail('This transaction already activated a license', 409);
      }
    } else {
      await tx(trx, v => v === id ? null : undefined);
    }
    const status = approve ? 'APPROVED' : 'REJECTED';
    const days = p.plan?.days, licPath = `clients/${p.clientId}/license`;
    if (approve) {
      // extend and remember the payment in ONE write, so a retry cannot add time twice
      const done = await tx(licPath, l => !l || l.applied?.[id] ? undefined : {
        ...l, applied: { ...l.applied, [id]: true },
        ...(days ? { trialEndsAt: Math.max(Date.now(), Number(l.trialEndsAt) || 0) + days * 864e5 } : { lifetime: true })
      });
      if (!done.ok && !done.value?.applied?.[id]) {
        await write(`paymentRequests/${id}/status`, was === 'REJECTED' ? 'REJECTED' : 'PENDING');
        fail('Could not update the license, try again', 503);
      }
    } else {
      if (await read(`${licPath}/applied/${id}`)) {
        await write(`paymentRequests/${id}/status`, was === 'REJECTED' ? 'REJECTED' : 'PENDING');
        fail('Time was already added for this payment. Press Approve to finish.', 409);
      }
      await tx('gatewayClaims/' + p.trxId, v => v === id ? null : undefined);
    }
    const pend = await read(`clients/${p.clientId}/pendingPayment`);
    await patch({
      [`paymentRequests/${id}/status`]: status,
      [`paymentRequests/${id}/decidedBy`]: uid,
      [`paymentRequests/${id}/decidedAt`]: Date.now(),
      [`paymentRequests/${id}/reason`]: reason || null,
      // do not disturb a newer request the client has already submitted
      ...((!pend || pend === id) && {
        [`clients/${p.clientId}/pendingPayment`]: null,
        [`clients/${p.clientId}/lastPayment`]: { id, status, reason: reason || null }
      })
    });
    await log('PAYMENT_' + status, uid, p.clientId, id);
    return { status };
  },
  async saveTelegram(d, uid, origin) {
    if (d.disconnect === true) {
      const cur = await read('telegramConfig');
      if (cur?.token) await open(cur.token).then(k => tg(k, 'deleteWebhook', {})).catch(() => {});
      await write('telegramConfig', null);
    } else {
      const old = (await read('telegramConfig')) || {};
      const token = clean(d.token), chatId = clean(d.chatId, 30) || old.chatId;
      if (token && !/^\d+:[\w-]{30,}$/.test(token)) fail('Bot token format is wrong');
      if (!(token || old.token) || !/^-?\d+$/.test(chatId || '')) fail('Token and numeric Chat ID required');
      await write('telegramConfig', {
        token: token ? await seal(token) : old.token,
        masked: token ? '••••' + token.slice(-4) : old.masked,
        chatId,
        enabled: d.enabled !== false,
        userIds: d.userIds === undefined ? old.userIds || null : list(d.userIds).join(',')
      });
      await connectButtons(origin);
    }
    await log('TELEGRAM_UPDATED', uid);
    return { ok: true };
  },
  async testTelegram(d, uid, origin) {
    const buttons = await connectButtons(origin);
    return { result: (await notify('MODS PRO test notification')) + ' | ' + buttons };
  },
  async setAdmin(d, uid) {
    const target = clean(d.uid, 128);
    if (!/^[A-Za-z0-9]{10,}$/.test(target)) fail('Enter the User UID from Firebase Authentication');
    if (target === uid) fail('You cannot change your own access');
    await write('admins/' + target, d.admin === true ? true : null);
    await log(d.admin ? 'ADMIN_ADDED' : 'ADMIN_REMOVED', uid);
    return { ok: true };
  },
  async getOverview() {
    const logsPromise = read('adminLogs', '?orderBy=%22%24key%22&limitToLast=50').catch(() => read('adminLogs'));
    const [clients, payments, logs, t, last, global] = await Promise.all([
      read('clients'),
      read('paymentRequests'),
      logsPromise,
      read('telegramConfig'),
      read('telegramStatus'),
      read('systemSettings')
    ]);
    const logEntries = Object.entries(logs || {})
      .map(([k, v]) => ({ key: k, ...v }))
      .sort((a, b) => (b.at || 0) - (a.at || 0))
      .slice(0, 50);
    return {
      clients: Object.entries(clients || {}).map(([id, c]) => ({
        id,
        ...(c?.profile || {}),
        status: c?.profile?.owner && c.license && !c.license.manual && !c.license.suspended ? 'PAID_LIFETIME' : statusOf(c?.license),
        manual: !!c?.license?.manual,
        deviceLock: !!c?.license?.deviceLock,
        deviceBound: !!c?.device,
        trialEndsAt: c?.license?.trialEndsAt,
        paymentConfig: c?.paymentConfig || null,
        design: c?.design || null
      })),
      payments: Object.entries(payments || {}).map(([id, p]) => ({ id, ...p })).sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0)),
      logs: logEntries,
      global: global || {},
      telegram: t ? { masked: t.masked, chatId: t.chatId, enabled: t.enabled, userIds: t.userIds } : null,
      telegramStatus: last
    };
  }
};

// after some days unpaid, send a one-time discount code for this client only
async function maybeWinback(id, c, g) {
  const w = g.winback;
  if (!w?.enabled || c.winbackSentAt) return;
  if (Date.now() - (c.license?.trialEndsAt || 0) < (Number(w.days) || 3) * 86400000) return;
  const got = await tx('clients/' + id + '/winbackSentAt', v => v ? undefined : Date.now());
  if (!got.ok) return;  // already sent, or another request is sending it right now
  const code = 'WB' + id.slice(3, 9);
  await write('systemSettings/promos/' + code, { type: 'percent', value: w.percent, client: id });
  await notify(`MODS PRO — WIN-BACK OFFER SENT\nClient: ${c.profile?.name || ''}\nApp: ${c.profile?.appName || ''}\nCode: ${code} (${w.percent}% off)`);
}

async function checkLicense(id, device, app, pkg) {
  let c = validId(id) && await read('clients/' + id);
  if (!c) return { allowed: false, status: 'UNKNOWN' };
  // the waiting screen asks every few seconds, so the time limit is applied to the second
  if (c.lastPayment?.status === 'PENDING') {
    await verifyAndNotify(c.lastPayment.id).catch(e => console.error('recheck', e));
    c = (await read('clients/' + id)) || c;
  }
  const status = statusOf(c.license);
  let allowed = status === 'TRIAL_ACTIVE' || status === 'PAID_LIFETIME';
  if (allowed && c.license.deviceLock) {
    const hash = device && await sha(device);
    // atomic: only the first device can claim an empty slot
    const ok = hash && (await tx(`clients/${id}/device`, v => !v || v.hash === hash ? { hash, at: v?.at || Date.now() } : undefined)).ok;
    if (!ok) return { allowed: false, status: 'DEVICE_BLOCKED', contact: await read('systemSettings/contact') };
  }
  // first connection: the app tells its real name, which replaces the one typed in the panel (once)
  const realName = clean(app, 60);
  if (realName && !c.profile?.appDetected) {
    const base = 'clients/' + id + '/profile/';
    await patch({ [base + 'appName']: realName, [base + 'givenAppName']: c.profile?.appName || '',
      [base + 'appPackage']: clean(pkg, 120), [base + 'appDetected']: true, ['devProfile/keys/' + id + '/appName']: realName });
  }
  const g = (await read('systemSettings')) || {};
  const out = { allowed, status, payment: c.lastPayment || null, announcement: c.announcement || g.announcement || null };
  if (!allowed) {
    const pr = await pricing();
    if (pr.annual > 0) out.pricing = pr;
    out.contact = g.contact || null;
    out.design = c.design || g.design || null;
    const p = c.paymentConfig || g.paymentConfig;
    if (status === 'TRIAL_EXPIRED') {
      out.paymentConfig = p ? { amount: p.amount, methods: (p.methods || []).filter(m => m.enabled) } : null;
      await maybeWinback(id, c, g).catch(() => {});
    }
  }
  if (status === 'TRIAL_ACTIVE') out.left = c.license.trialEndsAt - Date.now();
  return out;
}

// A second admin panel, run from your own Telegram chat
async function telegramCommand(msg, t, token) {
  if (String(msg.chat.id) !== String(t.chatId)) return;  // only your configured chat
  if (t.userIds && !list(t.userIds).includes(String(msg.from?.id))) return;
  const send = text => tg(token, 'sendMessage', { chat_id: msg.chat.id, text });
  const text = String(msg.text || '').trim();
  const cmd = text.split(/\s+/)[0].toLowerCase();
  const arg = text.slice(cmd.length).trim();
  const uid = 'telegram:' + msg.from.id;
  try {
    if (cmd === '/start' || cmd === '/help') return send(
      'MODS PRO bot commands:\n' +
      '/new Name | AppName | 7 | day — new client\n' +
      '/find word — search clients\n' +
      '/suspend CL-xxxx\n/restore CL-xxxx\n' +
      '/time CL-xxxx 7 day\n/delete CL-xxxx\n' +
      '/promo CODE flat 100   (or: percent 20)');
    if (cmd === '/new') {
      const [name, appName, amount, unit] = arg.split('|').map(s => s.trim());
      if (!name || !appName) return send('Use: /new Name | AppName | 7 | day');
      const r = await admin.createClient({ name, appName, amount, unit: unit || 'day' }, uid);
      return send(`Created ✅\nClient ID: ${r.clientId}\n\n<script src="https://animaxstudio09.github.io/master/license-client.js" data-client="${r.clientId}"><\/script>`);
    }
    if (cmd === '/find') {
      const clients = (await read('clients')) || {};
      const hits = Object.entries(clients)
        .filter(([cid, c]) => ((c.profile?.name || '') + (c.profile?.appName || '') + cid).toLowerCase().includes(arg.toLowerCase()))
        .slice(0, 8);
      return send(hits.length ? hits.map(([cid, c]) => `${cid}\n${c.profile?.name} — ${c.profile?.appName} · ${statusOf(c.license)}`).join('\n\n') : 'Nothing found');
    }
    if (cmd === '/suspend' || cmd === '/restore') {
      await admin.setSuspended({ clientId: arg, suspended: cmd === '/suspend' }, uid);
      return send('Done ✅');
    }
    if (cmd === '/time') {
      const [cid, amount, unit] = arg.split(/\s+/);
      await admin.updateClient({ clientId: cid, action: 'settime', amount, unit }, uid);
      return send('Time updated ✅');
    }
    if (cmd === '/delete') {
      await admin.deleteClient({ clientId: arg }, uid);
      return send('Deleted ✅');
    }
    if (cmd === '/promo') {
      const [code, type, value] = arg.split(/\s+/);
      await admin.savePromo({ code, type, value }, uid);
      return send('Promo saved ✅');
    }
    return send("I didn't understand that. Send /help.");
  } catch (e) {
    return send('❌ ' + (e instanceof Fail ? e.message : 'Something went wrong'));
  }
}

// ===== Licence of the receiver app itself (only the owner's Worker has LICENSE_KEY) =====
const TRIAL_DAYS = 5;
const hexOf = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

// the app checks this signature, so a copied or fake server cannot unlock it
async function signToken(data) {
  const der = Uint8Array.from(atob(String(ENV.LICENSE_KEY).trim()), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const raw = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(data)));
  // Android expects the DER form of the signature
  const int = a => { let i = 0; while (i < a.length - 1 && !a[i]) i++; const v = [...a.slice(i)]; if (v[0] & 128) v.unshift(0); return [2, v.length, ...v]; };
  const body = [...int(raw.slice(0, 32)), ...int(raw.slice(32))];
  return btoa(String.fromCharCode(48, body.length, ...body));
}

// the owner's own phone proves itself with RECEIVER_SECRET: it never expires
async function isOwnerPhone(b, device) {
  const sig = String(b.sig || '').toLowerCase(), who = String(b.receiverId || ''), ts = String(b.ts || '');
  if (!ENV.RECEIVER_SECRET || !/^[a-f0-9]{64}$/.test(sig) || !(Math.abs(Date.now() - Number(ts)) < 3e5)) return false;
  if (who !== (await gwConfig()).receiverId) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(ENV.RECEIVER_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', key, new Uint8Array(sig.match(/../g).map(x => parseInt(x, 16))), enc.encode(`license.${who}.${ts}.${device}`));
}

async function appLicense(b, ip) {
  if (!ENV.LICENSE_KEY) fail('LICENSE_KEY is not set on the Worker', 500);
  const device = String(b.device || ''), cert = String(b.cert || '');
  if (!/^[a-f0-9]{64}$/.test(device) || !/^[a-f0-9]{64}$/.test(cert)) fail('Bad request');
  const owner = await isOwnerPhone(b, device);
  const who = /^[\w-]{1,40}$/.test(String(b.receiverId || '')) ? String(b.receiverId) : '';
  // one licence per phone (the owner's too, so every phone can be seen and blocked in the panel);
  // installing again finds the same one, so the trial cannot restart
  const clientId = hexOf(await crypto.subtle.digest('SHA-256', enc.encode(`rcv:${ENV.ENC_KEY}:${device}`))).slice(0, 24);
  let c = await read('clients/' + clientId);
  if (!c?.license) {
    if (!owner) await limit('rateRegister', ip, 10);
    const now = Date.now();
    await tx('clients/' + clientId, v => v ? undefined : {
      profile: { name: 'Receiver ' + clientId.slice(0, 6), contact: '', appName: 'MODS PRO Payment Receiver', appDetected: true, createdAt: now },
      license: { deviceLock: true, trialStartedAt: now, trialEndsAt: now + TRIAL_DAYS * 864e5, suspended: false }
    });
    c = await read('clients/' + clientId);
  }
  // what the panel shows about this phone
  const p = c.profile || {}, now = Date.now();
  const info = { receiverApp: true, owner, receiverId: who || p.receiverId || '', model: clean(b.model, 60) || p.model || '' };
  if (Object.entries(info).some(([k, v]) => p[k] !== v) || !(now - p.lastSeen < 6e5)) await patch({ ...info, lastSeen: now }, `clients/${clientId}/profile`);
  // so that a blocked phone also loses the payment gateway, whatever its secret
  if (who) await write('systemSettings/receiverPhones/' + who, clientId);
  const certs = await read('systemSettings/appCerts');
  let view;
  if (owner && !c.license.suspended && !c.license.manual) {
    await write('systemSettings/appCerts/' + cert, true);  // remember which APK signature is genuine
    view = { allowed: true, status: 'PAID_LIFETIME', owner: true };
  } else {
    view = !owner && certs && !certs[cert] ? { allowed: false, status: 'MODIFIED', contact: await read('systemSettings/contact') }
      : await checkLicense(clientId, device);
  }
  const lifetime = view.status === 'PAID_LIFETIME';
  const token = JSON.stringify({ d: device, a: view.allowed === true, u: lifetime ? 0 : Math.max(1, Math.round(view.left || 0)), t: Date.now() });
  // a newer app version, if the panel announced one
  const update = await read('systemSettings/appUpdate');
  if (update) view.update = update;
  return { token, sign: await signToken(token), clientId, view };
}

async function submitPayment(b, ip) {
  const hour = Math.floor(Date.now() / 3600000);
  const who = b64url(await crypto.subtle.digest('SHA-256', enc.encode(ip || 'unknown'))).slice(0, 24);
  const rate = await tx('rate/' + who, v => v?.hour !== hour ? { hour, n: 1 } : v.n < 10 ? { hour, n: v.n + 1 } : undefined);
  if (!rate.ok) fail('Too many attempts, try later', 429);

  const clientId = String(b.clientId || '');
  const c = await getClient(clientId);
  if (c.license?.lifetime) fail('Already licensed', 409);

  if (c.license?.suspended) fail('License suspended', 403);
  const bound = c.license?.deviceLock && c.device?.hash;
  if (bound && bound !== await sha(String(b.device || ''))) fail('This license belongs to another device', 403);
  const plan = planFor(await pricing(), b);
  const q = await quote(c, b.promo, clientId, plan);

  const p = {
    clientId,
    ...(q.code && { promo: q.code, price: q.final }),
    appName: c.profile?.appName || '',
    ...(plan && { plan, price: q.final }),
    method: clean(b.method, 40),
    trxId: clean(b.trxId, 40).toUpperCase().replace(/[^A-Z0-9]/g, ''),
    amount: Number(b.amount),
    sender: clean(b.sender, 20),
    note: clean(b.note, 200),
    status: 'PENDING',
    expected: q.final,
    submittedAt: Date.now()
  };
  if (!p.method || p.trxId.length < 6 || !(p.amount > 0) || !/^\+?\d{11,14}$/.test(p.sender)) {
    fail('Check the payment details');
  }
  // one Transaction ID can be tried twice (to fix a typing mistake), never after it succeeded
  const tries = Object.values((await read('paymentRequests')) || {}).filter(x => x.trxId === p.trxId);
  if (tries.length >= 2 || tries.some(x => x.status !== 'REJECTED') || await read('approvedTransactions/' + p.trxId)) {
    fail('এই Transaction ID ব্যবহার হয়ে গেছে (Transaction ID already used)', 409);
  }

  const id = newId('PAY');
  if (!(await tx(`clients/${clientId}/pendingPayment`, v => v === null ? id : undefined)).ok) {
    fail('A payment is already pending', 409);
  }
  await patch({
    [`paymentRequests/${id}`]: p,
    [`clients/${clientId}/lastPayment`]: { id, status: 'PENDING' }
  });
  const v = await verify(id).catch(() => null);  // a gateway error leaves it for manual review
  const auto = await autoDecide(id, v);
  const price = q.final;
  await notify(
    `MODS PRO — NEW PAYMENT REQUEST\nClient ID: ${clientId}\nApplication: ${p.appName}\nPayment Request ID: ${id}\nMethod: ${p.method}\nTransaction ID: ${p.trxId}\nDuration: ${plan ? plan.lifetime ? 'Lifetime' : plan.days + ' day(s)' : 'Lifetime'}\nAmount: BDT ${p.amount}${price && p.amount !== price ? ` ⚠️ (price is BDT ${price})` : ''}\nSender: ${p.sender}\n${q.code ? `Promo: ${q.code} (BDT ${q.price} - ${q.discount} = ${q.final})\n` : ''}Status: ${auto ? 'AUTO ' + auto : 'PENDING VERIFICATION'}\nAuto check: ${v?.state || 'OFF'}${auto ? '' : '\\nটাকা এসেছে কিনা মিলিয়ে তারপর চাপুন।'}`,
    auto === 'APPROVED' ? undefined : auto ? { inline_keyboard: [[{ text: '✔️ তবুও Approve', callback_data: 'askok:' + id }]] } : payButtons(id)
  );
  return { paymentId: id, status: 'PENDING' };
}

async function adminId(request) {
  const auth = request.headers.get('Authorization') || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  const idToken = match ? match[1].trim() : '';
  if (!idToken) fail('Missing token', 401);

  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + ENV.API_KEY, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  });
  const data = r.ok ? await r.json() : null;
  const user = data?.users?.[0];
  if (!user || user.disabled || (await read('admins/' + user.localId)) !== true) {
    fail('Admins only', 403);
  }
  return user.localId;
}

export default {
  // Cron Trigger: rejects small payments that got no evidence within the gateway timeout
  async scheduled(event, env) {
    ENV = env;
    for (const [id, p] of Object.entries((await read('paymentRequests')) || {})) {
      if (p.status === 'PENDING') await verifyAndNotify(id);
    }
  },
  async fetch(request, env) {
    ENV = env;
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/+|\/+$/g, '');
    const isAdmin = path.startsWith('admin/');
    const headers = {
      'Access-Control-Allow-Origin': isAdmin ? env.PANEL_ORIGIN : '*',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };
    const reply = (data, status = 200) => Response.json(data, { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

    try {
      if (path === 'version') return reply({ version: 'v13-update' });
      if (path === 'telegram') {
        if (request.method !== 'POST' || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== await hookSecret()) {
          return reply({ error: 'Not found' }, 404);
        }
        // Always answer 200 so Telegram does not resend the same press
        await telegramUpdate(await request.json().catch(() => null)).catch(e => console.error('telegram', e));
        return reply({ ok: true });
      }
      if (path === 'receiver/event' && request.method === 'POST') return reply(await receiverEvent(request));
      if (path === 'shop/info') return reply({ videos: (await read('systemSettings/shopVideos')) || {} });
      if (path === 'checkLicense') {
        const q = k => url.searchParams.get(k) || '';
        return reply(await checkLicense(q('clientId'), q('device'), q('app'), q('pkg')));
      }
      if (request.method !== 'POST') return reply({ error: 'Not found' }, 404);
      const body = (await request.json().catch(() => ({}))) || {};
      if (path === 'app/license') {
        return reply(await appLicense(body, request.headers.get('cf-connecting-ip') || ''));
      }
      if (path === 'applyPromo') {
        await limit('ratePromo', request.headers.get('cf-connecting-ip') || '', 30);
        if (!promoCode(body.code)) fail('Invalid promo code');
        const cid = String(body.clientId || '');
        return reply(await quote(await getClient(cid), body.code, cid, planFor(await pricing(), body)));
      }
      if (path === 'submitPayment') {
        return reply(await submitPayment(body, request.headers.get('cf-connecting-ip') || ''));
      }
      const name = path.slice(6);
      if (!isAdmin || !Object.hasOwn(admin, name)) return reply({ error: 'Not found' }, 404);
      const uid = await adminId(request);
      return reply(await admin[name](body, uid, url.origin));
    } catch (e) {
      return reply(
        { error: e instanceof Fail ? e.message : 'Server error: ' + (e?.message || 'Unknown') },
        e?.status || 500
      );
    }
  }
};
