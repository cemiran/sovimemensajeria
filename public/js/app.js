/* Sovime Mensajería – SPA (web + móvil / PWA) sin build step */
'use strict';

// ================= Utilidades =================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toLocaleDateString('en-CA');
const fmtDT = (s) => (s ? new Date(s.replace(' ', 'T') + (s.includes('Z') ? '' : 'Z')).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : '—');
const fmtN = (n, d = 0) => (n == null || isNaN(n) ? '—' : Number(n).toLocaleString('es-MX', { maximumFractionDigits: d, minimumFractionDigits: d }));
const money = (n) => (n ? Number(n).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }) : '—');

const STATUS = {
  pendiente: 'Pendiente', asignado: 'Asignado', cargado: 'En vehículo', entregado: 'Entregado', fallido: 'Fallido', cancelado: 'Cancelado',
  planificada: 'Planificada', en_curso: 'En curso', completada: 'Completada',
};
const badge = (s) => `<span class="badge b-${s}">${STATUS[s] || esc(s)}</span>`;
const FAIL_REASONS = ['Cliente ausente', 'Dirección incorrecta', 'Rechazado por cliente', 'No es cliente Telnor', 'Zona de riesgo / sin acceso', 'Paquete dañado', 'Reprogramado por cliente', 'Otro'];
const PIN_COLORS = { pendiente: '#7b8a85', asignado: '#2364aa', cargado: '#c27c0e', entregado: '#1f8a4c', fallido: '#c0392b' };
const ROUTE_COLORS = ['#1d5a96', '#e5612a', '#b34ad1', '#d9822b', '#c0392b', '#2a9d8f', '#6d597a', '#e76f51'];

const I = {
  dash: '<path d="M3 13h8V3H3zm0 8h8v-6H3zm10 0h8V11h-8zm0-18v6h8V3z"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3.3 7.6L12 12.5l8.7-4.9M12 12.5V21"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 000-7h-9a3.5 3.5 0 010-7H16"/>',
  inv: '<path d="M4 7h16M4 12h16M4 17h10"/><rect x="2" y="3" width="20" height="18" rx="2"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M1 21v-1a6 6 0 0112 0v1M17 11a3 3 0 100-6M23 21v-1a5 5 0 00-4-4.9"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-6"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1a1.6 1.6 0 00-2.7-1.1l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.6 1.6 0 003 15H3a2 2 0 110-4h.1a1.6 1.6 0 001.1-2.7l-.1-.1a2 2 0 112.8-2.8l.1.1A1.6 1.6 0 009 4.6V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-1a8 8 0 0116 0v1"/>',
  building: '<path d="M3 21h18M5 21V5a2 2 0 012-2h7a2 2 0 012 2v16M16 9h3a2 2 0 012 2v10M9 7h2M9 11h2M9 15h2"/>',
  scan: '<path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3M7 8v8M10 8v8M13 8v8M17 8v8"/>',
  truck: '<path d="M1 4h14v12H1zM15 9h4l3 3v4h-7"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>',
  history: '<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  nav: '<path d="M3 11l19-9-9 19-2-8z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
  camera: '<path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.9 17.9A10 10 0 0112 20c-7 0-11-8-11-8a18 18 0 015.1-5.9M9.9 4.2A9 9 0 0112 4c7 0 11 8 11 8a18 18 0 01-2.2 3.2M1 1l22 22"/><path d="M14.1 14.1a3 3 0 01-4.2-4.2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M16 7l3 3M19 4l2 2"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  upload: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>',
  chev: '<path d="M9 18l6-6-6-6"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  sign: '<path d="M3 17c3-1 4-6 6-6s1 5 3 5 3-3 4-3 2 2 5 2"/><path d="M3 21h18"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L2 12V2h10l8.6 8.6a2 2 0 010 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  chat: '<path d="M21 12a8.5 8.5 0 01-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1121 12z"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
  ext: '<path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',
  video: '<path d="M23 7l-7 5 7 5z"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  pause: '<circle cx="12" cy="12" r="10"/><path d="M10 15V9M14 15V9"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>',
  live: '<circle cx="12" cy="10" r="3"/><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/>',
};
const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k] || ''}</svg>`;

function toast(msg, type = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), type === 'bad' ? 5000 : 3000);
}
function beep(ok = true) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = ok ? 1200 : 300;
    g.gain.value = 0.08;
    o.connect(g).connect(ctx.destination);
    o.start();
    setTimeout(() => { o.stop(); ctx.close(); }, ok ? 90 : 300);
    navigator.vibrate?.(ok ? 60 : [100, 60, 100]);
  } catch {}
}

// ================= Estado y API =================
const store = {
  get token() { try { return localStorage.getItem('um_token'); } catch { return null; } },
  set token(v) { try { v ? localStorage.setItem('um_token', v) : localStorage.removeItem('um_token'); } catch {} },
  get user() { try { return JSON.parse(localStorage.getItem('um_user') || 'null'); } catch { return null; } },
  set user(v) { try { v ? localStorage.setItem('um_user', JSON.stringify(v)) : localStorage.removeItem('um_user'); } catch {} },
};
let SETTINGS = {};

// Modo repartidor: un supervisor o despachador con "También reparte" puede usar la app como repartidor
const canDeliver = () => !!store.user && store.user.role !== 'repartidor' && !!store.user.can_deliver;
const driverMode = () => !!store.user && (store.user.role === 'repartidor' || (canDeliver() && (() => { try { return localStorage.getItem('modo') === 'repartidor'; } catch { return false; } })()));
function setMode(driver) { try { localStorage.setItem('modo', driver ? 'repartidor' : 'oficina'); } catch {} location.hash = driver ? '#/my' : '#/dashboard'; render(); }
async function api(method, url, body, timeout) {
  const ctl = timeout ? new AbortController() : null;
  const tmr = ctl && setTimeout(() => ctl.abort(), timeout);
  try { return await apiCall(method, url, body, ctl?.signal); } finally { clearTimeout(tmr); }
}
async function apiCall(method, url, body, signal) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(store.token ? { Authorization: 'Bearer ' + store.token } : {}), ...(canDeliver() && driverMode() ? { 'X-As-Driver': '1' } : {}) },
    body: body ? JSON.stringify(body) : undefined, signal,
  });
  const renew = res.headers.get('X-Renew-Token');
  if (renew) store.token = renew; // la sesión se renueva sola mientras se usa la app
  if (res.status === 401 && url !== '/api/auth/login') {
    store.token = null;
    store.user = null;
    render();
    throw new Error('Sesión expirada');
  }
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : null;
  if (res.ok && data?.priority_added?.length) setTimeout(() => toast(`⭐ Se sumaron ${data.priority_added.length} pedido(s) de alta prioridad cercanos: ${data.priority_added.slice(0, 4).map((x) => `${x.tracking_code} → ${x.driver}`).join(', ')}${data.priority_added.length > 4 ? '…' : ''}`, 'ok'), 400);
  if (!res.ok) {
    const e = new Error(data?.error || 'Error ' + res.status);
    e.data = data;
    e.status = res.status;
    throw e;
  }
  return data;
}
const GET = (u) => api('GET', u);
const POST = (u, b, timeout) => api('POST', u, b || {}, timeout);
const PUT = (u, b) => api('PUT', u, b || {});

// ---- Almacén del teléfono (IndexedDB): guarda fotos sin el límite de ~5 MB de localStorage ----
const kv = {
  db: null,
  open() {
    return (this.db ||= new Promise((ok, no) => {
      const r = indexedDB.open('um', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { r.result.onclose = () => { this.db = null; }; ok(r.result); };
      r.onerror = () => no(r.error);
    }).catch((e) => { this.db = null; throw e; }));
  },
  async run(mode, fn) {
    const d = await this.open();
    return new Promise((ok, no) => {
      const t = d.transaction('kv', mode); const q = fn(t.objectStore('kv'));
      t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error || new Error('Almacén del teléfono lleno'));
    });
  },
  get(k) { return this.run('readonly', (o) => o.get(k)); },
  set(k, v) { return this.run('readwrite', (o) => o.put(v, k)); },
  del(k) { return this.run('readwrite', (o) => o.delete(k)); },
  all(prefix) { return this.run('readonly', (o) => o.getAll(IDBKeyRange.bound(prefix, prefix + '\uffff'))); },
};

// ---- Cola offline (entregas registradas sin señal) ----
const outbox = {
  busy: false,
  legacy() { try { return JSON.parse(localStorage.getItem('um_outbox') || '[]'); } catch { return []; } },
  // las que dejó la versión anterior en localStorage pasan al almacén nuevo (se borran de allá solo si ya quedaron guardadas)
  async migrate() {
    const l = this.legacy(); if (!l.length) return;
    for (const [i, it] of l.entries()) { const id = it.id || `out:${String(it.at || 0).padStart(14, '0')}:${i}`; await kv.set(id, { ...it, id }); }
    localStorage.removeItem('um_outbox');
  },
  async list() {
    let l;
    try { await this.migrate(); l = await kv.all('out:'); } catch { l = this.legacy(); }
    return l.filter((it) => !it.uid || it.uid === store.user?.id);
  },
  async push(item) {
    const it = { ...item, id: `out:${String(Date.now()).padStart(14, '0')}:${Math.random().toString(36).slice(2, 8)}`, uid: store.user?.id };
    try { await kv.set(it.id, it); }
    catch {
      try { localStorage.setItem('um_outbox', JSON.stringify([...this.legacy(), it])); }
      catch { throw new Error('Sin señal y el teléfono no tiene espacio para guardar la entrega. No cierres esta pantalla: libera espacio o busca señal y vuelve a confirmar.'); }
    }
  },
  async drop(id) { await kv.del(id).catch(() => {}); const l = this.legacy(); if (l.some((x) => x.id === id)) localStorage.setItem('um_outbox', JSON.stringify(l.filter((x) => x.id !== id))); },
  orderId: (it) => Number(it.url.split('/')[3]),
  async clearOrder(id) { for (const it of await this.list()) if (this.orderId(it) === Number(id)) await this.drop(it.id); },
  // Nunca se borra una evidencia que el servidor no haya recibido: si la rechaza, se queda en el teléfono para corregirla
  async flush(manual) {
    if (this.busy || !navigator.onLine || !store.token) return;
    this.busy = true;
    let sent = 0, bad = 0;
    try {
      for (const it of await this.list()) {
        if (it.err && manual !== it.id) continue;
        try { await POST(it.url, it.body, 90000); await this.drop(it.id); sent++; }
        catch (e) {
          if (!e.status || e.status === 401) break; // sin señal o sin sesión: se intenta después
          if (e.status >= 500 || e.status === 408 || e.status === 429) continue;
          // ya se había recibido (se cortó la señal antes de la respuesta)
          if (e.status === 409 && e.message.includes(it.url.endsWith('/fail') ? '"fallido"' : '"entregado"')) { await this.drop(it.id); sent++; continue; }
          bad++; await kv.set(it.id, { ...it, err: e.message }).catch(() => {});
          toast(`${it.label}: ${e.message}`, 'bad');
        }
      }
    } catch {} finally { this.busy = false; }
    if (sent) toast(`Sincronizadas ${sent} evidencias`, 'ok');
    if ((sent || bad) && /^#\/my($|\?)/.test(location.hash) && !$('.modal-bg')) render();
  },
  async retry(id) { toast('Enviando…'); await this.flush(id); },
  async fix(id) { // abre la entrega con todo lo capturado para corregir lo que falta
    const it = (await this.list()).find((x) => x.id === id); if (!it) return;
    const mode = it.url.endsWith('/fail') ? 'fail' : 'deliver', b = it.body, o = this.orderId(it);
    await draft.save(o, mode, { photo: b.photo, facPhoto: b.facade_photo, sig: b.signature, verified: b.barcode_verified, f: { rname: b.receiver_name, rrel: b.receiver_relation, rdoc: b.receiver_id_doc, notes: b.notes, reason: b.reason, contacted: !!b.contacted } });
    location.hash = `#/${mode}/${o}`;
  },
  async remove(id) { if (await confirmDlg('¿Quitar esta evidencia del teléfono? No se ha registrado en el sistema y se pierde.')) { await this.drop(id); render(); } },
  bar(l) {
    const ok = l.filter((x) => !x.err), bad = l.filter((x) => x.err);
    return (ok.length ? `<div class="offline-bar">${ok.length} evidencia${ok.length === 1 ? '' : 's'} en cola de envío: se manda${ok.length === 1 ? '' : 'n'} sola${ok.length === 1 ? '' : 's'} al tener señal</div>` : '')
      + bad.map((x) => `<div class="card stack" style="margin-bottom:12px;border:2px solid var(--bad,#c0392b);padding:10px 12px"><div><b>⚠️ ${esc(x.label)} no se registró</b><br><small>${esc(x.err)}</small></div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm primary" onclick="outbox.fix('${esc(x.id)}')">Abrir y corregir</button><button class="btn sm" onclick="outbox.retry('${esc(x.id)}')">Reintentar</button><button class="btn sm ghost" onclick="outbox.remove('${esc(x.id)}')">Quitar</button></div></div>`).join('');
  },
};
window.addEventListener('online', () => outbox.flush());
setInterval(() => outbox.flush(), 30000);

async function postOrQueue(url, body, label) {
  try {
    return await POST(url, body, 45000);
  } catch (e) {
    if (e.status && ![502, 503, 504].includes(e.status)) throw e; // error real del servidor
    await outbox.push({ url, body, label, at: Date.now() });
    toast('Sin conexión: guardado, se enviará automáticamente', '');
    return { queued: true };
  }
}

// ---- Borrador de la entrega: si el teléfono cierra la app al abrir la cámara, no se pierde lo capturado ----
const DRAFT_MS = 12 * 3600000;
const draft = {
  key: (id, mode) => `draft:${store.user?.id}:${id}:${mode}`,
  async get(id, mode) { try { const d = await kv.get(this.key(id, mode)); return d && Date.now() - d.at < DRAFT_MS ? d : null; } catch { return null; } },
  save(id, mode, d) { return kv.set(this.key(id, mode), { ...d, id, mode, uid: store.user?.id, at: Date.now() }).catch(() => {}); },
  del(id, mode) { return kv.del(this.key(id, mode)).catch(() => {}); },
  async clean() { try { for (const d of await kv.all('draft:')) if (Date.now() - d.at >= DRAFT_MS) await kv.del(`draft:${d.uid}:${d.id}:${d.mode}`); } catch {} },
};

// ================= Modal =================
function modal(title, body, { wide = false, footer = '', onClose, sheet = false } = {}) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg' + (sheet ? ' sheet' : '');
  bg.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
    <header><h2>${esc(title)}</h2><button class="btn ghost sm" data-close aria-label="Cerrar">${icon('x')}</button></header>
    <div class="body">${body}</div>${footer ? `<footer>${footer}</footer>` : ''}</div>`;
  const close = () => { bg.remove(); onClose?.(); setTimeout(() => window.__modalClosed?.(), 50); };
  bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-close]')) close(); });
  document.body.appendChild(bg);
  return { el: bg, close };
}
function confirmDlg(msg) {
  return new Promise((ok) => {
    const m = modal('Confirmar', `<p>${esc(msg)}</p>`, { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="cfm">Aceptar</button>', onClose: () => ok(false) });
    $('#cfm', m.el).onclick = () => { ok(true); m.el.remove(); };
  });
}

// ================= Mapas =================
function makeMap(el, center, zoom = 12) {
  const map = L.map(el, { zoomControl: true, preferCanvas: true }).setView(center || [Number(SETTINGS.depot_lat) || 19.43, Number(SETTINGS.depot_lng) || -99.13], zoom);
  baseTiles(map);
  const fitAfter = map.fitBounds.bind(map);
  map.fitBounds = (b, o) => { o = { ...o, animate: false }; map._lastFit = [b, o]; return fitAfter(b, o); };
  setTimeout(() => { map.invalidateSize(); if (map._lastFit) fitAfter(...map._lastFit); }, 150);
  return map;
}
const pinIcon = (label, color, chk = false) => L.divIcon({ className: '', html: `<div class="pin${chk ? ' chk' : ''}" style="background:${color}"><span>${esc(label)}</span></div>${chk ? '<b class="pin-q" title="Ubicación por revisar">!</b>' : ''}`, iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -26] });
// ubicación aproximada (calle, colonia o centro de la ciudad): se marca para que el repartidor la revise o la oficina la corrija
const geoChk = (q) => ['calle', 'colonia', 'cp', 'ciudad'].includes(q);
const GEO_TXT = { ciudad: 'centro de la ciudad', calle: 'por calle', colonia: 'en su colonia', cp: 'por código postal' };
// teléfonos del cliente para el repartidor: móvil, adicional y la línea Telnor (todos se pueden marcar)
// teléfono siempre corrido, sin espacios ni guiones
const fmtTel = (p) => { const t = String(p || '').trim(); const d = t.replace(/[\s\-().\/]/g, ''); return /^\+?\d+$/.test(d) ? d : t; };
const isPrio = (o) => o && (o.priority === 'alta' || Number(o.customer_priority) === 1);
const prioBadge = (o) => (isPrio(o) ? '<span class="badge b-alta" title="Alta prioridad: entra en la ruta cercana aunque no se elija">⭐ Alta prioridad</span>' : '');
const phonesLine = (o) => [o.customer_phone && ['Móvil', o.customer_phone], o.customer_phone_alt && ['Adicional', o.customer_phone_alt], o.telnor_phone && ['Telnor', o.telnor_phone]]
  .filter(Boolean).map(([l, p]) => `<a href="tel:${esc(String(p).replace(/[^\d+]/g, ''))}" class="tel-l${l === 'Telnor' ? ' telnor' : ''}" onclick="event.stopPropagation()">${icon('phone')} ${l}: <b class="mono">${esc(fmtTel(p))}</b></a>`).join('');
const geoWarn = (q) => (geoChk(q) ? `<span class="chip warn" title="Ubicación aproximada (${GEO_TXT[q]}): el repartidor la confirma al llegar o la oficina mueve el pin">⚠ Ubicación aproximada · ${GEO_TXT[q]}</span>` : '');
const depotIcon = () => L.divIcon({ className: '', html: '<div class="depot-pin">🏭</div>', iconSize: [30, 30], iconAnchor: [15, 15] });
const truckIcon = () => L.divIcon({ className: '', html: '<div class="truck-pin">🚚</div>', iconSize: [34, 34], iconAnchor: [17, 17] });
function depotLatLng() { return [Number(SETTINGS.depot_lat), Number(SETTINGS.depot_lng)]; }

function drawRoute(map, stops, color = '#1d5a96', { depot = true, fit = true, onEdit = null, collect = null, depotLL = null, into = null, popupExtra = null } = {}) {
  const pts = [];
  const tgt = into || map;
  const dll = depotLL && depotLL[0] != null ? depotLL : depotLatLng();
  if (depot) { L.marker(dll, { icon: depotIcon() }).addTo(map).bindPopup(depotLL ? 'Punto de salida' : esc(SETTINGS.depot_name)); pts.push(dll); }
  for (const s of stops) {
    if (s.lat == null) continue;
    const ll = [s.lat, s.lng];
    pts.push(ll);
    const mk = L.marker(ll, { icon: pinIcon(s.stop_seq ?? '•', ['entregado', 'fallido'].includes(s.status) ? PIN_COLORS[s.status] : color, geoChk(s.geo_quality) && !['entregado', 'fallido'].includes(s.status)) })
      .addTo(tgt)
      .bindPopup(`<b>${esc(s.stop_seq ?? '')}. ${esc(s.customer_name)}</b><br>${esc(s.address)}<br>${esc(s.tracking_code)} · ${STATUS[s.status]}${s.eta ? '<br>ETA ' + esc(s.eta) : ''}${geoChk(s.geo_quality) ? '<br>' + geoWarn(s.geo_quality) : ''}${onEdit ? stopEditButtons() : ''}${popupExtra ? popupExtra(s) : ''}`);
    if (onEdit) wireStopEdit(map, mk, s, onEdit);
    collect?.push({ s, mk });
  }
  if (pts.length > 1) {
    const dashed = L.polyline(pts, { color, weight: 4, opacity: 0.75, dashArray: '6 6' }).addTo(tgt);
    // con Google o el motor de rutas propio: el camino real por calles reemplaza la línea punteada
    if ((SETTINGS.google_maps === '1' || SETTINGS.road_engine === '1') && pts.length <= 200) POST('/api/directions/path', { points: pts }).then((r) => {
      if (!['google', 'osrm'].includes(r.source) || !r.coords?.length || !map.hasLayer(dashed)) return;
      const road = L.polyline(r.coords, { color, weight: 5, opacity: 0.8 });
      tgt.removeLayer(dashed); road.addTo(tgt);
    }).catch(() => {});
  }
  if (fit && pts.length) map.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
  return pts;
}
// ---- Editar cliente y ubicación desde un mapa de ruta ----
const stopEditButtons = () => `<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="btn sm" data-ed="1">${icon('person')} Editar cliente</button><button class="btn sm" data-mv="1">${icon('live')} Mover ubicación</button><button class="btn sm" data-stp="1">${icon('check')} Estado</button></div>`;
async function afterCustomerMoved(s, onEdit) {
  // la ruta se reordena con la nueva ubicación (solo si aún no sale o tiene paradas pendientes)
  if (s.route_id && ['asignado', 'cargado'].includes(s.status)) {
    try { const o = await POST(`/api/routes/${s.route_id}/optimize`); toast(`Ruta recalculada: ${fmtN(o.distance_km, 1)} km`, 'ok'); } catch {}
  }
  onEdit();
}
// El cliente sí lo quiere: el pedido no entregado regresa a la ruta de hoy del mismo repartidor (o de otro)
async function reactivateOrder(o, after) {
  const drivers = await GET('/api/users?role=repartidor&active=1').catch(() => []);
  const did = o.driver_id || o.evidences?.find((e) => e.result === 'fallido')?.driver_id;
  const d = modal('El cliente sí lo quiere', `<form id="raF" class="stack">
    <p style="margin:0"><b>${esc(o.customer_name || '')}</b> · ${esc(o.tracking_code)}<br><small class="muted">Regresa como parada pendiente a la ruta de hoy. El intento anterior queda en el historial, marcado como reactivado.</small></p>
    <label class="f">Repartidor<select name="driver_id">${drivers.map((x) => `<option value="${x.id}" ${x.id === did ? 'selected' : ''}>${esc(x.name)}${x.id === did ? ' (el mismo)' : ''}</option>`).join('')}</select></label>
    <div class="grid g2"><label class="f">Hora acordada (opcional)<input type="time" name="appointment_time" /></label>
    <label class="f">Nota<input name="reason" value="El cliente confirmó que sí lo quiere" /></label></div></form>`,
    { footer: '<button class="btn" data-close>Cancelar</button><button class="btn ok" id="raOk">↩ Regresar a la ruta</button>' });
  $('#raOk', d.el).onclick = async () => {
    const f = $('#raF', d.el);
    try { const x = await POST(`/api/orders/${o.id}/reactivate`, { driver_id: Number(f.driver_id.value), reason: f.reason.value, appointment_time: f.appointment_time.value }); toast(`${o.tracking_code} regresó a la ruta de ${x.driver}`, 'ok'); d.close(); after?.(); }
    catch (e) { toast(e.message, 'bad'); }
  };
}
// Quitar clientes de una ruta: liberarlos, reprogramarlos o cancelarlos (administrador)
function removeFromRoute(r, ids, after) {
  if (!ids.length) return;
  const stops = r.stops.filter((x) => ids.includes(x.id));
  const loaded = stops.filter((x) => x.status === 'cargado').length;
  const tom = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toLocaleDateString('en-CA'); })();
  const d = modal(ids.length === 1 ? 'Quitar cliente de la ruta' : `Quitar ${ids.length} clientes de la ruta`, `<form id="rmF" class="stack">
    <div class="table-wrap" style="max-height:180px"><table><tbody>${stops.map((x) => `<tr><td><b>${esc(x.customer_name)}</b><br><small class="muted">${esc(x.tracking_code)} · ${esc(x.address || '')}</small></td><td>${badge(x.status)}</td></tr>`).join('')}</tbody></table></div>
    ${loaded ? `<div class="offline-bar">${loaded} paquete(s) ya están cargados en la unidad de ${esc(r.driver_name || 'el repartidor')}: pídele que los regrese al almacén.</div>` : ''}
    <fieldset class="ch-line"><legend>¿Qué hacer con ${ids.length === 1 ? 'el pedido' : 'los pedidos'}?</legend>
      <label class="row" style="gap:8px"><input type="radio" name="mode" value="liberar" checked /> <span>Liberar <small class="muted">(queda pendiente, sin repartidor, para asignarlo a quien elijas)</small></span></label>
      <label class="row" style="gap:8px"><input type="radio" name="mode" value="fecha" /> <span class="grow">Reprogramar para</span><input type="date" name="date" value="${tom}" style="width:auto" /></label>
      ${store.user.role === 'admin' ? '<label class="row" style="gap:8px"><input type="radio" name="mode" value="cancelar" /> <span>Cancelar el pedido <small class="muted">(regresan existencias y S/N)</small></span></label>' : ''}
    </fieldset>
    <label class="f">Motivo (opcional)<input name="reason" placeholder="Ej. el cliente pidió cambiar de día" /></label>
    <small class="muted">La ruta de ${esc(r.driver_name || 'el repartidor')} se reordena sola.</small></form>`,
    { footer: '<button class="btn" data-close>Cancelar</button><button class="btn bad" id="rmOk">Quitar de la ruta</button>' });
  $('#rmOk', d.el).onclick = async () => {
    const f = $('#rmF', d.el);
    const md = f.mode.value;
    if (md === 'cancelar' && !(await confirmDlg(`¿Cancelar ${ids.length} pedido(s)?`))) return;
    try {
      await PUT('/api/routes/' + r.id, { remove_order_ids: ids, remove_mode: md, remove_date: md === 'fecha' ? f.date.value : null, reason: f.reason.value });
      toast(`${ids.length} cliente(s) quitados de la ruta${md === 'fecha' ? ' y reprogramados al ' + f.date.value : md === 'cancelar' ? ' y cancelados' : ': quedan pendientes'}`, 'ok');
      d.close(); after();
    } catch (e) { toast(e.message, 'bad'); }
  };
}
function wireStopEdit(map, mk, s, onEdit) {
  mk.on('popupopen', (e) => {
    const el = e.popup.getElement();
    $('[data-ed]', el)?.addEventListener('click', async () => {
      map.closePopup();
      const c = await GET('/api/customers/' + s.customer_id);
      customerForm(c, () => afterCustomerMoved(s, onEdit));
    });
    $('[data-stp]', el)?.addEventListener('click', () => { map.closePopup(); statusPicker(s, () => onEdit()); });
    $('[data-mv]', el)?.addEventListener('click', () => {
      map.closePopup();
      const from = mk.getLatLng();
      mk.dragging.enable();
      mk.setZIndexOffset(2000);
      toast(`Arrastra el pin de ${s.customer_name} al domicilio correcto`, '');
      mk.once('dragend', async () => {
        mk.dragging.disable();
        const to = mk.getLatLng();
        if (!(await confirmDlg(`¿Guardar la nueva ubicación de ${s.customer_name}? Se usará en todas sus entregas.`))) { mk.setLatLng(from); return; }
        try {
          await api('PUT', '/api/customers/' + s.customer_id, { lat: to.lat, lng: to.lng });
          toast('Ubicación guardada', 'ok');
          afterCustomerMoved(s, onEdit);
        } catch (er) { toast(er.message, 'bad'); mk.setLatLng(from); }
      });
    });
  });
}
function editableCustomerPin(map, layer, c, onSaved) {
  // c: { id (cliente), name, address, extra }
  layer.bindPopup(`<b>${esc(c.name)}</b><br>${esc(c.address || '')}${c.extra || ''}<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="btn sm" data-ced="1">${icon('person')} Editar cliente</button><button class="btn sm" data-cmv="1">${icon('live')} Mover ubicación</button></div>`);
  layer.on('popupopen', (e) => {
    const el = e.popup.getElement();
    $('[data-ced]', el)?.addEventListener('click', async () => { map.closePopup(); customerForm(await GET('/api/customers/' + c.id), () => onSaved?.()); });
    $('[data-cmv]', el)?.addEventListener('click', () => {
      map.closePopup();
      toast(`Toca el mapa en el domicilio correcto de ${c.name}`, '');
      map.getContainer().style.cursor = 'crosshair';
      map.once('click', async (ev) => {
        map.getContainer().style.cursor = '';
        if (!(await confirmDlg(`¿Guardar la nueva ubicación de ${c.name}? Se usará en todas sus entregas.`))) return;
        try { await api('PUT', '/api/customers/' + c.id, { lat: ev.latlng.lat, lng: ev.latlng.lng }); layer.setLatLng(ev.latlng); toast('Ubicación guardada', 'ok'); }
        catch (er) { toast(er.message, 'bad'); }
      });
    });
  });
}
// Clientes sin ubicación: lista para abrirlos y marcarlos en el mapa
async function unlocatedCustomers(officeId) {
  const r = await GET(`/api/customers?limit=200000${officeId ? '&office_id=' + officeId : ''}`);
  const list = r.rows.filter((c) => c.lat == null || geoChk(c.geo_quality)).sort((a, b) => (a.lat == null ? 0 : a.geo_quality === 'ciudad' ? 1 : 2) - (b.lat == null ? 0 : b.geo_quality === 'ciudad' ? 1 : 2));
  const m = modal(`Ubicaciones por revisar (${list.length})`, `<div class="stack"><input id="unQ" placeholder="Buscar por nombre, dirección o ciudad" />
    <div class="table-wrap" style="max-height:60vh"><table><tbody>${list.map((c) => `<tr class="click" data-u="${c.id}" data-t="${esc((c.name + ' ' + c.address + ' ' + (c.city || '')).toLowerCase())}"><td><b>${esc(c.name)}</b><br><small class="muted">${esc(c.address || '')}${c.city ? ', ' + esc(c.city) : ''}</small></td><td><small class="muted">${c.lat == null ? (c.geo_quality === 'no_encontrada' ? 'no encontrado' : 'por ubicar') : geoWarn(c.geo_quality)}</small></td><td class="r"><button class="btn sm">Ubicar</button></td></tr>`).join('') || '<tr><td class="muted">Todos los clientes tienen ubicación ✅</td></tr>'}</tbody></table></div>
    <small class="muted">Abre el cliente, toca <b>Ubicar</b> o toca el mapa en su domicilio, y guarda.</small></div>`, { wide: true, footer: '<button class="btn primary" data-close>Cerrar</button>' });
  $('#unQ', m.el).oninput = (e) => { const q = e.target.value.toLowerCase().trim(); $$('tr[data-u]', m.el).forEach((tr) => (tr.hidden = !!q && !tr.dataset.t.includes(q))); };
  $$('tr[data-u]', m.el).forEach((tr) => (tr.onclick = async () => customerForm(await GET('/api/customers/' + tr.dataset.u), () => { tr.remove(); })));
}
// Destino para Google Maps / Waze: el pin si es exacto (o confirmado); si es aproximado, la dirección escrita
const navAddr = (s) => [s.address, s.customer_colonia && !String(s.address || '').toUpperCase().includes(String(s.customer_colonia).toUpperCase()) ? 'Col. ' + s.customer_colonia : '',
  s.customer_city, /san luis/i.test(s.customer_city || '') ? 'Sonora' : 'Baja California', 'México'].filter(Boolean).join(', ');
const exactPin = (s) => s.lat != null && !(typeof geoChk === 'function' && geoChk(s.geo_quality));
const navDest = (s) => (exactPin(s) ? `${s.lat},${s.lng}` : navAddr(s));
function navUrl(s, app) {
  if (app === 'waze') return exactPin(s) ? `https://waze.com/ul?ll=${s.lat},${s.lng}&navigate=yes` : `https://waze.com/ul?q=${encodeURIComponent(navAddr(s))}&navigate=yes`;
  return `https://www.google.com/maps/dir/?api=1&travelmode=driving&dir_action=navigate&destination=${encodeURIComponent(navDest(s))}`;
}
// Abre la navegación en la APP de mapas del teléfono (más estable que una página web):
// Android → Google Maps navegando; iPhone → Google Maps si está instalado, si no Apple Maps (viene en todo iPhone)
const IS_ANDROID = /Android/i.test(navigator.userAgent);
function openNav(s, app) {
  const dest = navDest(s);
  const apple = `https://maps.apple.com/?daddr=${encodeURIComponent(dest)}&dirflg=d`;
  if (app === 'waze') { location.href = navUrl(s, 'waze'); return; }
  if (app === 'apple') { location.href = apple; return; }
  if (typeof IS_IOS !== 'undefined' && IS_IOS) {
    const t = Date.now();
    location.href = `comgooglemaps://?daddr=${encodeURIComponent(dest)}&directionsmode=driving`;
    // si Google Maps no está instalado, la página sigue visible: se abre Apple Maps
    setTimeout(() => { if (document.visibilityState === 'visible' && Date.now() - t < 3000) location.href = apple; }, 1500);
    return;
  }
  if (IS_ANDROID) { location.href = `google.navigation:q=${encodeURIComponent(dest)}&mode=d`; return; }
  window.open(navUrl(s, 'google'), '_blank', 'noopener');
}
// app con la que navega este teléfono (se recuerda por dispositivo): google (recomendado), waze, apple o app
const navPref = () => { try { return localStorage.getItem('navApp') || 'google'; } catch { return 'google'; } };
const NAV_NAME = { google: 'Google Maps', waze: 'Waze', apple: 'Apple Maps', app: 'el mapa de la app' };
// app externa con la que se abre el cliente (si eligió el mapa de la app, Google Maps)
const navExt = () => { const a = navPref(); return a === 'apple' && !IS_IOS ? 'google' : a === 'app' ? 'google' : a; };
function gmapsUrl(stops) {
  const pts = stops.filter((s) => s.lat != null || s.address);
  if (!pts.length) return '#';
  const dest = pts[pts.length - 1];
  const way = pts.slice(0, -1).slice(0, 9).map(navDest).join('|');
  return `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(navDest(dest))}${way ? '&waypoints=' + encodeURIComponent(way) : ''}`;
}
function getPosition(timeout = 10000) {
  return new Promise((ok) => {
    if (!navigator.geolocation) return ok(null);
    navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), () => ok(null), { enableHighAccuracy: true, timeout, maximumAge: 30000 });
  });
}

// ================= Escáner de códigos =================
// Tres formas de leer: cámara del teléfono (en vivo o con foto), lector USB/Bluetooth (pistola en modo teclado)
// y registro manual. La forma elegida se recuerda en cada dispositivo.
const SCAN_MODES = [['camara', 'Cámara', 'camera'], ['lector', 'Lector', 'scan'], ['manual', 'Escribir', 'edit']];
function scanFormats() {
  const F = window.Html5QrcodeSupportedFormats;
  if (!F) return undefined;
  return ['QR_CODE', 'EAN_13', 'EAN_8', 'UPC_A', 'UPC_E', 'CODE_128', 'CODE_39', 'CODE_93', 'ITF', 'CODABAR', 'DATA_MATRIX', 'PDF_417']
    .map((k) => F[k]).filter((x) => x != null);
}
// Imagen de un archivo, compatible con todos los navegadores (iOS < 15 no tiene createImageBitmap)
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
async function loadImage(file) {
  if (window.createImageBitmap) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch {}
    try { return await createImageBitmap(file); } catch {}
  }
  return loadImageEl(file);
}
function loadImageEl(file) {
  return new Promise((ok, fail) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => { ok(img); setTimeout(() => URL.revokeObjectURL(url), 5000); };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('No se pudo abrir la foto (formato no compatible).')); };
    img.src = url;
  });
}
const imgW = (b) => b.naturalWidth || b.width, imgH = (b) => b.naturalHeight || b.height;
// Lectura robusta desde una foto: imagen completa y, si no aparece, franjas con más contraste
// (y girada 90° para códigos verticales). Así se leen códigos pequeños o de barras finas dentro de fotos grandes.
async function decodeImageFile(file, onStep) {
  const bmp = await loadImage(file);
  let host = document.getElementById('scanDecodeTmp');
  if (!host) { host = document.createElement('div'); host.id = 'scanDecodeTmp'; host.hidden = true; document.body.appendChild(host); }
  const attempt = async (blob) => {
    const h = new Html5Qrcode('scanDecodeTmp', { verbose: false, formatsToSupport: scanFormats(), experimentalFeatures: { useBarCodeDetectorIfSupported: true } });
    try { return await h.scanFile(new File([blob], 'f.png', { type: 'image/png' }), false); } catch { return null; } finally { try { h.clear(); } catch {} }
  };
  const render = async (sx, sy, sw, sh, rotate) => {
    const scale = Math.min(2, Math.max(1, 1400 / Math.max(sw, sh)), 2400 / Math.max(sw, sh));
    const w = Math.round(sw * scale), h = Math.round(sh * scale);
    const c = document.createElement('canvas');
    [c.width, c.height] = rotate ? [h, w] : [w, h];
    const g = c.getContext('2d');
    const native = 'filter' in g;
    if (native) g.filter = 'grayscale(1) contrast(1.6)';
    if (rotate) { g.translate(h, 0); g.rotate(Math.PI / 2); }
    g.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h);
    if (!native || !g.filter || g.filter === 'none') {
      try {
        const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
        for (let i = 0; i < px.length; i += 4) { const y = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]; const v = Math.max(0, Math.min(255, (y - 128) * 1.6 + 128)); px[i] = px[i + 1] = px[i + 2] = v; }
        g.putImageData(d, 0, 0);
      } catch {}
    }
    return new Promise((r) => c.toBlob(r, 'image/png'));
  };
  const W = imgW(bmp), H = imgH(bmp);
  const r0 = await attempt(Math.max(W, H) > 2000 ? await render(0, 0, W, H, false) : file);
  if (r0) return r0;
  const plans = [[0, 0, W, H, false]];
  for (const rot of [false, true]) {
    const long = rot ? W : H; // franjas a lo largo del eje donde se apilan los códigos
    const band = Math.round(long * 0.25), step = Math.round(long * 0.125);
    for (let o = 0; o + band <= long + step - 1; o += step) {
      const off = Math.min(o, long - band);
      plans.push(rot ? [off, 0, band, H, true] : [0, off, W, band, false]);
    }
    if (!rot) plans.push([0, 0, W, H, true]);
  }
  for (let i = 0; i < plans.length; i++) {
    onStep?.(i + 1, plans.length);
    const [x, y, w, h, rot] = plans[i];
    const r = await attempt(await render(x, y, w, h, rot));
    if (r) return r;
  }
  throw new Error('No se encontró un código en la foto');
}
function openScanner({ title = 'Escanear código', continuous = false, onCode, hint = '', onClose }) {
  let scanner = null;
  let last = '';
  let lastAt = 0;
  const touch = matchMedia('(pointer: coarse)').matches;
  const liveOk = window.isSecureContext && !!navigator.mediaDevices?.getUserMedia;
  let mode;
  try { mode = localStorage.getItem('um_scan_mode'); } catch {}
  if (!SCAN_MODES.some(([k]) => k === mode)) mode = touch ? 'camara' : 'lector';
  const m = modal(title, `
    ${hint ? `<p class="muted" style="margin-top:0">${hint}</p>` : ''}
    <div class="pill-tabs scan-modes" role="tablist">${SCAN_MODES.map(([k, l, i]) => `<button type="button" role="tab" data-mode="${k}">${icon(i)} ${l}</button>`).join('')}</div>
    <div class="scan-pane" data-pane="camara">
      <div id="reader"></div>
      <div class="row scan-cam-bar" id="camBar" hidden>
        <select id="camSel" aria-label="Cámara" hidden></select>
        <button type="button" class="btn sm" id="torch" hidden>🔦 Linterna</button>
        <button type="button" class="btn sm" id="camPause">Pausar</button>
      </div>
      <div class="cam-photo" id="camPhoto" hidden>
        <p id="camWhy" class="muted" style="margin:0"></p>
        <label class="btn primary lg block">${icon('camera')} Tomar foto del código<input type="file" accept="image/*" capture="environment" id="snapFile" hidden /></label>
        <small class="muted">Acerca el teléfono para que el código se vea nítido y ocupe buena parte de la foto.</small>
      </div>
      <div id="snapTmp" hidden></div>
      <small class="muted" id="camMsg"></small>
    </div>
    <div class="scan-pane" data-pane="lector">
      <div class="lector-box" id="lectorBox" tabindex="-1">
        <span class="lector-dot"></span>
        <div><b id="lectorTxt">Listo: apunta el lector al código y dispara</b>
        <small class="muted">Lectores USB o Bluetooth en modo teclado (HID). No necesitas tocar nada más.</small></div>
      </div>
      <input id="lectorIn" class="lector-in" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Lectura del escáner" />
    </div>
    <div class="scan-pane" data-pane="manual">
      <form id="manual" class="stack">
        <label class="f">Código de barras, SKU o número de guía<input id="manualCode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ej. 7501000009596 o UM1522" /></label>
        <div class="row between"><label class="row"><input type="checkbox" id="numKb" /> Teclado numérico</label><button class="btn primary">${icon('check')} Registrar</button></div>
      </form>
    </div>
    <div class="scan-last" id="scanLast" hidden></div>
    ${continuous ? '<h3 style="margin-top:14px">Escaneados</h3><div class="scan-log" id="scanLog"><small class="muted log-empty">Aún nada…</small></div>' : ''}
  `, { footer: '<button class="btn" data-close>Cerrar</button>', onClose: () => { stopCam(); onClose?.(); } });
  const $m = (s) => $(s, m.el);
  const log = $m('#scanLog');
  const flash = (ok, text) => {
    const box = $m('#scanLast');
    box.hidden = false;
    box.className = 'scan-last ' + (ok ? 'ok' : 'bad');
    box.textContent = text;
    m.el.querySelector('.modal').classList.remove('flash-ok', 'flash-bad');
    void m.el.offsetWidth;
    m.el.querySelector('.modal').classList.add(ok ? 'flash-ok' : 'flash-bad');
  };
  let busy = false;
  async function handle(code, via) {
    code = String(code).trim();
    if (!code || busy) return;
    const now = Date.now();
    if (code === last && now - lastAt < 2500) return; // evita lecturas duplicadas
    last = code; lastAt = now;
    busy = true;
    try {
      const res = await onCode(code, via);
      beep(true);
      flash(true, `✅ ${code}${res ? ' · ' + res : ''}`);
      if (continuous) {
        log.querySelector('.log-empty')?.remove();
        log.insertAdjacentHTML('afterbegin', `<div>✅ <b>${esc(code)}</b> ${res ? '· ' + esc(res) : ''} <small class="muted">${via}</small></div>`);
      } else { busy = false; m.close(); return; }
    } catch (e) {
      beep(false);
      flash(false, `⛔ ${code} · ${e.message}`);
      if (continuous) log.querySelector('.log-empty')?.remove();
      if (continuous) log.insertAdjacentHTML('afterbegin', `<div style="color:var(--bad)">⛔ <b>${esc(code)}</b> · ${esc(e.message)}</div>`);
      else toast(e.message, 'bad');
    } finally { busy = false; }
  }

  // ---------- Cámara ----------
  const showPhoto = (why) => {
    $m('#reader').style.display = 'none';
    $m('#camBar').hidden = true;
    $m('#camPhoto').hidden = false;
    $m('#camWhy').innerHTML = why;
  };
  async function startCam() {
    $m('#camMsg').textContent = '';
    if (!window.Html5Qrcode) return showPhoto('El lector de cámara no se pudo cargar (¿sin internet?). Usa el modo <b>Escribir</b>.');
    if (!liveOk) {
      return showPhoto(location.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(location.hostname)
        ? 'La cámara en vivo necesita que la app se abra con <b>https</b>. Mientras tanto, toma una foto del código y la app lo lee.'
        : 'Este navegador no permite la cámara en vivo. Toma una foto del código y la app lo lee.');
    }
    $m('#camPhoto').hidden = true;
    $m('#reader').style.display = '';
    try {
      scanner = new Html5Qrcode('reader', { verbose: false, formatsToSupport: scanFormats(), experimentalFeatures: { useBarCodeDetectorIfSupported: true } });
      const camId = (() => { try { return localStorage.getItem('um_cam'); } catch { return null; } })();
      const cfg = (vc) => ({ fps: 12, ...(IS_IOS ? {} : { aspectRatio: 1.333 }), videoConstraints: vc,
        qrbox: (w, h) => ({ width: Math.floor(Math.min(w * 0.9, 420)), height: Math.floor(Math.min(h * 0.55, 220)) }) });
      const hi = { width: { ideal: 1920 }, height: { ideal: 1080 } };
      try {
        await scanner.start(camId ? { deviceId: { exact: camId } } : { facingMode: 'environment' },
          cfg(camId ? { deviceId: { exact: camId }, ...hi } : { facingMode: { ideal: 'environment' }, ...hi }), (txt) => handle(txt, 'cámara'));
      } catch (e1) {
        if (/Permission|NotAllowed/i.test(String(e1?.name || e1))) throw e1;
        // la cámara guardada no existe en este teléfono o no acepta la resolución: cámara trasera con lo que dé
        try { localStorage.removeItem('um_cam'); } catch {}
        try { await scanner.clear(); } catch {}
        scanner = new Html5Qrcode('reader', { verbose: false, formatsToSupport: scanFormats(), experimentalFeatures: { useBarCodeDetectorIfSupported: true } });
        await scanner.start({ facingMode: 'environment' }, cfg(undefined), (txt) => handle(txt, 'cámara'));
      }
      // iOS: el video debe ir "en línea" y sin sonido o se queda en negro / se abre a pantalla completa
      $$('#reader video', m.el).forEach((vd) => { vd.setAttribute('playsinline', ''); vd.setAttribute('webkit-playsinline', ''); vd.muted = true; vd.play?.().catch(() => {}); });
      $m('#camBar').hidden = false;
      $m('#camPause').textContent = 'Pausar';
      // Selector de cámara (si hay más de una) y linterna (si el teléfono la soporta)
      Html5Qrcode.getCameras().then((cams) => {
        const sel = $m('#camSel');
        if (!sel || cams.length < 2) return;
        sel.innerHTML = cams.map((c, i) => `<option value="${esc(c.id)}">${esc(c.label || 'Cámara ' + (i + 1))}</option>`).join('');
        const cur = scanner?.getRunningTrackSettings?.().deviceId;
        if (cur) sel.value = cur;
        sel.hidden = false;
      }).catch(() => {});
      try {
        const torch = scanner.getRunningTrackCameraCapabilities?.().torchFeature?.();
        if (torch?.isSupported()) {
          const b = $m('#torch');
          b.hidden = false;
          b.onclick = async () => { const on = !torch.value(); await torch.apply(on); b.classList.toggle('primary', on); };
        }
      } catch {}
    } catch (e) {
      scanner = null;
      const denied = /Permission|NotAllowed/i.test(String(e?.name || e));
      showPhoto(denied ? 'No diste permiso para usar la cámara. Actívalo en la configuración del navegador o toma una foto del código.' : 'No se pudo abrir la cámara en vivo. Toma una foto del código y la app lo lee.');
    }
  }
  function stopCam() { if (scanner) { const s = scanner; scanner = null; s.stop().then(() => s.clear()).catch(() => {}); } }
  $m('#camPause').onclick = () => {
    if (!scanner) return startCam();
    if (scanner.getState?.() === 3) { scanner.resume(); $m('#camPause').textContent = 'Pausar'; } else { scanner.pause(true); $m('#camPause').textContent = 'Reanudar'; }
  };
  $m('#camSel').onchange = async (e) => { try { localStorage.setItem('um_cam', e.target.value); } catch {} stopCam(); setTimeout(startCam, 300); };
  $m('#snapFile').onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!window.Html5Qrcode) return toast('Lector no disponible', 'bad');
    $m('#camMsg').textContent = 'Leyendo la foto…';
    try {
      const txt = await decodeImageFile(f, (i, n) => { $m('#camMsg').textContent = `Buscando el código en la foto… (${i}/${n})`; });
      $m('#camMsg').textContent = '';
      handle(txt, 'foto');
    } catch {
      $m('#camMsg').textContent = '';
      beep(false);
      flash(false, '⛔ No se encontró un código en la foto. Acércate más, evita reflejos y vuelve a intentar.');
    }
  };

  // ---------- Lector USB / Bluetooth (teclado) ----------
  const lin = $m('#lectorIn');
  let keyTimes = [];
  let burstTimer = null;
  const focusLector = () => { if (mode === 'lector' && document.activeElement !== lin) lin.focus({ preventScroll: true }); };
  lin.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); clearTimeout(burstTimer); const v = lin.value; lin.value = ''; keyTimes = []; handle(v, 'lector'); return; }
    keyTimes.push(performance.now());
  });
  // Lectores configurados sin "Enter" al final: se detecta la ráfaga de teclas y se procesa al terminar
  lin.addEventListener('input', () => {
    clearTimeout(burstTimer);
    burstTimer = setTimeout(() => {
      const v = lin.value.trim();
      const gaps = keyTimes.slice(1).map((t, i) => t - keyTimes[i]);
      const fast = gaps.length >= 3 && gaps.reduce((a, b) => a + b, 0) / gaps.length < 45;
      if (v.length >= 4 && fast) { lin.value = ''; keyTimes = []; handle(v, 'lector'); }
    }, 180);
  });
  lin.addEventListener('focus', () => $m('#lectorBox').classList.add('ready'));
  lin.addEventListener('blur', () => {
    $m('#lectorBox').classList.remove('ready');
    // Si el usuario no se fue a otro campo del formulario, volvemos a escuchar al lector
    setTimeout(() => { const a = document.activeElement; if (m.el.isConnected && (!a || a === document.body || !m.el.contains(a) || a.tagName === 'BUTTON')) focusLector(); }, 250);
  });
  $m('#lectorBox').onclick = focusLector;

  // ---------- Manual ----------
  $m('#manual').onsubmit = (e) => { e.preventDefault(); const i = $m('#manualCode'); handle(i.value, 'manual'); i.value = ''; i.focus(); };
  $m('#numKb').onchange = (e) => { const i = $m('#manualCode'); i.inputMode = e.target.checked ? 'numeric' : 'text'; i.blur(); setTimeout(() => i.focus(), 50); };

  // ---------- Cambio de modo ----------
  const setMode = (k) => {
    mode = k;
    try { localStorage.setItem('um_scan_mode', k); } catch {}
    $$('.scan-modes button', m.el).forEach((b) => b.classList.toggle('on', b.dataset.mode === k));
    $$('[data-pane]', m.el).forEach((p) => (p.hidden = p.dataset.pane !== k));
    if (k === 'camara') { if (!scanner) startCam(); } else stopCam();
    if (k === 'lector') setTimeout(focusLector, 100);
    if (k === 'manual') setTimeout(() => $m('#manualCode').focus(), 100);
  };
  $$('.scan-modes button', m.el).forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
  setMode(mode);
  return m;
}

// Reduce la imagen y le pone el sello de fecha. Falla con mensaje si el teléfono no pudo (memoria), nunca devuelve una foto vacía
function stampImage(img, maxSide, quality) {
  const w = imgW(img), h = imgH(img);
  if (!w || !h) throw new Error('La foto llegó vacía');
  const k = Math.min(1, maxSide / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('El teléfono no tiene memoria libre para la foto');
  ctx.drawImage(img, 0, 0, c.width, c.height);
  // sello de tiempo en la foto
  ctx.font = `${Math.max(14, c.width / 40)}px sans-serif`;
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.fillRect(0, c.height - c.width / 22, c.width, c.width / 22);
  ctx.fillStyle = '#fff';
  ctx.fillText(new Date().toLocaleString('es-MX'), 10, c.height - c.width / 80);
  const d = c.toDataURL('image/jpeg', quality);
  c.width = c.height = 0; // libera la memoria de inmediato
  if (!/^data:image\/jpeg;base64,.{200}/.test(d)) throw new Error('El teléfono no pudo procesar la foto');
  return d;
}
async function compressImage(file, maxSide = 1024, quality = 0.65) {
  if (!file?.size) throw new Error('La cámara no entregó la foto. Tómala otra vez.');
  let last;
  for (const [load, side] of [[loadImage, maxSide], [loadImageEl, maxSide], [loadImageEl, 720]]) {
    let img;
    try { img = await load(file); return stampImage(img, side, quality); }
    catch (e) { last = e; }
    finally { try { img?.close?.(); } catch {} }
  }
  throw last;
}

// ---- Toma de fotos del repartidor: cámara del teléfono y, si falla o cierra la app, cámara dentro de la app ----
const liveCam = () => window.isSecureContext && !!navigator.mediaDevices?.getUserMedia;
const camPref = { get inApp() { try { return liveCam() && localStorage.getItem('um_cam_inapp') === '1'; } catch { return false; } }, set inApp(v) { try { v ? localStorage.setItem('um_cam_inapp', '1') : localStorage.removeItem('um_cam_inapp'); } catch {} } };
const camOpen = { set() { try { localStorage.setItem('um_cam_open', JSON.stringify({ hash: location.hash, at: Date.now() })); } catch {} }, clear() { try { localStorage.removeItem('um_cam_open'); } catch {} } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => camOpen.clear(), 1500); }); // la app sigue viva: no se cerró
let failAt = 0;
function reportFail(where, msg) { // la oficina ve en Actividad a quién y en qué teléfono le falla
  if (Date.now() - failAt < 60000 || !store.token) return; failAt = Date.now();
  POST('/api/my/app-error', { where, msg: String(msg).slice(0, 200) }).catch(() => {});
}
// Al arrancar: si la app se cerró con la cámara abierta, regresa a la misma entrega y propone la cámara de la app
function camRecover() {
  let c = null; try { c = JSON.parse(localStorage.getItem('um_cam_open') || 'null'); } catch {}
  camOpen.clear();
  if (!c || !store.token || Date.now() - c.at > 15 * 60000) return;
  if (liveCam()) camPref.inApp = true;
  if (/^#\/(deliver|fail)\/\d+/.test(c.hash)) history.replaceState(null, '', c.hash);
  setTimeout(() => { toast(`Tu teléfono cerró la app al abrir la cámara. Lo que llevabas quedó guardado${liveCam() ? '; ahora la foto se toma dentro de la app' : ''}.`, 'bad'); reportFail('cámara', 'el teléfono cerró la app con la cámara abierta'); }, 1500);
}
function appCamera(title, { maxSide = 1024, quality = 0.65 } = {}) {
  return new Promise((ok) => {
    let stream = null, out = null, closed = false;
    const m = modal(title, `<div class="webcam" style="margin:0"><video playsinline muted autoplay style="max-height:60vh;object-fit:contain"></video><small class="muted" data-msg>Abriendo cámara…</small><button type="button" class="btn primary lg block" data-shot disabled>${icon('camera')} Tomar foto</button></div>`, { onClose: () => { closed = true; stream?.getTracks().forEach((t) => t.stop()); ok(out); } });
    const vid = $('video', m.el), shot = $('[data-shot]', m.el), msg = $('[data-msg]', m.el);
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
        if (closed) return stream.getTracks().forEach((t) => t.stop());
        vid.srcObject = stream; await vid.play().catch(() => {});
        msg.textContent = ''; shot.disabled = false;
      } catch (e) {
        if (closed) return;
        camPref.inApp = false;
        msg.innerHTML = e.name === 'NotAllowedError' ? '<b>La app no tiene permiso para usar la cámara.</b> Actívalo en los ajustes del navegador (Permisos → Cámara) o cierra esta ventana y usa la cámara del teléfono.' : '<b>No se pudo abrir la cámara.</b> Cierra otras apps que la usen o usa la cámara del teléfono.';
        reportFail('cámara de la app', e.name + ' ' + e.message);
      }
    })();
    shot.onclick = () => {
      try {
        const c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight;
        if (!c.width) return toast('La cámara aún no está lista', 'bad');
        c.getContext('2d').drawImage(vid, 0, 0);
        out = stampImage(c, maxSide, quality); m.close();
      } catch (e) { toast(e.message, 'bad'); reportFail('cámara de la app', e.message); }
    };
  });
}
let photoBusy = 0;
// Conecta un <input type=file> de foto: muestra que está procesando, avisa si falla y permite repetir la toma
function wirePhoto(input, onPhoto, { maxSide = 1024, quality = 0.65, title = 'Tomar foto', before, alt = true } = {}) {
  if (!input) return;
  const label = input.closest('label');
  const inApp = async () => { before?.(); const d = await appCamera(title, { maxSide, quality }); if (d) onPhoto(d); paint(); };
  const other = document.createElement('button');
  other.type = 'button'; other.className = 'btn sm ghost block'; other.style.marginTop = '4px';
  const paint = () => { other.textContent = camPref.inApp ? 'Usar la cámara del teléfono' : '¿Falla la cámara? Tómala dentro de la app'; };
  if (alt && liveCam()) {
    paint(); label.after(other);
    other.onclick = () => { if (camPref.inApp) { camPref.inApp = false; paint(); input.click(); } else { camPref.inApp = true; paint(); inApp(); } };
    label.addEventListener('click', (e) => { if (camPref.inApp && e.target !== input) { e.preventDefault(); inApp(); } });
  }
  input.addEventListener('click', () => { input.value = ''; before?.(); camOpen.set(); });
  input.addEventListener('cancel', () => camOpen.clear());
  input.addEventListener('change', async () => {
    camOpen.clear();
    const f = input.files[0]; if (!f) return;
    const nodes = [...label.childNodes].filter((n) => n !== input && !n.hidden);
    const wait = document.createElement('span'); wait.textContent = '⏳ Procesando foto…';
    nodes.forEach((n) => n.remove()); label.prepend(wait); photoBusy++;
    try { onPhoto(await compressImage(f, maxSide, quality)); }
    catch (e) { toast(`${e.message} Inténtalo de nuevo${alt && liveCam() ? ' o tómala dentro de la app' : ''}.`, 'bad'); reportFail('foto', `${e.message} (${f.type || 'sin tipo'}, ${Math.round(f.size / 1024)} KB)`); }
    finally { photoBusy--; wait.remove(); label.prepend(...nodes); }
  });
}
function signaturePad(canvas) {
  const ctx = canvas.getContext('2d');
  let drawing = false;
  let dirty = false;
  function size() {
    const r = canvas.getBoundingClientRect();
    canvas.width = r.width * devicePixelRatio;
    canvas.height = r.height * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.strokeStyle = '#111';
  }
  size();
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', (e) => { drawing = true; dirty = true; canvas.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); });
  canvas.addEventListener('pointermove', (e) => { if (!drawing) return; ctx.lineTo(...pos(e)); ctx.stroke(); });
  canvas.addEventListener('pointerup', () => (drawing = false));
  canvas.addEventListener('pointercancel', () => (drawing = false));
  return {
    load(d) { const i = new Image(); i.onload = () => { const r = canvas.getBoundingClientRect(); ctx.drawImage(i, 0, 0, r.width, r.height); }; i.src = d; dirty = true; },
    clear() { ctx.clearRect(0, 0, canvas.width, canvas.height); dirty = false; },
    get empty() { return !dirty; },
    data() { return dirty ? canvas.toDataURL('image/png') : null; },
  };
}

// ================= Marca / logotipo =================
// Si existe public/img/logo.png (el logotipo original), se usa; si no, el logotipo tipográfico.
let HAS_LOGO_IMG = false;
async function detectLogo() {
  try {
    const r = await fetch('/img/logo.png', { method: 'HEAD', cache: 'no-store' });
    HAS_LOGO_IMG = r.ok && (r.headers.get('content-type') || '').startsWith('image/');
  } catch { HAS_LOGO_IMG = false; }
}
const logo = (cls = '') => HAS_LOGO_IMG
  ? `<img class="logo-img ${cls}" src="/img/logo.png" alt="Sovime Mensajería" />`
  : `<span class="wordmark ${cls}" role="img" aria-label="Sovime Mensajería"><span class="wm-top"><b>S</b>ovime</span><span class="wm-sub">Mensajería</span></span>`;

const ROLE = { admin: 'Administrador', supervisor: 'Coordinador', despachador: 'Despachador', repartidor: 'Repartidor' };
// el supervisor por ciudad se guarda como despachador con sus ciudades
const roleOf = (u) => (u?.role === 'despachador' && u.cities ? 'supervisor' : u?.role);
const ROLE_DESC = {
  admin: 'Control total: usuarios, configuración, operación y reportes.',
  supervisor: 'Coordina una o varias ciudades: ve y opera solo sus clientes, pedidos, rutas y análisis.',
  despachador: 'Opera el día: pedidos, rutas, inventario, clientes y análisis.',
  repartidor: 'App móvil: su ruta, carga por escaneo y evidencias de entrega.',
};
const roleChip = (r, u) => `<span class="chip role-${r === 'supervisor' ? 'despachador' : r}">${ROLE[r] || esc(r)}${r === 'supervisor' && u?.cities ? ' · ' + esc(u.cities) : ''}</span>`;
const initials = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const AV_COLORS = ['#1d5a96', '#e5612a', '#2a9d8f', '#8e5bd1', '#c0392b', '#3c7a3b', '#b5771b', '#5a6b7d'];
const avatar = (u, size = '') => `<span class="avatar ${size}" style="background:${AV_COLORS[(u.id || 0) % AV_COLORS.length]}" aria-hidden="true">${esc(initials(u.name))}</span>`;
const firstName = (n) => String(n || '').trim().split(/\s+/)[0];
const ago = (s) => {
  if (!s) return 'Nunca';
  const d = (Date.now() - new Date(s.replace(' ', 'T') + 'Z').getTime()) / 60000;
  if (d < 1) return 'Ahora';
  if (d < 60) return `Hace ${Math.round(d)} min`;
  if (d < 1440) return `Hace ${Math.round(d / 60)} h`;
  if (d < 43200) return `Hace ${Math.round(d / 1440)} d`;
  return fmtDT(s);
};

// Tema claro / oscuro / automático
const theme = {
  get() { try { return localStorage.getItem('um_theme') || 'auto'; } catch { return 'auto'; } },
  set(v) { try { localStorage.setItem('um_theme', v); } catch {} this.apply(); },
  apply() { const v = this.get(); if (v === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v; },
};
theme.apply();

// Instalación como app (PWA)
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });

function pwdField(name, label, { auto = 'new-password', min = 8, required = true, meter = false } = {}) {
  return `<label class="f">${label}<span class="pwd"><input name="${name}" type="password" autocomplete="${auto}" ${min ? `minlength="${min}"` : ''} ${required ? 'required' : ''} />
    <button type="button" class="eye" aria-label="Mostrar contraseña" data-eye>${icon('eye')}</button></span>${meter ? '<span class="meter" data-meter><i></i></span><small class="muted" data-meter-txt>Mínimo 8 caracteres, mezcla letras y números.</small>' : ''}</label>`;
}
function wirePwd(root) {
  $$('[data-eye]', root).forEach((b) => (b.onclick = () => {
    const i = b.previousElementSibling;
    i.type = i.type === 'password' ? 'text' : 'password';
    b.innerHTML = icon(i.type === 'password' ? 'eye' : 'eyeOff');
  }));
  $$('[data-meter]', root).forEach((m) => {
    const inp = m.parentElement.querySelector('input');
    const txt = m.parentElement.querySelector('[data-meter-txt]');
    inp.addEventListener('input', () => {
      const v = inp.value;
      let s = 0;
      if (v.length >= 8) s++;
      if (v.length >= 12) s++;
      if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
      if (/\d/.test(v)) s++;
      if (/[^A-Za-z0-9]/.test(v)) s++;
      const lv = !v ? 0 : s <= 1 ? 1 : s <= 3 ? 2 : 3;
      m.dataset.level = lv;
      txt.textContent = ['Mínimo 8 caracteres, mezcla letras y números.', 'Débil', 'Aceptable', 'Fuerte'][lv];
    });
  });
}
function copyText(t) {
  (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast('Copiado', 'ok')).catch(() => {
    const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Copiado', 'ok'); } catch { toast('No se pudo copiar', 'bad'); }
    ta.remove();
  });
}
function showCredentials(name, email, pwd, title = 'Contraseña temporal') {
  const msg = `Hola ${firstName(name)}, ya tienes acceso a ${SETTINGS.company_name || 'Sovime Mensajería'}.\nEntra en ${location.origin}\nUsuario: ${email}\nContraseña temporal: ${pwd}\nAl entrar te pediremos cambiarla.`;
  const m = modal(title, `<div class="stack">
    <p>Comparte estos datos con <b>${esc(name)}</b>. Por seguridad <b>no se volverán a mostrar</b>; al entrar se le pedirá crear su propia contraseña.</p>
    <div class="cred"><div><small class="muted">Usuario</small><b>${esc(email)}</b></div><div><small class="muted">Contraseña temporal</small><b class="mono">${esc(pwd)}</b></div></div>
  </div>`, { footer: `<button class="btn" id="cpP">${icon('copy')} Copiar contraseña</button><button class="btn primary" id="cpM">${icon('copy')} Copiar mensaje de bienvenida</button>` });
  $('#cpP', m.el).onclick = () => copyText(pwd);
  $('#cpM', m.el).onclick = () => copyText(msg);
}

// ================= Login =================
function afterLogin(r) {
  store.token = r.token;
  store.user = r.user;
  location.hash = driverMode() ? '#/my' : '#/dashboard';
  render();
}
function viewLogin() {
  $('#app').innerHTML = `
  <div class="login">
    <section class="login-hero">
      <div class="hero-logo">${logo('lg')}</div>
      <h2>Entregas a tiempo, sin papeles.</h2>
      <ul class="hero-list">
        <li>${icon('route')}<span><b>Rutas optimizadas</b> por zona, horario y prioridad</span></li>
        <li>${icon('scan')}<span><b>Escaneo</b> de inventario y paquetes con la cámara</span></li>
        <li>${icon('camera')}<span><b>Evidencia</b> con foto, firma y GPS</span></li>
        <li>${icon('chart')}<span><b>Reportes</b> de eficiencia por repartidor</span></li>
      </ul>
    </section>
    <section class="login-side">
      <form class="login-card stack" id="loginForm" novalidate>
        <div class="login-logo">${logo()}</div>
        <div><h1>Bienvenido</h1><p class="muted" style="margin:4px 0 0">Entra con tu correo y contraseña.</p></div>
        <label class="f">Correo<input name="email" type="email" inputmode="email" autocomplete="username" placeholder="tucorreo@empresa.com" required /></label>
        ${pwdField('password', 'Contraseña', { auto: 'current-password', min: 0 })}
        <div class="login-err" id="loginErr" hidden></div>
        <button class="btn primary lg block" id="loginBtn">Entrar</button>
        <p class="muted center" style="font-size:.8rem;margin:0">¿Olvidaste tu contraseña? Pide al administrador que la restablezca.</p>
      </form>
    </section>
  </div>`;
  const f = $('#loginForm');
  wirePwd(f);
  const go = async (email, password) => {
    const err = $('#loginErr');
    err.hidden = true;
    if (!email || !password) { err.textContent = 'Escribe tu correo y contraseña.'; err.hidden = false; return; }
    const b = $('#loginBtn');
    b.disabled = true; b.textContent = 'Entrando…';
    try { afterLogin(await POST('/api/auth/login', { email, password })); }
    catch (e) { err.textContent = e.message; err.hidden = false; b.disabled = false; b.textContent = 'Entrar'; }
  };
  f.onsubmit = (e) => { e.preventDefault(); go(f.email.value.trim(), f.password.value); };
}

// Cambio obligatorio de contraseña (primer acceso o contraseña restablecida)
function viewForcePassword() {
  const u = store.user;
  $('#app').innerHTML = `<div class="login single"><section class="login-side">
    <form class="login-card stack" id="fpForm">
      <div class="login-logo">${logo()}</div>
      <div><h1>Hola, ${esc(firstName(u.name))} 👋</h1><p class="muted" style="margin:4px 0 0">Antes de continuar crea tu propia contraseña.</p></div>
      ${pwdField('current', 'Contraseña temporal', { auto: 'current-password', min: 0 })}
      ${pwdField('password', 'Nueva contraseña', { meter: true })}
      ${pwdField('confirm', 'Repite la nueva contraseña')}
      <button class="btn primary lg block">Guardar y continuar</button>
      <button type="button" class="btn ghost block" id="fpOut">Salir</button>
    </form></section></div>`;
  const f = $('#fpForm');
  wirePwd(f);
  $('#fpOut').onclick = logout;
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    if (f.password.value !== f.confirm.value) return toast('Las contraseñas no coinciden', 'bad');
    try {
      const r = await POST('/api/me/password', { current: f.current.value, password: f.password.value });
      toast('Contraseña actualizada', 'ok');
      afterLogin(r);
    } catch (err) { toast(err.message, 'bad'); }
  };
}

// ================= Shell =================
const NAV_GROUPS = [
  ['Operación', [['dashboard', 'Tablero', 'dash'], ['orders', 'Pedidos', 'box'], ['routes', 'Rutas', 'route'], ['live', 'Mapa en vivo', 'live'], ['coach', 'Productividad', 'chart'], ['meetings', 'Reuniones', 'phone'], ['receipts', 'Recepciones', 'sign'], ['followup', 'Seguimiento', 'phone'], ['inbox', 'Inbox', 'chat'], ['messages', 'Mensajes', 'chat']]],
  ['Catálogos', [['offices', 'Oficinas', 'building'], ['inventory', 'Inventario', 'inv'], ['serials', 'Números de serie', 'tag'], ['accounts', 'Mayoristas', 'building'], ['customers', 'Clientes', 'person']]],
  ['Calidad', [['compliance', 'Cumplimiento', 'shield']]],
  ['Reportes', [['analytics', 'Análisis', 'chart']]],
  ['Administración', [['guide', 'Guía', 'info'], ['users', 'Usuarios', 'users'], ['hr', 'Capital Humano', 'person'], ['settle', 'Liquidación semanal', 'sheet'], ['activity', 'Actividad', 'activity'], ['settings', 'Configuración', 'cog']], 'admin'],
];
const DRIVER_NAV = [['my', 'Mi ruta', 'route'], ['liq', 'Liquidación', 'chart'], ['load', 'Cargar', 'truck'], ['stock', 'Inventario', 'inv'], ['scan', 'Buscar', 'search'], ['new-customer', 'Cliente', 'search'], ['receipts', 'Recepciones', 'sign'], ['history', 'Historial', 'history'], ['support', 'Soporte', 'chat']];
const DRIVER_MAIN = ['my', 'load', 'scan', 'history'];
const MOBILE_STAFF = [['dashboard', 'Tablero', 'dash'], ['orders', 'Pedidos', 'box'], ['routes', 'Rutas', 'route'], ['receipts', 'Recepciones', 'sign'], ['inventory', 'Inventario', 'inv']];
const navGroups = (u) => NAV_GROUPS.filter((g) => !g[2] || g[2] === u.role);

function shell(active, content) {
  const u = store.user;
  const driver = driverMode();
  const groups = driver ? [['Mi trabajo', DRIVER_NAV]] : navGroups(u);
  const all = groups.flatMap((g) => g[1]);
  const title = (all.find(([k]) => k === active) || [, active === 'profile' ? 'Mi perfil' : ''])[1];
  const mobile = driver ? DRIVER_NAV.filter(([k]) => DRIVER_MAIN.includes(k)) : MOBILE_STAFF;
  const moreActive = !mobile.some(([k]) => k === active);
  $('#app').innerHTML = `${SETTINGS.practice_mode === '1' ? '<div class="practice-bar">🧪 COPIA DE PRÁCTICA · los datos son de ejemplo y no se envían mensajes ni filas a Google Sheets</div>' : ''}
  <div class="shell">
    <aside class="side">
      <a class="side-logo" href="#/${driver ? 'my' : 'dashboard'}">${logo()}</a>
      ${canDeliver() ? `<button class="btn block ${driver ? '' : 'primary'}" id="modeSw2" style="margin:0 10px 10px;width:calc(100% - 20px)">${driver ? '⇄ Volver a modo supervisor' : `${icon('truck')} Modo repartidor`}</button>` : ''}
      ${driver ? '' : `<form class="qs" id="qsF" role="search"><input id="qsIn" type="search" placeholder="Buscar S/N, guía, cliente o tel." autocomplete="off" aria-label="Búsqueda rápida" /></form>`}
      <nav class="nav">${groups.map(([g, items]) => `<div class="nav-group">${esc(g)}</div>${items.map(([k, l, i]) => `<a href="#/${k}" class="${k === active ? 'active' : ''}">${icon(i)}${l}</a>`).join('')}`).join('')}</nav>
      <a class="who ${active === 'profile' ? 'active' : ''}" href="#/profile" title="Mi perfil">${avatar(u)}<span class="grow"><b>${esc(u.name)}</b><small>${ROLE[u.role]}</small></span>${icon('chev')}</a>
    </aside>
    <div class="main-wrap">
      <header class="appbar">
        <a class="appbar-logo" href="#/${driver ? 'my' : 'dashboard'}">${logo('sm')}</a>
        <span class="appbar-title">${driver ? '<i class="gps-dot" title="Estado del GPS"></i>' : ''}${esc(title)}</span>
        ${canDeliver() ? `<button class="btn sm" id="modeSw" title="Cambiar de modo">${driver ? '⇄ Supervisor' : '⇄ Repartir'}</button>` : ''}
        ${driver ? '' : `<button class="btn sm ghost" id="qsBtn" aria-label="Búsqueda rápida">${icon('search')}</button>`}
        <a class="appbar-av" href="#/profile" aria-label="Mi perfil">${avatar(u)}</a>
      </header>
      <main class="main" id="view">${content || ''}</main>
    </div>
  </div>
  <nav class="bottomnav">${mobile.map(([k, l, i]) => `<a href="#/${k}" class="${k === active ? 'active' : ''}">${icon(i)}<span>${l}</span></a>`).join('')}
    <button class="${moreActive ? 'active' : ''}" id="moreBtn">${icon('more')}<span>Más</span></button></nav>`;
  $('#moreBtn')?.addEventListener('click', () => moreSheet(groups, active));
  $('#qsF')?.addEventListener('submit', (e) => { e.preventDefault(); const q = $('#qsIn').value.trim(); if (q) quickFind(q); });
  $('#qsBtn')?.addEventListener('click', () => {
    const m = modal('Búsqueda rápida', `<form id="qsM" class="row"><input id="qsMIn" class="grow" type="search" placeholder="S/N, guía, cliente o teléfono" autocomplete="off" /><button class="btn primary">${icon('search')}</button></form>`);
    setTimeout(() => $('#qsMIn', m.el)?.focus(), 80);
    $('#qsM', m.el).onsubmit = (e) => { e.preventDefault(); const q = $('#qsMIn', m.el).value.trim(); if (q) { m.close(); quickFind(q); } };
  });
  $('#modeSw')?.addEventListener('click', () => setMode(!driver));
  $('#modeSw2')?.addEventListener('click', () => setMode(!driver));
  return $('#view');
}
function moreSheet(groups, active) {
  const u = store.user;
  const m = modal('Menú', `<a class="sheet-user" href="#/profile" data-close>${avatar(u, 'lg')}<span><b>${esc(u.name)}</b><br>${roleChip(roleOf(u), u)}</span></a>
    ${groups.map(([g, items]) => `<div class="nav-group">${esc(g)}</div><div class="sheet-grid">${items.map(([k, l, i]) => `<a href="#/${k}" data-close class="${k === active ? 'active' : ''}">${icon(i)}<span>${l}</span></a>`).join('')}</div>`).join('')}
    <button class="btn block bad" style="margin-top:16px" id="sheetOut">${icon('logout')} Cerrar sesión</button>`, { sheet: true });
  $('#sheetOut', m.el).onclick = () => { m.close(); logout(); };
}
function logout() { try { CALLS.ctl?.abort(); if (CALLS.cur) callHangup(); if (CALLS.meet) { POST(`/api/meetings/${CALLS.meet.id}/leave`, {}).catch(() => {}); meetClean(); } } catch {} store.token = null; store.user = null; stopTracking(); location.hash = ''; render(); }
const topbar = (title, actions = '', sub = '') => `<div class="topbar"><div><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="actions">${actions}</div></div>`;
const skeleton = () => `<div class="skel-wrap"><div class="skel h"></div><div class="grid g4">${'<div class="skel k"></div>'.repeat(4)}</div><div class="skel b"></div></div>`;

// ================= STAFF: Tablero =================
async function viewDashboard(v) {
  const prm = new URLSearchParams(location.hash.split('?')[1] || '');
  // Periodo: hoy, ayer, últimos 7 / 30 días, este mes o un rango
  const iso = (x) => x.toLocaleDateString('en-CA');
  const per = prm.get('per') || 'hoy';
  const now0 = new Date(); const back = (n) => { const x = new Date(now0); x.setDate(x.getDate() - n); return iso(x); };
  let d = today(), dTo = today();
  if (per === 'ayer') d = dTo = back(1);
  else if (per === '7') d = back(6);
  else if (per === '30') d = back(29);
  else if (per === 'mes') d = iso(new Date(now0.getFullYear(), now0.getMonth(), 1));
  else if (per === 'rango') { d = prm.get('from') || today(); dTo = prm.get('to') || d; if (dTo < d) [d, dTo] = [dTo, d]; }
  const one = d === dTo;
  const fmtD = (x) => new Date(x + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  const perTxt = per === 'hoy' ? 'hoy' : per === 'ayer' ? 'ayer' : one ? `del ${fmtD(d)}` : `del ${fmtD(d)} al ${fmtD(dTo)}`;
  const admin = store.user.role === 'admin';
  const fOff = admin ? prm.get('office_id') || '' : '';
  const fCity = prm.get('city') || '';
  const fDrv = prm.get('driver_id') || '';
  const F = `&office_id=${fOff}&city=${encodeURIComponent(fCity)}&driver_id=${fDrv}`;
  const drvList = await GET('/api/users?role=repartidor').then((r) => (Array.isArray(r) ? r : r.rows || []).filter((u) => u.active)).catch(() => []);
  const exP = GET(`/api/dashboard/exec?from=${d}&to=${dTo}${F}`).catch(() => null);
  const [orders, routes, drivers, an, bd, offs] = await Promise.all([
    GET(`/api/orders?date=${d}&date_to=${dTo}&limit=200000${F}`), GET(`/api/routes?date=${d}&date_to=${dTo}&office_id=${fOff}&driver_id=${fDrv}`), GET(`/api/tracking/drivers?office_id=${fOff}&driver_id=${fDrv}`), GET(`/api/analytics?from=${d}&to=${dTo}${F}`),
    GET(`/api/dashboard/breakdown?${F.slice(1)}&from=${d}&to=${dTo}`).catch(() => null), admin ? GET('/api/offices').catch(() => []) : Promise.resolve([]),
  ]);
  const pct = (a, b) => (b ? fmtN((a / b) * 100, 0) + '%' : '—');
  const bdRow = (x, attr) => {
    const tot = (x.pendientes || 0) + (x.en_ruta || 0) + (x.entregados || 0) + (x.fallidos || 0);
    return `<tr class="click" ${attr}><td><b>${esc(x.name || x.city)}</b>${x.cities ? `<br><small class="muted">${esc(x.cities)}</small>` : ''}</td><td class="r num">${fmtN(x.clientes)}</td><td class="r num">${fmtN(x.pendientes)}</td><td class="r num">${fmtN(x.en_ruta)}</td>
      <td class="r num" style="color:var(--ok)"><b>${fmtN(x.entregados)}</b>${x.entregados_hoy ? `<br><small>+${x.entregados_hoy} ${esc(perTxt)}</small>` : ''}</td><td class="r num" style="color:var(--bad)">${fmtN(x.fallidos)}${x.fallidos_hoy ? `<br><small>+${x.fallidos_hoy} ${esc(perTxt)}</small>` : ''}</td>${invCell(x)}
      <td style="min-width:110px"><div class="progress"><i style="width:${tot ? (x.entregados / tot) * 100 : 0}%;background:var(--ok)"></i></div><small class="muted">${pct(x.entregados, tot)} entregado</small></td></tr>`;
  };
  const bdHead = (first, inv) => `<thead><tr><th>${first}</th><th class="r">Clientes</th><th class="r">Pendientes</th><th class="r">En ruta</th><th class="r">Entregados</th><th class="r">Fallidos</th>${inv ? '<th class="r" title="Equipos con S/N libres: almacén + repartidores + abierto">Inventario disponible</th>' : ''}<th>Avance</th></tr></thead>`;
  const invCell = (x) => {
    if (x.inv_total == null) return '';
    const need = (x.pendientes || 0) + (x.en_ruta || 0);
    const short = need - x.inv_total;
    return `<td class="r num" title="Almacén ${x.inv_almacen} · repartidores ${x.inv_repartidores} · abierto ${x.inv_abierto}"><b>${fmtN(x.inv_total)}</b><br><small class="muted">${fmtN(x.inv_almacen)} alm · ${fmtN(x.inv_repartidores)} rep${x.inv_abierto ? ` · ${fmtN(x.inv_abierto)} abierto` : ''}</small>${short > 0 ? `<br><small style="color:var(--bad)">faltan ${fmtN(short)}</small>` : need ? '<br><small style="color:var(--ok)">alcanza ✓</small>' : ''}</td>`;
  };
  const c = (s) => orders.rows.filter((o) => s.includes(o.status)).length;
  const T = an.totals || {};
  const nDel = T.delivered || 0, nFail = T.failed || 0;
  const done = nDel + nFail;
  const hr = new Date().getHours();
  v.innerHTML = topbar(`${hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches'}, ${esc(firstName(store.user.name))}`,
    `<a class="btn" href="#/routes">${icon('route')} Planificar rutas</a><button class="btn primary" id="newOrder">${icon('plus')} Nuevo pedido</button>`,
    per === 'hoy' ? `Resumen del ${new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}` : `Resumen ${perTxt}`) + `
  <form class="row card" id="dashF" style="gap:8px;flex-wrap:wrap;padding:10px 14px;margin-bottom:12px">
    <label class="row" style="gap:6px">${icon('history')}<select name="per">${[['hoy', 'Hoy'], ['ayer', 'Ayer'], ['7', 'Últimos 7 días'], ['30', 'Últimos 30 días'], ['mes', 'Este mes'], ['rango', 'Elegir fechas…']].map(([k, l]) => `<option value="${k}" ${k === per ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    ${per === 'rango' ? `<input type="date" name="from" value="${d}" /><small>a</small><input type="date" name="to" value="${dTo}" />` : ''}
    ${admin && offs.length > 1 ? `<label class="row" style="gap:6px">${icon('building')}<select name="office_id"><option value="">Todas las oficinas</option>${offs.map((o) => `<option value="${o.id}" ${String(o.id) === fOff ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select></label>` : ''}
    <label class="row" style="gap:6px">${icon('truck')}<select name="driver_id"><option value="">Todos los repartidores</option>${drvList.map((u) => `<option value="${u.id}" ${String(u.id) === fDrv ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select></label>
    <label class="row" style="gap:6px">${icon('live')}<select name="city"><option value="">Todas las ciudades</option>${(bd?.city_list || []).map((c) => `<option ${c.toLowerCase() === fCity.toLowerCase() ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
    ${fOff || fCity || fDrv ? `<a class="btn sm ghost" href="#/dashboard?per=${per}${per === 'rango' ? `&from=${d}&to=${dTo}` : ''}">Quitar filtros</a>` : ''}
    <small class="muted grow" style="text-align:right">${fOff || fCity || fDrv ? `Viendo: ${esc([offs.find((o) => String(o.id) === fOff)?.name, fCity, drvList.find((u) => String(u.id) === fDrv)?.name].filter(Boolean).join(' · '))}` : 'Viendo todo'}</small>
  </form>
  <div class="grid g4">
    <div class="card kpi"><div class="label">Pedidos ${esc(perTxt)}</div><div class="value">${T.total || 0}</div><div class="sub">${c(['pendiente'])} sin ruta · programados o atendidos ${esc(perTxt)}</div></div>
    <div class="card kpi"><div class="label">En ruta</div><div class="value">${c(['asignado', 'cargado'])}</div><div class="sub">${c(['cargado'])} ya en vehículo</div></div>
    <div class="card kpi"><div class="label">Entregados ${esc(perTxt)}</div><div class="value" style="color:var(--ok)">${nDel}</div><div class="sub">${done ? fmtN((nDel / done) * 100, 1) + '% de éxito' : '—'}</div></div>
    <div class="card kpi"><div class="label">Fallidos ${esc(perTxt)}</div><div class="value" style="color:var(--bad)">${nFail}</div><div class="sub">${routes.length} rutas · ${fmtN(routes.reduce((a, r) => a + (r.distance_km || 0), 0), 1)} km plan</div></div>
  </div>
  <div class="grid g-main" style="margin-top:14px">
    <div class="card"><div class="row between"><h2>${fOff || fCity ? `Clientes con pedido · ${esc([offs.find((o) => String(o.id) === fOff)?.name, fCity].filter(Boolean).join(' · '))}` : per === 'hoy' ? 'Rutas del día' : `Rutas ${esc(perTxt)}`}</h2><small class="muted" id="dmapInfo">🚚 posición de repartidores</small></div><div id="dmap" class="map${fOff || fCity ? ' tall' : ''}"></div>
      ${fOff || fCity ? `<div class="legend" style="margin-top:8px">${['pendiente', 'asignado', 'cargado', 'fallido'].map((k) => `<span><i style="background:${PIN_COLORS[k]}"></i>${STATUS[k]}</span>`).join('')}<span>🚚 Repartidor</span></div>` : ''}</div>
    <div class="stack">
      <div class="card"><h2>Avance por repartidor</h2>${drivers.length ? drivers.map((x) => {
        const t = x.pending + x.delivered;
        return `<div style="margin-bottom:12px"><div class="row between"><b>${esc(x.name)}</b><small class="num">${x.delivered}/${t}</small></div>
          <div class="progress"><i style="width:${t ? (x.delivered / t) * 100 : 0}%;background:var(--ok)"></i></div>
          <small class="muted">${x.last_seen ? 'Visto ' + fmtDT(x.last_seen) : 'Sin GPS'}</small></div>`;
      }).join('') : '<p class="muted">Sin repartidores</p>'}</div>
      <div class="card"><h2>Stock bajo</h2>${an.lowStock.length ? `<table><tbody>${an.lowStock.map((p) => `<tr><td>${esc(p.name)}<br><small class="muted">${esc(p.sku)}</small></td><td class="r num" style="color:var(--bad);font-weight:700">${p.stock}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Todo en orden ✅</p>'}</div>
    </div>
  </div>`;
  const ex = await exP;
  if (ex) $('#dashF').insertAdjacentHTML('afterend', execBoard(ex, bd, perTxt) + '<h2 class="ops-title">Operación</h2>');
  wireExecBoard(v);
  if (bd) v.querySelector('.grid.g4').insertAdjacentHTML('afterend', `<div class="grid g2" style="margin-top:14px">
    ${bd.offices.length ? `<div class="card"><div class="row between"><h2>${icon('building')} Por oficina</h2><small class="muted">acumulado · toca para filtrar</small></div><div class="table-wrap"><table>${bdHead('Oficina', true)}<tbody>${bd.offices.map((x) => bdRow(x, `data-off="${x.id}"`)).join('')}</tbody></table></div></div>` : ''}
    <div class="card"><div class="row between"><h2>${icon('live')} Por ciudad</h2><small class="muted">acumulado · toca para filtrar</small></div><div class="table-wrap"><table>${bdHead('Ciudad')}<tbody>${bd.cities.map((x) => bdRow(x, `data-city="${esc(x.city)}"`)).join('') || '<tr><td colspan="7" class="muted">Sin datos</td></tr>'}</tbody></table></div></div></div>`);
  const perQ = () => { const f = new FormData($('#dashF')); const pp = f.get('per') || per; return `&per=${pp}${pp === 'rango' ? `&from=${f.get('from') || d}&to=${f.get('to') || dTo}` : ''}`; };
  const go = (o, c) => { location.hash = `#/dashboard?office_id=${o ?? fOff}&city=${encodeURIComponent(c ?? fCity)}&driver_id=${new FormData($('#dashF')).get('driver_id') || ''}${perQ()}`; };
  $('#dashF').onchange = (e) => { const f = new FormData($('#dashF')); go(f.get('office_id') ?? '', e.target.name === 'office_id' ? '' : f.get('city') || ''); };
  $$('[data-off]', v).forEach((tr) => (tr.onclick = () => admin && go(tr.dataset.off, '')));
  $$('[data-city]', v).forEach((tr) => (tr.onclick = () => tr.dataset.city !== 'Sin ciudad' && go(null, tr.dataset.city)));
  $('#newOrder').onclick = () => orderForm(() => render());
  const map = makeMap($('#dmap'));
  const all = [depotLatLng()];
  for (const [i, r] of (fOff || fCity ? [] : routes).entries()) {
    const det = await GET('/api/routes/' + r.id);
    all.push(...drawRoute(map, det.stops, ROUTE_COLORS[i % ROUTE_COLORS.length], { fit: false, depot: i === 0, onEdit: () => render() }));
  }
  if (!routes.length) L.marker(depotLatLng(), { icon: depotIcon() }).addTo(map);
  for (const x of drivers) if (x.last_lat) { L.marker([x.last_lat, x.last_lng], { icon: truckIcon() }).addTo(map).bindPopup(`<b>${esc(x.name)}</b><br>${fmtDT(x.last_seen)}`); all.push([x.last_lat, x.last_lng]); }
  // Con filtro de oficina o ciudad: clientes con pedido abierto de esa selección
  if (fOff || fCity) {
    const op = await GET(`/api/orders?limit=200000&date=&status=pendiente,asignado,cargado,fallido${F}`);
    const seen = new Map();
    for (const o of op.rows) if (o.lat != null) { const k = o.customer_id; if (!seen.has(k)) seen.set(k, []); seen.get(k).push(o); }
    const pts = [];
    for (const list of seen.values()) {
      const o = list[0];
      const st = list.some((x) => x.status === 'cargado') ? 'cargado' : list.some((x) => x.status === 'asignado') ? 'asignado' : list.some((x) => x.status === 'fallido') ? 'fallido' : 'pendiente';
      editableCustomerPin(map, L.circleMarker([o.lat, o.lng], { radius: 7, color: '#fff', weight: 1.5, fillColor: PIN_COLORS[st], fillOpacity: 0.9 }).addTo(map),
        { id: o.customer_id, name: o.customer_name, address: `${o.address || ''}${o.customer_city ? ', ' + o.customer_city : ''}`, extra: `<br>${list.map((x) => `${esc(x.tracking_code)} · ${STATUS[x.status]}${x.driver_name ? ' · ' + esc(x.driver_name) : ''}`).join('<br>')}` });
      pts.push([o.lat, o.lng]);
    }
    const sinUbic = new Set(op.rows.filter((o) => o.lat == null).map((o) => o.customer_id)).size;
    $('#dmapInfo').textContent = `${seen.size} clientes en el mapa${sinUbic ? ` · ${sinUbic} sin ubicar` : ''}${op.total > op.rows.length ? ` · mostrando ${op.rows.length} de ${op.total} pedidos` : ''}`;
    if (pts.length) map.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
    return;
  }
  if (all.length > 1) map.fitBounds(all, { padding: [30, 30] });
}

// ---------- Tablero de Dirección ----------
// Indicadores clave contra el periodo anterior, tendencia diaria, ranking de repartidores, oficinas y alertas
function execBoard(ex, bd, perTxt) {
  const n = (x) => Number(x) || 0;
  const goal = Number(SETTINGS.success_goal) || 95;
  const rate = (a, b) => (n(b) ? (n(a) / n(b)) * 100 : null);
  const c = ex.cur, p = ex.prevp;
  const sr = rate(c.delivered, n(c.delivered) + n(c.failed)), srP = rate(p.delivered, n(p.delivered) + n(p.failed));
  const ft = rate(c.first_try, c.delivered), ftP = rate(p.first_try, p.delivered);
  const dDays = ex.drivers.reduce((a, x) => a + n(x.days), 0);
  const prod = dDays ? n(c.delivered) / dDays : null;
  const port = ex.portfolio, totP = n(port.delivered) + n(port.open);
  const adv = rate(port.delivered, totP);
  const fmtDay = (x) => new Date(x + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  // variación contra el periodo anterior (en % para cantidades, en puntos para tasas)
  const delta = (cur, prev, { pts = false, inverse = false } = {}) => {
    if (cur == null || prev == null || (!pts && !n(prev))) return '<span class="xk-delta muted">sin periodo previo</span>';
    const v = pts ? cur - prev : ((cur - prev) / prev) * 100;
    if (Math.abs(v) < 0.05) return '<span class="xk-delta muted">= igual</span>';
    const good = inverse ? v < 0 : v > 0;
    return `<span class="xk-delta ${good ? 'up' : 'down'}" title="Contra ${fmtDay(ex.prev.from)} – ${fmtDay(ex.prev.to)}">${v > 0 ? '▲' : '▼'} ${fmtN(Math.abs(v), 1)}${pts ? ' pts' : '%'}</span>`;
  };
  const tile = (label, value, sub, extra = '', cls = '') => `<div class="xk ${cls}"><div class="xk-label">${label}</div><div class="xk-value">${value}</div>${extra}<div class="xk-sub">${sub}</div></div>`;
  const meter = (v, goalV) => `<div class="xk-meter"><i style="width:${Math.max(0, Math.min(100, v || 0))}%"></i>${goalV ? `<b style="left:${goalV}%" title="Meta ${goalV}%"></b>` : ''}</div>`;
  const kpis = [
    tile('Entregas', fmtN(n(c.delivered)), `${delta(n(c.delivered), n(p.delivered))} · ${fmtN(n(c.delivered) / Math.max(1, ex.days), 1)} por día`),
    tile('No entregados', fmtN(n(c.visits_failed)), `${delta(n(c.visits_failed), n(p.visits_failed), { inverse: true })} · visitas sin entrega`, '', n(c.visits_failed) ? 'warn' : ''),
    tile('Visitas totales', fmtN(n(c.visits)), `${delta(n(c.visits), n(p.visits))} · entregadas y no entregadas`),
    tile('Tasa de éxito', sr == null ? '—' : fmtN(sr, 1) + '%', `${delta(sr, srP, { pts: true })} · meta ${goal}%`, meter(sr, goal), sr != null && sr < goal ? 'warn' : ''),
    tile('Primer intento', ft == null ? '—' : fmtN(ft, 1) + '%', `${delta(ft, ftP, { pts: true })} · sin reintentos`, meter(ft)),
    tile('Productividad', prod == null ? '—' : fmtN(prod, 1), `entregas por repartidor por día · ${n(c.drivers)} repartidor(es)`),
    tile('Avance de la cartera', adv == null ? '—' : fmtN(adv, 1) + '%', `${fmtN(n(port.delivered))} de ${fmtN(totP)} · ${fmtN(n(port.open))} abiertos`, meter(adv)),
    tile('Pendientes vencidos', fmtN(n(port.overdue)), n(port.overdue) ? 'con fecha anterior a hoy · reprogramar' : 'al día', '', n(port.overdue) ? 'bad' : 'good'),
  ].join('');
  // tendencia diaria: barras apiladas entregados + no entregados (estado), con tooltip
  const max = Math.max(1, ...ex.series.map((x) => x.delivered + x.failed));
  const step = Math.max(1, Math.ceil(ex.series.length / 8));
  const nice = (() => { const r = Math.pow(10, Math.floor(Math.log10(max))); return Math.ceil(max / r) * r; })();
  const trend = `<div class="xt-wrap"><div class="xt-grid">${[1, 0.5, 0].map((f) => `<div style="bottom:${f * 100}%"><span>${fmtN(nice * f)}</span></div>`).join('')}</div>
    <div class="xt-bars">${ex.series.map((x, i) => {
      const t = x.delivered + x.failed;
      return `<div class="xt-col" data-tip="${esc(new Date(x.d + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }))}|${x.delivered}|${x.failed}|${t ? fmtN((x.delivered / t) * 100, 1) + '%' : '—'}">
        <div class="xt-stack" style="height:${(t / nice) * 100}%">${x.failed ? `<i class="f" style="flex:${x.failed}"></i>` : ''}${x.delivered ? `<i class="d" style="flex:${x.delivered}"></i>` : ''}</div>
        <small>${(i % step === 0 && ex.series.length - 1 - i >= Math.ceil(step / 2)) || i === ex.series.length - 1 ? esc(fmtDay(x.d)) : ''}</small></div>`;
    }).join('')}</div><div class="xt-tip" hidden></div></div>
    <div class="legend" style="margin-top:6px"><span><i style="background:var(--ok)"></i>Entregados</span><span><i style="background:var(--bad)"></i>No entregados</span></div>`;
  // alertas
  const al = ex.alerts;
  const alert = (k, nn, txt, href) => `<a class="xa ${nn ? k : 'ok'}" href="${href}"><b>${fmtN(nn)}</b><span>${txt}</span>${nn ? icon('chev') : '✓'}</a>`;
  const alerts = [
    alert('bad', al.overdue, 'pedidos vencidos sin entregar', '#/orders?date=&status=pendiente'),
    alert('warn', al.no_route_today, 'pedidos de hoy sin ruta asignada', '#/routes'),
    alert('warn', al.geo_check, 'clientes con ubicación por revisar', '#/customers'),
    alert('warn', al.sms_failed, 'SMS no enviados (24 h)', '#/messages?status=error'),
  ].join('');
  // ranking
  const maxD = Math.max(1, ...ex.drivers.map((x) => n(x.delivered)));
  const rank = ex.drivers.length ? `<div class="table-wrap"><table class="xr"><thead><tr><th>#</th><th>Repartidor</th><th>Entregas</th><th class="r">Éxito</th><th class="r">1er intento</th><th class="r">Por día</th></tr></thead><tbody>${ex.drivers.slice(0, 12).map((x, i) => {
    const r = rate(x.delivered, n(x.delivered) + n(x.failed)), f1 = rate(x.first_try, x.delivered);
    return `<tr><td class="num">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td><b>${esc(x.name)}</b></td>
      <td style="min-width:140px"><div class="xr-bar"><i style="width:${(n(x.delivered) / maxD) * 100}%"></i><span>${fmtN(n(x.delivered))}</span></div></td>
      <td class="r num ${r != null && r < goal ? 'xr-low' : ''}">${r == null ? '—' : fmtN(r, 1) + '%'}</td><td class="r num">${f1 == null ? '—' : fmtN(f1, 0) + '%'}</td><td class="r num">${x.days ? fmtN(n(x.delivered) / x.days, 1) : '—'}</td></tr>`;
  }).join('')}</tbody></table></div>` : '<p class="muted">Sin entregas en el periodo</p>';
  // oficinas
  const invOf = (id) => bd?.offices?.find((o) => String(o.id) === String(id));
  const offRows = ex.offices.map((o) => {
    const tot = n(o.delivered_all) + n(o.open), a = rate(o.delivered_all, tot), r = rate(o.delivered, n(o.delivered) + n(o.failed));
    const inv = invOf(o.id)?.inv_total;
    const cover = inv == null ? '' : inv >= n(o.open) ? `<span class="chip ok" title="Inventario disponible ${inv} para ${o.open} pedidos abiertos">✓ ${fmtN(inv)}</span>` : `<span class="chip off" title="Inventario ${inv}: faltan ${n(o.open) - inv} equipos para cubrir los pedidos abiertos">⚠ faltan ${fmtN(n(o.open) - inv)}</span>`;
    return `<tr><td><b>${esc(o.name || 'Oficina')}</b></td><td style="min-width:130px">${meter(a)}<small class="muted">${a == null ? '—' : fmtN(a, 1) + '%'} · ${fmtN(n(o.delivered_all))}/${fmtN(tot)}</small></td>
      <td class="r num ${r != null && r < goal ? 'xr-low' : ''}">${r == null ? '—' : fmtN(r, 1) + '%'}<br><small class="muted">${fmtN(n(o.delivered))} entregas</small></td><td class="r num">${fmtN(n(o.open))}${n(o.overdue) ? `<br><small style="color:var(--bad)">${fmtN(n(o.overdue))} vencidos</small>` : ''}</td><td class="r">${cover}</td></tr>`;
  }).join('');
  return `<section class="exec">
    <div class="exec-head"><div><small class="muted">VISTA DE DIRECCIÓN</small><h2 style="margin:2px 0 0">Desempeño ${esc(perTxt)}</h2></div><small class="muted">Comparado con ${esc(fmtDay(ex.prev.from))} – ${esc(fmtDay(ex.prev.to))}</small></div>
    <div class="xk-grid">${kpis}</div>
    <div class="grid g-main" style="margin-top:12px">
      <div class="card"><div class="row between"><h3 style="margin:0">Tendencia diaria</h3><small class="muted">${ex.series.length} días</small></div>${trend}</div>
      <div class="card"><h3 style="margin:0 0 8px">Alertas</h3><div class="xa-list">${alerts}</div></div>
    </div>
    <div class="grid g2" style="margin-top:12px">
      <div class="card"><div class="row between"><h3 style="margin:0">Ranking de repartidores</h3><small class="muted">éxito bajo la meta en naranja</small></div>${rank}</div>
      <div class="card"><div class="row between"><h3 style="margin:0">Resultados por oficina</h3><small class="muted">avance de la cartera · inventario vs abiertos</small></div>
        ${offRows ? `<div class="table-wrap"><table><thead><tr><th>Oficina</th><th>Avance</th><th class="r">Éxito</th><th class="r">Abiertos</th><th class="r">Inventario</th></tr></thead><tbody>${offRows}</tbody></table></div>` : '<p class="muted">Sin datos</p>'}</div>
    </div>
  </section>`;
}
function wireExecBoard(v) {
  const tip = $('.xt-tip', v);
  if (!tip) return;
  $$('.xt-col', v).forEach((c) => {
    c.onmouseenter = () => {
      const [d, del, fail, sr] = c.dataset.tip.split('|');
      tip.innerHTML = `<b>${d}</b><div><i style="background:var(--ok)"></i>Entregados <b>${del}</b></div><div><i style="background:var(--bad)"></i>No entregados <b>${fail}</b></div><div class="muted">Éxito ${sr}</div>`;
      tip.hidden = false;
      const w = c.parentElement.getBoundingClientRect(), r = c.getBoundingClientRect();
      tip.style.left = Math.min(w.width - 150, Math.max(0, r.left - w.left + r.width / 2 - 75)) + 'px';
      c.classList.add('on');
    };
    c.onmouseleave = () => { tip.hidden = true; c.classList.remove('on'); };
  });
}

// ================= STAFF: Pedidos =================
async function viewOrders(v) {
  const p = new URLSearchParams(location.hash.split('?')[1] || '');
  const stList = p.getAll('status').flatMap((x) => x.split(',')).filter(Boolean);
  const st = stList.join(',');
  const date = p.get('date') ?? today();
  const dateTo = date ? p.get('date_to') || '' : '';
  const q = p.get('q') || '';
  const acc = p.get('account_id') || '';
  const off = p.get('office_id') || '';
  const city = p.get('city') || '';
  const colonias = p.getAll('colonia').filter(Boolean);
  const colSet = new Set(colonias.map((x) => x.toLowerCase()));
  const zips = p.getAll('zip').flatMap((x) => x.split(/[,\s]+/)).filter(Boolean);
  const sort = p.get('sort') || 'geo';
  const grouped = sort === 'geo' || sort === 'cp';
  const zipList = GET(`/api/orders/zips?office_id=${off}&city=${encodeURIComponent(city)}`).catch(() => []);
  const cityList = GET(`/api/dashboard/breakdown?office_id=${off}`).then((r) => r.city_list).catch(() => []);
  const colList = GET(`/api/orders/colonias?office_id=${off}&city=${encodeURIComponent(city)}`).catch(() => []);
  const [data, accs, offList] = await Promise.all([GET(`/api/orders?limit=200000&status=${st}&date=${date}&date_to=${dateTo}&q=${encodeURIComponent(q)}&account_id=${acc}&office_id=${off}&city=${encodeURIComponent(city)}${colonias.map((x) => '&colonia=' + encodeURIComponent(x)).join('')}${zips.map((x) => '&zip=' + encodeURIComponent(x)).join('')}&sort=${sort}${p.get('priority') === 'alta' ? '&priority=alta' : ''}`), GET('/api/accounts').catch(() => ({ rows: [] })), GET('/api/warehouses').catch(() => [])]);
  v.innerHTML = topbar('Pedidos', `<button class="btn" id="scanFind">${icon('scan')} Escanear S/N o guía</button><button class="btn primary" id="apBtn">${icon('truck')} Asignar entrega</button><button class="btn" id="asgX">${icon('upload')} Asignar por Excel</button><button class="btn" id="newOrder">${icon('plus')} Nuevo pedido</button>`) + `
  <div class="card">
    <form class="row" id="filt" style="margin-bottom:12px">
      <input name="q" placeholder="Número de serie o número de pedido (o cliente, teléfono)" value="${esc(q)}" class="grow" style="max-width:340px" autofocus />
      <label class="row" style="gap:4px"><small class="muted">Desde</small><input type="date" name="date" value="${esc(date)}" style="max-width:160px" /></label>
      <label class="row" style="gap:4px"><small class="muted">Hasta</small><input type="date" name="date_to" value="${esc(dateTo || date)}" style="max-width:160px" /></label>
      <span class="row" style="gap:4px">${[['hoy', 'Hoy'], ['7', '7 días'], ['sem', 'Esta semana'], ['mes', 'Este mes']].map(([k, l]) => `<button type="button" class="btn sm ghost" data-rng="${k}">${l}</button>`).join('')}</span>
      <details class="multi-sel" id="stSel"><summary class="btn" title="Estados">${stList.length ? (stList.length === 1 ? STATUS[stList[0]] : stList.length + ' estados') : 'Todos los estados'}</summary>
        <div class="multi-pop" style="width:240px"><div class="multi-list">${['pendiente', 'asignado', 'cargado', 'entregado', 'fallido', 'cancelado'].map((k) => `<label><input type="checkbox" name="status" value="${k}" ${stList.includes(k) ? 'checked' : ''} /> <span class="grow">${STATUS[k]}</span></label>`).join('')}</div>
          <div class="row" style="gap:6px;margin-top:8px"><button type="button" class="btn sm ghost" id="stNone">Todos</button><button type="button" class="btn sm ghost" id="stOpen" title="Pendiente, asignado, cargado y no entregado">Abiertos</button><span class="grow"></span><button class="btn sm primary">Aplicar</button></div></div></details>
      ${accs.rows.length ? `<select name="account_id" style="max-width:190px"><option value="">Todos los mayoristas</option>${accs.rows.map((a) => `<option value="${a.id}" ${String(a.id) === acc ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}<option value="none" ${acc === 'none' ? 'selected' : ''}>Sin mayorista</option></select>` : ''}
      ${store.user.role === 'admin' && offList.length > 1 ? `<select name="office_id" style="max-width:190px"><option value="">Todas las oficinas</option>${offList.map((w) => `<option value="${w.id}" ${String(w.id) === off ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>` : ''}
      <select name="city" style="max-width:190px"><option value="">Todas las ciudades</option>${(await cityList).map((c) => `<option ${c.toLowerCase() === city.toLowerCase() ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      ${await (async () => { const cl = await colList; const extra = colonias.filter((x) => !cl.some((c) => c.name.toLowerCase() === x.toLowerCase())).map((x) => ({ name: x, n: '' }));
        return `<details class="multi-sel" id="colSel"><summary class="btn" title="Colonia o fraccionamiento">${icon('building')} ${colonias.length ? (colonias.length === 1 ? esc(colonias[0]) : `${colonias.length} colonias`) : 'Todas las colonias'}</summary>
        <div class="multi-pop"><input type="search" id="colQ" placeholder="Buscar colonia…" />
          <div class="multi-list">${[...extra, ...cl].map((c) => `<label data-t="${esc((c.name + ' ' + (c.city || '')).toLowerCase())}"><input type="checkbox" name="colonia" value="${esc(c.name)}" ${colSet.has(c.name.toLowerCase()) ? 'checked' : ''} /> <span class="grow">${esc(c.name)}${city || !c.city ? '' : ` <small class="muted">· ${esc(c.city)}</small>`}</span> <small class="muted">${c.n}</small></label>`).join('') || '<small class="muted">Sin colonias</small>'}</div>
          <div class="row" style="gap:6px;margin-top:8px"><button type="button" class="btn sm ghost" id="colNone">Limpiar</button><span class="grow"></span><button class="btn sm primary">Aplicar</button></div></div></details>`; })()}
      ${await (async () => { const zl = await zipList; const zs = new Set(zips);
        return `<details class="multi-sel" id="zipSel"><summary class="btn" title="Código postal">📮 ${zips.length ? (zips.length === 1 ? 'CP ' + esc(zips[0]) : `${zips.length} CP`) : 'Todos los CP'}</summary>
        <div class="multi-pop"><input type="search" id="zipQ" placeholder="Buscar CP o colonia…" inputmode="search" />
          <div class="multi-list">${zl.map((z) => `<label data-t="${esc((z.zip + ' ' + z.colonias.join(' ') + ' ' + (z.city || '')).toLowerCase())}"><input type="checkbox" name="zip" value="${esc(z.zip)}" ${zs.has(z.zip) ? 'checked' : ''} /> <span class="grow"><b class="mono">${esc(z.zip)}</b> <small class="muted">${esc(z.colonias.join(', '))}${city || !z.city ? '' : ' · ' + esc(z.city)}</small></span><small class="muted">${z.n}</small></label>`).join('') || '<small class="muted">Sin códigos postales</small>'}</div>
          <div class="row" style="gap:6px;margin-top:8px"><button type="button" class="btn sm ghost" id="zipNone">Limpiar</button><span class="grow"></span><button class="btn sm primary">Aplicar</button></div></div></details>`; })()}
      <select name="sort" style="max-width:230px" title="Orden de la lista"><option value="geo" ${sort === 'geo' ? 'selected' : ''}>Por ciudad, colonia y cercanía</option><option value="cp" ${sort === 'cp' ? 'selected' : ''}>Por ciudad, código postal y cercanía</option><option value="fecha" ${!grouped ? 'selected' : ''}>Por fecha</option></select>
      <label class="row" style="gap:4px" title="Solo pedidos y clientes de alta prioridad"><input type="checkbox" name="priority" value="alta" ${p.get('priority') === 'alta' ? 'checked' : ''} /> ⭐ Alta prioridad</label>
      <button class="btn">Filtrar</button><button type="button" class="btn ghost" id="allDates">Todas las fechas</button>
      <small class="muted" style="margin-left:auto">${data.total} pedidos</small>
    </form>
    <div class="row" style="gap:6px;margin-bottom:8px;flex-wrap:wrap"><small class="muted">Marca un pedido y agrega los más cercanos:</small><input type="number" id="nearN" min="1" value="20" style="width:80px" /><button type="button" class="btn sm" id="nearGo">${icon('live')} Seleccionar N más cercanos</button><small class="muted">· al asignar, la ruta se ordena sola por el camino más corto</small></div>
    <div class="table-wrap"><table><thead><tr><th style="width:34px"><input type="checkbox" id="selAll" title="Seleccionar todos los que se pueden asignar" /></th><th>Guía</th><th>Cliente</th><th>Ciudad</th><th>Dirección</th><th>Fecha</th><th>Repartidor</th><th>Parada</th><th>Estado</th></tr></thead><tbody>
    ${data.rows.map((o, ix) => `${grouped && o.city_group && (ix === 0 || data.rows[ix - 1].city_group !== o.city_group) ? `<tr class="grp-row" style="background:var(--bg-soft,#f3f6fa)"><td><input type="checkbox" data-citysel="${esc(o.city_group)}" title="Seleccionar toda la ciudad" /></td><td colspan="9"><b>${icon('live')} ${esc(o.city_group)}</b> <small class="muted">· ${data.rows.filter((x) => x.city_group === o.city_group).length} pedidos</small></td></tr>` : ''}${grouped && o.col_group && (ix === 0 || data.rows[ix - 1].col_group !== o.col_group || data.rows[ix - 1].city_group !== o.city_group) ? `<tr class="grp-row col-row"><td><input type="checkbox" data-colsel="${esc(o.col_group)}" data-colcity="${esc(o.city_group)}" title="Seleccionar ${sort === 'cp' ? 'todo el código postal' : 'toda la colonia'}" /></td><td colspan="9" style="padding-left:22px">${sort === 'cp' ? '📮' : icon('building')} <b>${esc(o.col_group)}</b> <small class="muted">· ${data.rows.filter((x) => x.city_group === o.city_group && x.col_group === o.col_group).length} pedido(s)${o.geo_seq == null ? ' · sin ubicación' : ''}</small> <button type="button" class="btn sm ghost" data-colfilt="${esc(o.col_group)}" title="Ver solo ${sort === 'cp' ? 'este código postal' : 'esta colonia'}">Filtrar</button></td></tr>` : ''}<tr class="click" data-id="${o.id}"><td><input type="checkbox" data-sel="${o.id}" data-city="${esc(o.city_group || '')}" data-col="${esc(o.col_group || '')}" data-lat="${o.lat ?? ''}" data-lng="${o.lng ?? ''}" ${['entregado', 'cancelado'].includes(o.status) ? (store.user.role === 'admin' ? `title="Pedido ${STATUS[o.status].toLowerCase()}: solo para Cambiar estado (anular / reabrir)"` : `disabled title="Pedido ${STATUS[o.status].toLowerCase()}"`) : ''} /></td><td><b>${esc(o.tracking_code)}</b> ${prioBadge(o)}${o.sn_list ? `<br><small class="mono muted">S/N ${esc(o.sn_list)}</small>` : ''}</td><td>${esc(o.customer_name)}${o.account_name ? `<br><small class="muted">${icon('building')} ${esc(o.account_name)}</small>` : ''}</td><td><b>${esc(o.customer_city || '—')}</b>${o.customer_colonia ? `<br><small class="muted">${esc(o.customer_colonia)}</small>` : ''}${o.customer_zip ? `<br><small class="muted mono">CP ${esc(o.customer_zip)}</small>` : ''}</td><td><small>${esc(o.address)}</small>${geoChk(o.geo_quality) && !['entregado', 'cancelado'].includes(o.status) ? `<br><small style="color:#e5612a" title="Ubicación aproximada: revisar">⚠ ubicación por revisar</small>` : ''}</td><td class="num">${esc(o.scheduled_date)}</td><td>${esc(o.driver_name || '—')}</td><td class="num">${o.stop_seq ?? '—'}${o.eta ? ` <small class="muted">${o.eta}</small>` : ''}</td><td>${badge(o.status)}</td></tr>`).join('') || '<tr><td colspan="9" class="empty">Sin pedidos</td></tr>'}
    </tbody></table></div>
  </div>`;
  $('#filt').onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); location.hash = `#/orders?${new URLSearchParams(f)}`; };
  ['city', 'office_id'].forEach((n) => $(`#filt [name=${n}]`)?.addEventListener('change', () => { $$('#filt [name=colonia]').forEach((c) => (c.checked = false)); $('#filt').requestSubmit(); }));
  // varias colonias: buscar, marcar y Aplicar
  $('#stNone')?.addEventListener('click', () => { $$('#filt [name=status]').forEach((c) => (c.checked = false)); $('#filt').requestSubmit(); });
  $('#stOpen')?.addEventListener('click', () => { $$('#filt [name=status]').forEach((c) => (c.checked = ['pendiente', 'asignado', 'cargado', 'fallido'].includes(c.value))); $('#filt').requestSubmit(); });
  document.addEventListener('click', (e) => { const d = $('#stSel'); if (d?.open && !d.contains(e.target)) d.open = false; });
  $('#colQ')?.addEventListener('input', (e) => { const t = e.target.value.toLowerCase().trim(); $$('#colSel .multi-list label').forEach((l) => (l.hidden = !!t && !l.dataset.t.includes(t))); });
  $('#colNone')?.addEventListener('click', () => { $$('#filt [name=colonia]').forEach((c) => (c.checked = false)); $('#filt').requestSubmit(); });
  $('#zipQ')?.addEventListener('input', (e) => { const t = e.target.value.toLowerCase().trim(); $$('#zipSel .multi-list label').forEach((l) => (l.hidden = !!t && !l.dataset.t.includes(t))); });
  $('#zipNone')?.addEventListener('click', () => { $$('#filt [name=zip]').forEach((c) => (c.checked = false)); $('#filt').requestSubmit(); });
  document.addEventListener('click', (e) => { const d = $('#zipSel'); if (d?.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener('click', (e) => { const d = $('#colSel'); if (d?.open && !d.contains(e.target)) d.open = false; });
  geoPickWire(v);
  // "Filtrar" en el encabezado de una colonia: solo esa colonia
  $$('[data-colfilt]', v).forEach((b) => (b.onclick = (e) => {
    e.stopPropagation();
    const f = $('#filt');
    const zm = /^CP (\d{5})$/.exec(b.dataset.colfilt);
    if (zm) {
      let zh = false;
      $$('[name=zip]', f).forEach((c) => { c.checked = c.value === zm[1]; zh ||= c.checked; });
      if (!zh) f.insertAdjacentHTML('beforeend', `<input type="hidden" name="zip" value="${zm[1]}" />`);
      return f.requestSubmit();
    }
    const want = b.dataset.colfilt.toLowerCase();
    let hit = false;
    $$('[name=colonia]', f).forEach((c) => { c.checked = c.value.toLowerCase() === want; hit ||= c.checked; });
    if (!hit) f.insertAdjacentHTML('beforeend', `<input type="hidden" name="colonia" value="${esc(b.dataset.colfilt)}" />`);
    f.requestSubmit();
  }));
  $('#allDates').onclick = () => { location.hash = `#/orders?date=&status=${st}&office_id=${off}&city=${encodeURIComponent(city)}`; };
  // rangos rápidos de fechas
  $$('[data-rng]', v).forEach((b) => (b.onclick = () => {
    const f = $('#filt'); const d0 = new Date(); const iso = (d) => d.toLocaleDateString('en-CA');
    let a = new Date(d0), z = new Date(d0);
    if (b.dataset.rng === '7') a.setDate(d0.getDate() - 6);
    if (b.dataset.rng === 'sem') { a.setDate(d0.getDate() - ((d0.getDay() + 6) % 7)); z = new Date(a); z.setDate(a.getDate() + 6); }
    if (b.dataset.rng === 'mes') { a = new Date(d0.getFullYear(), d0.getMonth(), 1); z = new Date(d0.getFullYear(), d0.getMonth() + 1, 0); }
    f.date.value = iso(a); f.date_to.value = iso(z); f.requestSubmit();
  }));
  $$('tr[data-id]', v).forEach((tr) => (tr.onclick = () => orderDetail(tr.dataset.id)));
  $('#newOrder').onclick = () => orderForm(() => render());
  bulkAssign(v, 'orders');
  $('#asgX').onclick = () => excelAssign({ mode: 'driver' });
  $('#apBtn').onclick = () => assignPanel();
  $('#scanFind').onclick = () => openScanner({ title: 'Buscar pedido por S/N o guía', onCode: async (c) => { const o = await GET('/api/orders/tracking/' + encodeURIComponent(c)); orderDetail(o.id); } });
}

async function orderDetail(id) {
  const o = await GET('/api/orders/' + id);
  const staff = !driverMode();
  setTimeout(() => { const b = document.getElementById('oPrio'); if (b) b.onclick = async () => { try { await POST(`/api/orders/${o.id}/priority`, { on: o.priority !== 'alta' }); toast(o.priority !== 'alta' ? 'Pedido en alta prioridad: se suma a la ruta cercana al armarla' : 'Prioridad normal', 'ok'); b.closest('.modal-bg')?.remove(); orderDetail(o.id); } catch (e) { toast(e.message, 'bad'); } }; }, 0);
  const m = modal(`Pedido ${o.tracking_code}`, `
    <div class="grid g2">
      <div class="stack">
        <dl class="kv">
          <dt>Estado</dt><dd>${badge(o.status)} ${prioBadge(o)}${staff && !['entregado', 'cancelado'].includes(o.status) ? ` <button class="btn sm ghost" id="oPrio">${o.priority === 'alta' ? 'Quitar alta prioridad' : '⭐ Marcar alta prioridad'}</button>` : ''}</dd>
          ${staff ? `<dt>Mayorista</dt><dd id="oAcc">${o.account_name ? `<b>${esc(o.account_name)}</b>` : '<span class="muted">Sin mayorista</span>'} <button class="btn sm ghost" id="oAccEd">Cambiar</button></dd>` : ''}
          <dt>Cliente</dt><dd><b>${esc(o.customer_name)}</b>${originChip(o.customer_origin)}${escChip(o.customer_escalated)}${o.customer_phone ? `<br>Móvil: <a href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a>` : ''}${o.customer_phone_alt ? `<br>Adicional: <a href="tel:${esc(o.customer_phone_alt)}">${esc(o.customer_phone_alt)}</a>` : ''}${o.telnor_phone ? `<br>Telnor: <span class="mono">${esc(o.telnor_phone)}</span>` : ''}${staff && (o.customer_phone || o.customer_phone_alt) ? `<br><button class="btn sm" data-close onclick="openInboxFor(${o.customer_id}, ${o.id})">${icon('chat')} WhatsApp (Inbox)</button>` : ''}</dd>
          <dt>Dirección</dt><dd>${esc(o.address)}${o.customer_colonia && !String(o.address || '').toUpperCase().includes(String(o.customer_colonia).toUpperCase()) ? `, Col. ${esc(o.customer_colonia)}` : ''}${o.customer_city ? `, ${esc(o.customer_city)}` : ''}${o.address_reference ? `<br><small class="muted">${esc(o.address_reference)}</small>` : ''}${staff ? ` <button class="btn sm ghost" id="oAddrEd" title="Editar domicilio y datos del cliente">${icon('edit')} Editar</button>` : ''}</dd>
          <dt>Ventana</dt><dd>${o.appointment_time ? `<b>⏰ ${esc(o.appointment_time)}</b> (hora acordada)` : o.window_start ? `${esc(o.window_start)}–${esc(o.window_end)}` : 'Libre'}</dd>
          <dt>Fecha</dt><dd>${esc(o.scheduled_date)}</dd>
          <dt>Repartidor</dt><dd id="oDrv">${esc(o.driver_name || '—')} ${o.stop_seq ? `· parada ${o.stop_seq} · ETA ${esc(o.eta || '—')}` : ''}${staff && ['pendiente', 'asignado'].includes(o.status) ? ` <button class="btn sm ghost" id="oDrvEd">${icon('truck')} ${o.driver_id ? 'Cambiar' : 'Asignar'}</button>` : ''}${staff && ['pendiente', 'asignado', 'fallido'].includes(o.status) ? ` <button class="btn sm" id="oApX" title="Repartidor, fecha y módem en un solo paso">${icon('box')} Repartidor + módem</button>` : ''}</dd>
          ${o.shipment_type && o.shipment_type !== 'general' || o.temp_min != null || o.temp_max != null || o.requires_seal ? `<dt>Tipo de envío</dt><dd><b>${esc(SHIP_TYPES[o.shipment_type] || 'General')}</b>${fmtRange(o.temp_min, o.temp_max) ? ` · ${fmtRange(o.temp_min, o.temp_max)}` : ''}${o.requires_seal ? ` · sello ${esc(o.seal_number || '')} a verificar` : ''}</dd>` : ''}
          <dt>Cobro (COD)</dt><dd>${money(o.cod_amount)}</dd>
          <dt>Intentos</dt><dd>${o.attempts}</dd>
          ${o.notes ? `<dt>Notas</dt><dd>${esc(o.notes)}</dd>` : ''}
        </dl>
        <div><h3>Contenido</h3><table><tbody>${o.items.map((i) => `<tr><td>${esc(i.name)}${i.serialized ? ` <span class="chip">${icon('tag')} S/N</span>` : ''}<br><small class="muted">${esc(i.sku)}</small></td><td class="r num">× ${i.qty}</td></tr>`).join('') || '<tr><td class="muted">Sin artículos</td></tr>'}</tbody></table></div>
        ${o.serial_needs?.length ? `<div><div class="row between"><h3 style="margin:0">Números de serie</h3>${o.serials_missing ? `<span class="chip warn">Faltan ${o.serials_missing}</span>` : '<span class="chip ok">Completos</span>'}</div>
          <div class="sn-list" style="margin:8px 0">${o.serials.map((x) => `<span class="chip sn-chip"><span class="mono" data-snview="${esc(x.serial)}">${esc(x.serial)}</span>${staff && x.status === 'asignado' ? `<button type="button" class="x" data-snrm="${x.id}" aria-label="Quitar ${esc(x.serial)}">×</button>` : ''}</span>`).join('') || '<small class="muted">Sin series asignadas</small>'}</div>
          ${o.serials_missing && o.status !== 'cancelado' && (staff || o.status !== 'entregado') ? `<div class="row" style="gap:6px;flex-wrap:wrap">${o.status !== 'entregado' ? `<button class="btn sm primary" id="snAssign">${icon('scan')} Escanear números de serie</button>` : ''}${staff ? `<button class="btn sm ${o.status === 'entregado' ? 'primary' : ''}" id="snManual">${icon('tag')} Asignar S/N manualmente</button>` : ''}</div>` : ''}</div>` : ''}
        <div class="label-print printable" id="lbl"><b>${esc(SETTINGS.company_name)}</b><svg id="bc"></svg><div>${esc(o.customer_name)}</div><small>${esc(o.address)}</small></div>
      </div>
      <div class="stack">
        ${o.lat != null || staff ? `<div id="omap" class="map sm"></div>${staff ? `<small class="muted">${o.lat != null ? 'Arrastra el pin <b>C</b> o toca el mapa en el domicilio correcto para corregir la ubicación del cliente.' : '<b style="color:var(--warn)">Cliente sin ubicación:</b> toca el mapa en su domicilio para ubicarlo.'}${['calle', 'colonia', 'ciudad'].includes(o.geo_quality) ? ` <span class="chip warn">${GEO_Q[o.geo_quality][0]}</span>` : ''}</small>` : ''}` : '<p class="muted">Cliente sin geolocalización</p>'}
        <div><h3>Evidencias</h3>${o.evidences.length ? o.evidences.map((e) => `
          <div class="card" style="padding:12px;margin-bottom:10px">
            <div class="row between">${badge(e.result)}<small class="muted">${fmtDT(e.created_at)}</small></div>
            ${e.receiver_name ? `<p style="margin:8px 0 4px">Recibió: <b>${esc(e.receiver_name)}</b> ${e.receiver_relation ? `(${esc(e.receiver_relation)})` : ''}</p>` : ''}
            ${e.reason ? `<p style="margin:8px 0 4px">Motivo: <b>${esc(e.reason)}</b></p>` : ''}
            <small class="muted">${e.barcode_verified ? '✅ Código verificado' : '⚠️ Sin escaneo'} · GPS ${e.distance_to_customer_m != null ? `a ${fmtN(e.distance_to_customer_m)} m del cliente` : 'no disponible'}</small>
            ${e.notes ? `<p style="margin:6px 0 0"><small>${esc(e.notes)}</small></p>` : ''}
            ${e.compliance_json ? `<dl class="kv" style="margin-top:6px">${complianceHTML(JSON.parse(e.compliance_json))}</dl>` : ''}
            ${e.kind === 'mostrador' ? '<span class="chip">Entregado en mostrador</span>' : ''}${e.receiver_id_doc ? ` <small class="muted">ID: ${esc(e.receiver_id_doc)}</small>` : ''}
            <div class="grid g2" style="margin-top:8px">
              ${e.photo_path ? `<a href="/uploads/${esc(e.photo_path)}" target="_blank"><img class="evid-img" src="/uploads/${esc(e.photo_path)}" alt="Foto de entrega" /></a>` : ''}
              ${e.product_photo_path ? `<a href="/uploads/${esc(e.product_photo_path)}" target="_blank" title="Foto del producto"><img class="evid-img" src="/uploads/${esc(e.product_photo_path)}" alt="Foto del producto" /></a>` : ''}
              ${e.facade_photo_path ? `<a href="/uploads/${esc(e.facade_photo_path)}" target="_blank" title="Foto de la fachada"><img class="evid-img" src="/uploads/${esc(e.facade_photo_path)}" alt="Foto de la fachada" /></a>` : ''}
              ${e.signature_path ? `<img class="evid-img" src="/uploads/${esc(e.signature_path)}" alt="Firma" />` : ''}
            </div>
            ${staff ? `<div class="row" style="margin-top:8px;gap:6px"><button class="btn sm" data-rcpt="${e.id}">${icon('sign')} Comprobante</button><label class="btn sm">${icon('camera')} ${e.photo_path ? 'Cambiar foto' : 'Agregar foto'}<input type="file" accept="image/*" data-evph="${e.id}" data-has="${e.photo_path ? 1 : 0}" hidden /></label></div>` : ''}
          </div>`).join('') : '<p class="muted">Aún no hay evidencias</p>'}</div>
        ${staff ? `<div><div class="row between"><h3 style="margin:0">Comunicación con el cliente</h3>${sheetChip(o.sheet?.status)}</div>
          <div class="row" style="margin:8px 0"><button class="btn sm" id="cpLink">${icon('copy')} Copiar enlace de rastreo</button><a class="btn sm" target="_blank" href="${esc(o.public_link)}">${icon('ext')} Ver como cliente</a><button class="btn sm primary" id="ntf">${icon('send')} Enviar aviso</button></div>
          ${o.messages?.length ? `<div class="msg-mini">${o.messages.slice(0, 8).map((x) => `<div>${icon(x.channel === 'email' ? 'mail' : x.channel === 'whatsapp' ? 'chat' : 'phone')}<span class="grow">${EVENT_LABEL[x.event] || esc(x.event)} <small class="muted">· ${CH_LABEL[x.channel]} · ${fmtDT(x.created_at)}</small></span>${msgChip(x.status, x.gw_state)}</div>`).join('')}</div>` : '<p class="muted"><small>Sin mensajes enviados.</small></p>'}</div>` : ''}
      </div>
    </div>`, {
    wide: true,
    footer: `${staff && !driverMode() && (o.status === 'fallido' || (o.status === 'pendiente' && o.evidences.some((e) => e.result === 'fallido'))) ? '<button class="btn ok" id="react">↩ El cliente sí lo quiere</button>' : ''}${staff && ['fallido', 'pendiente', 'asignado'].includes(o.status) ? '<button class="btn" id="resch">Reprogramar</button>' : ''}
             ${staff && (!['entregado', 'cancelado'].includes(o.status) || store.user.role === 'admin') ? '<button class="btn" id="chgSt">Cambiar estado</button>' : ''}
             ${staff && !['entregado', 'cancelado'].includes(o.status) ? '<button class="btn bad" id="cancel">⛔ Dar de baja el pedido</button>' : ''}
             ${store.user.role === 'admin' && !driverMode() ? `<button class="btn" id="editAll">${icon('edit')} Editar todo</button>` : ''}<button class="btn" id="print">Imprimir etiqueta</button><button class="btn primary" data-close>Cerrar</button>`,
  });
  try { JsBarcode($('#bc', m.el), o.tracking_code, { format: 'CODE128', height: 60, fontSize: 16, margin: 4 }); } catch {}
  $('#print', m.el).onclick = () => printEl($('#lbl', m.el));
  $('#editAll', m.el)?.addEventListener('click', () => { m.close(); orderEditor(o.id); });
  $('#snAssign', m.el)?.addEventListener('click', () => ensureSerials(o, () => { m.close(); orderDetail(o.id); }));
  $('#snManual', m.el)?.addEventListener('click', () => { m.close(); assignSerialManual(o); });
  // la oficina agrega la foto de la recepción (p. ej. la que mandó el repartidor)
  $$('[data-evph]', m.el).forEach((inp) => (inp.onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (inp.dataset.has === '1' && !(await confirmDlg('Esta evidencia ya tiene foto. ¿Reemplazarla por la nueva?'))) { inp.value = ''; return; }
    try {
      const photo = await compressImage(f, 1600, 0.8);
      await POST(`/api/evidences/${inp.dataset.evph}/photo`, { photo });
      toast('Foto agregada a la evidencia', 'ok'); m.close(); orderDetail(o.id);
    } catch (er) { toast(er.message, 'bad'); }
  }));
  $$('[data-snview]', m.el).forEach((x) => (x.onclick = () => serialDetail(x.dataset.snview).catch((e) => toast(e.message, 'bad'))));
  $$('[data-snrm]', m.el).forEach((b) => (b.onclick = async () => {
    try { await api('DELETE', `/api/orders/${o.id}/serials/${b.dataset.snrm}`); toast('Serie liberada', 'ok'); m.close(); orderDetail(o.id); } catch (e) { toast(e.message, 'bad'); }
  }));
  $('#cpLink', m.el)?.addEventListener('click', () => copyText(o.public_link));
  $('#ntf', m.el)?.addEventListener('click', () => notifyDialog(o));
  $$('[data-rcpt]', m.el).forEach((b) => (b.onclick = () => {
    const e = o.evidences.find((x) => String(x.id) === b.dataset.rcpt);
    openReceipt({ ...e, tracking_code: o.tracking_code, customer_name: o.customer_name, address: o.address, customer_phone: o.customer_phone, cod_amount: o.cod_amount, public_link: o.public_link, driver_name: e.driver_name || (e.kind === 'mostrador' ? '' : o.driver_name), serials_text: e.result === 'entregado' ? o.serials.map((x) => x.serial).join(', ') : '' });
  }));
  if (o.lat != null || staff) {
    const has = o.lat != null;
    const map = makeMap($('#omap', m.el), has ? [o.lat, o.lng] : depotLatLng(), has ? 15 : 12);
    const pin = has ? L.marker([o.lat, o.lng], { icon: pinIcon('C', '#1d5a96'), draggable: staff }).addTo(map).bindPopup('Cliente') : null;
    for (const e of o.evidences) if (e.lat) L.circleMarker([e.lat, e.lng], { radius: 8, color: e.result === 'entregado' ? '#1f8a4c' : '#c0392b' }).addTo(map).bindPopup('GPS del repartidor');
    if (staff) {
      // corregir la ubicación del cliente: arrastrando el pin o tocando el mapa
      const savePin = async (ll) => {
        if (!(await confirmDlg(`¿Guardar la nueva ubicación de ${o.customer_name}? Se usará en todas sus entregas${o.route_id ? ' y se reordenará la ruta' : ''}.`))) { if (pin && has) pin.setLatLng([o.lat, o.lng]); return; }
        try {
          await api('PUT', '/api/customers/' + o.customer_id, { lat: ll.lat, lng: ll.lng });
          if (o.route_id) await POST(`/api/routes/${o.route_id}/optimize`, {}).catch(() => {});
          toast('Ubicación guardada', 'ok'); m.close(); orderDetail(o.id);
        } catch (er) { toast(er.message, 'bad'); if (pin && has) pin.setLatLng([o.lat, o.lng]); }
      };
      pin?.on('dragend', () => savePin(pin.getLatLng()));
      map.on('click', (ev) => savePin(ev.latlng));
    }
  }
  // editar domicilio / datos del cliente
  $('#oAddrEd', m.el)?.addEventListener('click', async () => {
    const c = await GET('/api/customers/' + o.customer_id);
    m.close();
    customerForm(c, async () => { if (o.route_id) await POST(`/api/routes/${o.route_id}/optimize`, {}).catch(() => {}); render(); orderDetail(o.id); });
  });
  // cambiar (o asignar) repartidor: el pedido pasa a la ruta de ese repartidor en la fecha elegida y se reordena
  $('#oApX', m.el)?.addEventListener('click', () => { m.close(); assignPanel({ orderId: o.id }); });
  $('#oDrvEd', m.el)?.addEventListener('click', async () => {
    let drivers = (await GET('/api/users?role=repartidor')).filter((d) => d.active);
    if (store.user.role !== 'repartidor') { drivers = drivers.filter((d) => d.id !== store.user.id); drivers.unshift({ id: store.user.id, name: `Yo (${store.user.name})` }); }
    $('#oDrv', m.el).innerHTML = `<div class="row" style="gap:6px;flex-wrap:wrap"><select id="oDrvSel"><option value="">Elige repartidor…</option>${drivers.map((d) => `<option value="${d.id}" ${d.id === o.driver_id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
      <input type="date" id="oDrvDate" value="${esc(o.scheduled_date && o.scheduled_date >= today() ? o.scheduled_date : today())}" style="width:auto" />
      <button class="btn sm primary" id="oDrvOk">Guardar</button>${o.driver_id ? '<button class="btn sm ghost" id="oDrvRm" title="Quitar de la ruta: vuelve a pendiente">Quitar repartidor</button>' : ''}</div>`;
    $('#oDrvOk', m.el).onclick = async () => {
      const id = $('#oDrvSel', m.el).value;
      if (!id) return toast('Elige el repartidor', 'bad');
      try {
        const r = await POST('/api/routes/assign', { driver_id: id, date: $('#oDrvDate', m.el).value, order_ids: [o.id] });
        if (r.skipped?.length) return toast(`No se movió: ${r.skipped[0].reason}`, 'bad');
        toast(`Pedido asignado a ${r.driver}`, 'ok'); m.close(); render(); orderDetail(o.id);
      } catch (er) { toast(er.message, 'bad'); }
    };
    $('#oDrvRm', m.el)?.addEventListener('click', async () => {
      try { await POST('/api/orders/bulk-status', { status: 'pendiente', order_ids: [o.id] }); toast('Pedido sin repartidor (pendiente)', 'ok'); m.close(); render(); orderDetail(o.id); }
      catch (er) { toast(er.message, 'bad'); }
    });
  });
  $('#oAccEd', m.el)?.addEventListener('click', async () => {
    const { rows } = await GET('/api/accounts');
    $('#oAcc', m.el).innerHTML = `<div class="row"><select id="oAccSel"><option value="">— Sin mayorista —</option>${rows.filter((a) => a.active || a.id === o.account_id).map((a) => `<option value="${a.id}" ${a.id === o.account_id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select><button class="btn sm primary" id="oAccOk">Guardar</button></div>`;
    $('#oAccOk', m.el).onclick = async () => { try { await api('PUT', `/api/orders/${o.id}/account`, { account_id: $('#oAccSel', m.el).value || null }); toast('Mayorista actualizado', 'ok'); m.close(); orderDetail(o.id); } catch (e) { toast(e.message, 'bad'); } };
  });
  $('#chgSt', m.el)?.addEventListener('click', () => { m.close(); statusPicker(o, () => { render(); orderDetail(o.id); }); });
  $('#cancel', m.el)?.addEventListener('click', async () => {
    const why = await bajaDlg('Dar de baja el pedido', `<div class="info-bar">Pedido <b>${esc(o.tracking_code)}</b> de <b>${esc(o.customer_name || '')}</b>. Queda cancelado con el motivo; las piezas regresan al inventario y se libera el módem.</div>`);
    if (!why) return;
    try { await POST(`/api/orders/${o.id}/cancel`, { reason: why }); toast('Pedido dado de baja', 'ok'); m.close(); render(); } catch (e) { toast(e.message, 'bad'); }
  });
  $('#react', m.el)?.addEventListener('click', () => reactivateOrder(o, () => { m.close(); render(); }));
  $('#resch', m.el)?.addEventListener('click', async () => {
    const d = prompt('Nueva fecha (AAAA-MM-DD):', today());
    if (!d) return;
    await POST(`/api/orders/${o.id}/reschedule`, { date: d }); toast('Pedido reprogramado', 'ok'); m.close(); render();
  });
}

async function orderForm(done) {
  const items = [];
  let customer = null;
  const m = modal('Nuevo pedido', `
    <div class="stack">
      <div><label class="f">Cliente final</label>
        <div class="row"><input id="custQ" class="grow" placeholder="Buscar por nombre, teléfono o dirección" autocomplete="off" /><button type="button" class="btn" id="newCust">${icon('plus')} Nuevo</button></div>
        <div id="custRes"></div><div id="custSel" style="margin-top:6px"></div>
      </div>
      <label class="f">Mayorista (empresa que nos envía el pedido)<select id="oacc"><option value="">— Sin mayorista —</option></select></label>
      <div class="grid g3">
        <label class="f">Fecha de entrega<input type="date" id="odate" value="${today()}" /></label>
        <label class="f">Prioridad<select id="oprio"><option value="normal">Normal</option><option value="alta">⭐ Alta prioridad</option></select></label>
        <label class="f">Cobro contra entrega<input type="number" id="ocod" min="0" step="0.01" placeholder="0.00" /></label>
      </div>
      <fieldset class="ship-box"><legend>${icon('shield')} Tipo de envío</legend><div class="grid g3">
        <label class="f">Tipo<select id="oship">${Object.entries(SHIP_TYPES).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
        <label class="f">Temperatura requerida<select id="otemp">${Object.entries(TEMP_PRESETS).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join('')}<option value="custom">Otro rango…</option></select></label>
        <label class="f">Sello / precinto<input id="oseal" placeholder="Número (opcional)" /></label></div>
        <div class="grid g3" id="otempCustom" hidden><label class="f">Mínima (°C)<input id="otmin" type="number" step="0.1" /></label><label class="f">Máxima (°C)<input id="otmax" type="number" step="0.1" /></label></div>
        <label class="row"><input type="checkbox" id="oreqseal" /> Verificar sello / precinto íntegro al entregar</label></fieldset>
      <label class="f">Guía (opcional, si ya trae etiqueta)<input id="ocode" placeholder="Se genera automáticamente" /></label>
      <div><div class="row between"><label class="f">Productos</label><div class="row"><input id="prodQ" placeholder="Buscar producto" style="max-width:200px" /><button type="button" class="btn sm" id="scanProd">${icon('scan')} Escanear</button></div></div>
        <div id="prodRes"></div><table style="margin-top:6px"><tbody id="itemsT"></tbody></table></div>
      <label class="f">Notas<textarea id="onotes" placeholder="Instrucciones para el repartidor"></textarea></label>
    </div>`, { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="saveOrder">Crear pedido</button>' });
  const shipPreset = { medicamento: 'amb', refrigerado: 'ref', muestra: 'ref' };
  $('#oship', m.el).onchange = (e) => { $('#otemp', m.el).value = shipPreset[e.target.value] || ''; $('#otemp', m.el).onchange(); if (e.target.value !== 'general') $('#oreqseal', m.el).checked = true; };
  $('#otemp', m.el).onchange = (e) => { $('#otempCustom', m.el).hidden = $('#otemp', m.el).value !== 'custom'; };
  const tempRange = () => { const k = $('#otemp', m.el).value; if (k === 'custom') return [$('#otmin', m.el).value, $('#otmax', m.el).value]; const p = TEMP_PRESETS[k] || ['', '', '']; return [p[1], p[2]]; };
  const showCust = () => ($('#custSel', m.el).innerHTML = customer ? `<div class="card" style="padding:10px"><b>${esc(customer.name)}</b> · ${esc(customer.phone || '')}<br><small>${esc(customer.address)}</small> ${customer.lat == null ? '<span class="badge b-fallido">Sin ubicación</span>' : ''}</div>` : '');
  const drawItems = () => ($('#itemsT', m.el).innerHTML = items.map((it, i) => `<tr><td>${esc(it.name)}<br><small class="muted">Stock ${it.stock}</small></td><td style="width:110px"><input type="number" min="1" value="${it.qty}" data-i="${i}" class="qty" /></td><td style="width:40px"><button class="btn ghost sm" data-del="${i}">${icon('x')}</button></td></tr>`).join('') || '<tr><td class="muted">Agrega productos (opcional)</td></tr>');
  drawItems();
  const addProd = (p) => { const ex = items.find((x) => x.product_id === p.id); if (ex) ex.qty++; else items.push({ product_id: p.id, name: p.name, stock: p.stock, qty: 1 }); drawItems(); };
  $('#itemsT', m.el).addEventListener('input', (e) => { if (e.target.classList.contains('qty')) items[e.target.dataset.i].qty = Number(e.target.value); });
  $('#itemsT', m.el).addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b) { items.splice(b.dataset.del, 1); drawItems(); } });
  let t1, t2;
  $('#custQ', m.el).oninput = (e) => { clearTimeout(t1); t1 = setTimeout(async () => {
    const q = e.target.value.trim(); if (q.length < 2) return ($('#custRes', m.el).innerHTML = '');
    const r = await GET('/api/customers?limit=8&q=' + encodeURIComponent(q));
    $('#custRes', m.el).innerHTML = `<table>${r.rows.map((c) => `<tr class="click" data-c='${esc(JSON.stringify(c))}'><td>${esc(c.name)}</td><td><small>${esc(c.address)}</small></td></tr>`).join('') || '<tr><td class="muted">Sin resultados</td></tr>'}</table>`;
  }, 250); };
  $('#custRes', m.el).onclick = (e) => { const tr = e.target.closest('[data-c]'); if (!tr) return; customer = JSON.parse(tr.dataset.c); $('#custRes', m.el).innerHTML = ''; $('#custQ', m.el).value = ''; showCust(); };
  $('#newCust', m.el).onclick = () => customerForm(null, async (id) => { customer = await GET('/api/customers/' + id); showCust(); });
  $('#prodQ', m.el).oninput = (e) => { clearTimeout(t2); t2 = setTimeout(async () => {
    const q = e.target.value.trim(); if (q.length < 2) return ($('#prodRes', m.el).innerHTML = '');
    const r = await GET('/api/products?limit=8&q=' + encodeURIComponent(q));
    $('#prodRes', m.el).innerHTML = `<table>${r.rows.map((p) => `<tr class="click" data-p='${esc(JSON.stringify(p))}'><td>${esc(p.name)}</td><td class="r num">${p.stock}</td></tr>`).join('')}</table>`;
  }, 250); };
  $('#prodRes', m.el).onclick = (e) => { const tr = e.target.closest('[data-p]'); if (!tr) return; addProd(JSON.parse(tr.dataset.p)); $('#prodRes', m.el).innerHTML = ''; $('#prodQ', m.el).value = ''; };
  GET('/api/accounts').then(({ rows }) => { const act = rows.filter((a) => a.active); $('#oacc', m.el).insertAdjacentHTML('beforeend', act.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join('')); if (act.length === 1) $('#oacc', m.el).value = act[0].id; }).catch(() => {});
  $('#scanProd', m.el).onclick = () => openScanner({ title: 'Escanear productos', continuous: true, onCode: async (c) => { const p = await GET('/api/products/barcode/' + encodeURIComponent(c)); addProd(p); return p.name; } });
  $('#saveOrder', m.el).onclick = async () => {
    if (!customer) return toast('Selecciona o registra el cliente', 'bad');
    try {
      const o = await POST('/api/orders', { account_id: $('#oacc', m.el).value || null, customer_id: customer.id, items: items.map(({ product_id, qty }) => ({ product_id, qty })), scheduled_date: $('#odate', m.el).value, priority: $('#oprio', m.el).value, cod_amount: $('#ocod', m.el).value, notes: $('#onotes', m.el).value, tracking_code: $('#ocode', m.el).value,
        shipment_type: $('#oship', m.el).value, temp_min: tempRange()[0], temp_max: tempRange()[1], requires_seal: $('#oreqseal', m.el).checked, seal_number: $('#oseal', m.el).value, second_unit: window.__secondUnit === true });
      toast(`Pedido ${o.tracking_code} creado${o.without_stock?.length ? ` sin existencia de ${o.without_stock.join(', ')}: se entrega cuando haya inventario en su ciudad` : ''}`, 'ok'); m.close(); done?.(o); orderDetail(o.id);
    } catch (e) {
      if (e.data?.code === 'telnor_open') { if (await confirmDlg(`${e.message}. ¿Abrir el pedido ${e.data.tracking_code}?`)) { m.close(); orderDetail(e.data.order_id); } return; }
      if (e.data?.code === 'telnor_delivered' && store.user.role === 'admin' && (await confirmDlg(`${e.message}. ¿Es un segundo equipo para el mismo cliente? Se creará otro pedido.`))) { window.__secondUnit = true; $('#saveOrder', m.el).click(); return; }
      toast(e.message, 'bad');
    } finally { window.__secondUnit = false; }
  };
}

// ================= Clientes =================
// Motivos de baja (pedido o cliente)
const BAJA_REASONS = ['Ya no es cliente', 'Canceló el servicio', 'Ya tiene el equipo', 'Pedido duplicado', 'Domicilio inexistente o fuera de cobertura', 'No se localiza al cliente', 'Otro motivo'];
function bajaDlg(title, what) {
  return new Promise((resolve) => {
    let done = false;
    const m = modal(title, `<div class="stack">${what}
      <b>Motivo de la baja</b>
      <div class="grid g2" style="gap:8px">${BAJA_REASONS.map((r) => `<button type="button" class="btn" data-br="${esc(r)}" style="height:auto;min-height:44px;white-space:normal;justify-content:flex-start;text-align:left">${esc(r)}</button>`).join('')}</div>
      <input id="brTxt" maxlength="180" placeholder="Detalle (obligatorio en Otro motivo)" autocomplete="off" />
      <button class="btn bad lg block" id="brGo" disabled>Dar de baja</button></div>`, { onClose: () => { if (!done) resolve(null); } });
    let pick = '';
    $$('[data-br]', m.el).forEach((b) => (b.onclick = () => { pick = b.dataset.br; $$('[data-br]', m.el).forEach((x) => x.classList.toggle('primary', x === b)); $('#brGo', m.el).disabled = false; if (pick === 'Otro motivo') $('#brTxt', m.el).focus(); }));
    $('#brGo', m.el).onclick = () => {
      const t = $('#brTxt', m.el).value.trim();
      if (pick === 'Otro motivo' && !t) return toast('Escribe el motivo', 'bad');
      done = true; m.close();
      resolve(pick === 'Otro motivo' ? t : t ? `${pick}: ${t}` : pick);
    };
  });
}

// Ajustes de clientes por Excel: columna de teléfono Telnor (obligatoria) y, opcionales, ESTATUS y datos a corregir
// (nombre, celular, correo, domicilio, colonia, ciudad, CP, referencia, notas). Muestra lo que cambiará y pide confirmar.
const AJ_COLS = [
  ['telnor', /TELEFONO_?PISA|TEL.*TELNOR|^TELNOR|LINEA|N[UÚ]MERO DE SERVICIO|^TEL[EÉ]FONO$/],
  ['status', /ESTATUS|STATUS|^ESTADO$|MOTIVO|SITUACI[OÓ]N/],
  ['name', /NOMBRE|^CLIENTE$/],
  ['phone', /CELULAR|M[OÓ]VIL|TEL.*CONTACTO|WHATS/],
  ['phone_alt', /ADICIONAL|ALTERNO|OTRO TEL/],
  ['email', /CORREO|E-?MAIL/],
  ['address', /DOMICILIO|DIRECCI[OÓ]N|CALLE/],
  ['colonia', /COLONIA/],
  ['city', /CIUDAD|MUNICIPIO|LOCALIDAD/],
  ['zip', /^C\.?P\.?$|C[OÓ]DIGO POSTAL/],
  ['reference', /REFERENCIA/],
  ['notes', /NOTA|OBSERVACI/],
];
const AJ_TXT = { telnor: 'Teléfono Telnor', status: 'Estatus', name: 'Nombre', phone: 'Celular', phone_alt: 'Tel. adicional', email: 'Correo', address: 'Domicilio', colonia: 'Colonia', city: 'Ciudad', zip: 'CP', reference: 'Referencia', notes: 'Notas' };
async function ajustesExcel() {
  const file = await pickFile();
  if (!file) return;
  let rows, map;
  try {
    const t = await readTableFile(file);
    const head = (t[0] || []).map((x) => String(x).trim().toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ÁÉÍÓÚ]/g, (m) => m));
    map = {};
    for (const [k, re] of AJ_COLS) { const idx = head.findIndex((h, n) => re.test(h) && !Object.values(map).includes(n)); if (idx >= 0) map[k] = idx; }
    let body = t.slice(1);
    if (map.telnor == null) {
      // sin encabezado reconocible: la primera columna con teléfonos de 10 dígitos
      const col = (t[0] || []).findIndex((_, n) => t.slice(0, 20).some((r) => String(r[n] || '').replace(/\D/g, '').length >= 10));
      if (col < 0) return toast('No encontré la columna del teléfono Telnor (TELEFONO_PISA)', 'bad');
      map = { telnor: col }; body = /\d{10}/.test(String(t[0][col]).replace(/\D/g, '')) ? t : t.slice(1);
    }
    rows = body.map((r) => Object.fromEntries(Object.entries(map).map(([k, n]) => [k, r[n] == null ? '' : String(r[n]).trim()]))).filter((r) => String(r.telnor).replace(/\D/g, '').length >= 10);
  } catch (e) { return toast(e.message, 'bad'); }
  if (!rows.length) return toast('El archivo no trae teléfonos Telnor de 10 dígitos', 'bad');
  const hasStatus = map.status != null;
  // sin columna de estatus y sin otros datos: es una lista para dar de baja (se pide el motivo)
  const onlyList = !hasStatus && Object.keys(map).length === 1;
  let reason = '';
  if (onlyList) {
    reason = await bajaDlg(`Dar de baja la lista (${rows.length.toLocaleString('es-MX')} teléfonos)`, `<div class="info-bar">${esc(file.name)} solo trae teléfonos Telnor: todos se darán de baja con el motivo que elijas. Antes de aplicar verás cuántos clientes y pedidos cambian.</div>`);
    if (!reason) return;
  }
  const req = { rows, reason, status_all: onlyList };
  let p;
  try { p = await POST('/api/customers/ajustes', req); } catch (e) { return toast(e.message, 'bad'); }
  const n = (x) => Number(x || 0).toLocaleString('es-MX');
  const nb = Object.values(p.baja).reduce((a, x) => a + x, 0);
  const m = modal(`Ajustes por Excel · ${file.name}`, `<div class="stack">
    <div class="info-bar">Columnas reconocidas: ${Object.keys(map).map((k) => `<b>${AJ_TXT[k]}</b>`).join(', ')}${hasStatus ? '' : onlyList ? ` · motivo: <b>${esc(reason)}</b>` : ' · sin columna de estatus (solo se corrigen datos)'}</div>
    <div class="grid g2" style="gap:6px">
      <div>Filas: <b>${n(p.rows)}</b></div><div>No están en la base: <b>${n(p.not_found)}</b>${p.invalid ? ` · inválidas ${n(p.invalid)}` : ''}${p.dup ? ` · repetidas ${n(p.dup)}` : ''}</div>
      <div>Datos corregidos: <b>${n(p.data)}</b></div><div>Sin cambios: <b>${n(p.nochange)}</b></div>
      <div>Se dan de baja: <b>${n(nb)}</b></div><div>Motivo de baja actualizado: <b>${n(p.reason_upd)}</b></div>
      <div>Se reactivan: <b>${n(p.alta)}</b></div><div>Pedidos abiertos que se cancelan: <b>${n(p.orders)}</b></div>
    </div>
    ${nb ? `<div><b>Bajas por estatus:</b> ${Object.entries(p.baja).map(([k, v]) => `${esc(k)} ${n(v)}`).join(' · ')}</div>` : ''}
    ${p.loaded ? `<div class="offline-bar">${n(p.loaded)} pedido(s) ya están cargados en la unidad de un repartidor: también se cancelan.</div>` : ''}
    ${p.routes.length ? `<b>Salen de ${n(p.routes.length)} ruta(s) (${n(p.in_route)} paradas); las rutas se recalculan solas</b><div class="table-wrap" style="max-height:180px"><table><thead><tr><th>Fecha</th><th>Repartidor</th><th class="r">Paradas</th></tr></thead><tbody>${p.routes.map((r) => `<tr><td>${esc(r.date || '')}</td><td>${esc(r.driver)}</td><td class="r num">${n(r.n)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${p.samples.length ? `<b>Ejemplos de datos corregidos</b><div class="table-wrap" style="max-height:180px"><table><tbody>${p.samples.map((x) => `<tr><td class="mono">${esc(x.telnor)}</td><td><small>${x.changes.map(esc).join('<br>')}</small></td></tr>`).join('')}</tbody></table></div>` : ''}
    <small class="muted">Las bajas cancelan los pedidos abiertos (el módem y las piezas regresan al inventario) y ya no se les pueden crear pedidos. Un domicilio corregido se vuelve a ubicar en el mapa. Lo ya entregado no cambia.</small>
  </div>`, { wide: true, footer: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="ajGo" ${p.data + nb + p.reason_upd + p.alta ? '' : 'disabled'}>Aplicar ajustes</button>` });
  $('#ajGo', m.el).onclick = async () => {
    const btn = $('#ajGo', m.el); btn.disabled = true; btn.textContent = 'Aplicando…';
    try {
      const r = await POST('/api/customers/ajustes', { ...req, apply: true });
      m.close();
      toast(`Listo: ${n(r.changed)} corregidos · ${n(Object.values(r.baja).reduce((a, x) => a + x, 0))} de baja · ${n(r.alta)} reactivados · ${n(r.cancelled)} pedido(s) cancelados`, 'ok');
      render();
    } catch (e) { btn.disabled = false; btn.textContent = 'Aplicar ajustes'; toast(e.message, 'bad'); }
  };
}

const ORIGINS = ['CAT', 'Lista Telnor', 'Call center', 'Tienda Telnor', 'Otro'];
const originChip = (x) => (x ? ` <span class="chip" title="Origen del cliente">📍 ${esc(x)}</span>` : '');
// cliente escalado por Telnor: prioridad 1 (los más atrasados primero)
const escChip = (d) => (d ? ` <span class="chip" style="background:#fde2e1;color:#9b1c1c" title="Escalado por Telnor: prioridad 1">🔺 Escalado ${esc(new Date(String(d).slice(0, 10) + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }))}</span>` : '');
function customerForm(c, done) {
  c = c || {};
  GET('/api/warehouses').then((ws) => {
    const sel = document.querySelector('#cfOff');
    if (sel) sel.insertAdjacentHTML('beforeend', ws.filter((w) => w.active || w.id === c.office_id).map((w) => `<option value="${w.id}" ${w.id === c.office_id ? 'selected' : ''}>${esc(w.name)}${w.city ? ' · ' + esc(w.city) : ''}</option>`).join(''));
  }).catch(() => {});
  const m = modal(c.id ? 'Editar cliente' : 'Registrar cliente final', `
    <form id="cf" class="stack">
      ${c.baja_at ? `<div class="offline-bar" style="margin:0">⛔ Cliente dado de baja el ${esc(String(c.baja_at).slice(0, 10))}: <b>${esc(c.baja_reason || 'sin motivo')}</b>. No se le pueden crear pedidos hasta reactivarlo.</div>` : ''}
      <div class="grid g2">
        <label class="f">Nombre completo *<input name="name" required value="${esc(c.name)}" /></label>
        <label class="f">Correo<input name="email" type="email" value="${esc(c.email)}" /></label>
      </div>
      <div class="grid g2">
        <label class="f"><span>Teléfono móvil <small class="muted">(WhatsApp y SMS se envían solo a este número)</small></span><input name="phone" type="tel" inputmode="tel" value="${esc(c.phone)}" placeholder="10 dígitos" /><small id="mobWarn" style="color:var(--warn)" hidden>Es el mismo número que la línea Telnor (fija): no se enviarán SMS ni WhatsApp. Captura el celular del cliente.</small></label>
        <label class="f">Teléfono adicional<input name="phone_alt" type="tel" inputmode="tel" value="${esc(c.phone_alt)}" placeholder="Casa, trabajo o familiar" /></label>
      </div>
      ${driverMode() ? `<input type="hidden" name="origin" value="${esc(c.origin || '')}" />` : `<label class="f"><span>Origen del cliente <small class="muted">(de dónde viene la solicitud de Telnor)</small></span><input name="origin" list="originList" value="${esc(c.origin || '')}" placeholder="CAT, Lista Telnor, Call center, Otro…" /><datalist id="originList">${ORIGINS.map((o) => `<option value="${esc(o)}">`).join('')}</datalist></label>`}
      <label class="f"><span>Teléfono Telnor <small class="muted">(número de la línea / servicio)</small></span><input name="external_id" type="tel" inputmode="tel" value="${esc(c.external_id)}" placeholder="10 dígitos de la línea Telnor" /></label>
      <label class="f">Dirección *<div class="row"><input name="address" required class="grow" value="${esc(c.address)}" placeholder="Calle, número, colonia" /><button type="button" class="btn" id="geo">Ubicar</button></div></label>
      <div class="grid g3">
        <label class="f">Colonia o fraccionamiento<input name="colonia" value="${esc(c.colonia || '')}" placeholder="Si no se encuentra el domicilio, se ubica en su colonia" /></label>
        <label class="f">Ciudad<input name="city" value="${esc(c.city || SETTINGS.default_city || 'Tijuana')}" /></label>
        <label class="f">Oficina que lo atiende<select name="office_id" id="cfOff"><option value="">Según la ciudad</option></select></label>
        <label class="f">C.P.<input name="zip" value="${esc(c.zip)}" /></label>
        <label class="f">Referencias<input name="reference" value="${esc(c.reference)}" placeholder="Portón azul…" /></label>
      </div>
      <div class="grid g2">
        <label class="f">Recibe desde<input type="time" name="window_start" value="${esc(c.window_start)}" /></label>
        <label class="f">Recibe hasta<input type="time" name="window_end" value="${esc(c.window_end)}" /></label>
      </div>
      ${c.id && !driverMode() ? `<fieldset id="schedBox"><legend>${icon('truck')} Programar entrega</legend><div id="schedBody"><small class="muted">Cargando pedidos…</small></div></fieldset>` : ''}
      ${!c.id && !driverMode() ? `<fieldset id="newOrdBox"><legend>${icon('truck')} Pedido y repartidor</legend>
        <label class="check-pill" style="align-self:flex-start"><input type="checkbox" id="noOn" checked /> Crear su pedido al guardar</label>
        <div id="noBody" class="stack" style="gap:6px;margin-top:6px">
          <div class="grid g3"><label class="f">Producto<select id="noP"><option value="">Cargando…</option></select></label>
            <label class="f">Día de entrega<input type="date" id="noD" value="${today()}" /></label>
            <label class="f">Hora acordada <small class="muted">(opcional)</small><input type="time" id="noT" /></label></div>
          <div class="grid g2"><label class="f">Repartidor <small class="muted">(opcional)</small><select id="noR"><option value="">— Sin asignar —</option></select></label>
            <label class="f">S/N del equipo <small class="muted">(opcional: se captura al entregar)</small><input id="noSn" class="mono" autocomplete="off" style="text-transform:uppercase" placeholder="Déjalo vacío si aún no se sabe" /></label></div>
          <small class="muted">Se crea el pedido y, si eliges repartidor, entra a su ruta de ese día (se reordena). El número de serie no es obligatorio.</small>
        </div></fieldset>` : ''}
      <div><div class="row between"><small class="muted">Toca el mapa para fijar la ubicación exacta</small><button type="button" class="btn sm" id="here">📍 Estoy aquí</button></div>
        <div id="cmap" class="map sm" style="margin-top:6px"></div><small class="muted num" id="coords"></small></div>
      <input type="hidden" name="lat" value="${c.lat ?? ''}" /><input type="hidden" name="lng" value="${c.lng ?? ''}" /><input type="hidden" name="geo_quality" value="" />
      <label class="f">Notas<textarea name="notes">${esc(c.notes)}</textarea></label>
      ${driverMode() ? '' : `<label class="check-pill" style="align-self:flex-start"><input type="checkbox" name="priority" ${c.priority ? 'checked' : ''} /> ⭐ Cliente de alta prioridad <small class="muted">(sus pedidos entran a la ruta cercana aunque no se elijan)</small></label>`}
      <fieldset><legend>${icon('chat')} Avisos sobre sus envíos</legend><div class="row">
        ${[['notify_whatsapp', 'WhatsApp'], ['notify_sms', 'SMS'], ['notify_email', 'Correo']].map(([k, l]) => `<label class="check-pill"><input type="checkbox" name="${k}" ${c[k] === 0 ? '' : 'checked'} /> ${l}</label>`).join('')}
      </div><small class="muted">Recibe avisos cuando su pedido se registra, va en camino, está por llegar y al entregarse (con su comprobante).</small></fieldset>
    </form>`, { wide: true, footer: `${c.id && !driverMode() ? (c.baja_at ? '<button class="btn" id="altaC" style="margin-right:auto">↩ Reactivar cliente</button>' : '<button class="btn bad" id="bajaC" style="margin-right:auto">⛔ Dar de baja</button>') : ''}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="saveC">Guardar</button>` });
  $('#bajaC', m.el)?.addEventListener('click', async () => {
    const why = await bajaDlg('Dar de baja al cliente', `<div class="info-bar"><b>${esc(c.name)}</b>. Sus pedidos abiertos se cancelan con este motivo (las piezas regresan al inventario y se libera el módem) y ya no se le podrán crear pedidos hasta reactivarlo.</div>`);
    if (!why) return;
    try { const r = await POST(`/api/customers/${c.id}/baja`, { reason: why }); toast(`Cliente dado de baja${r.cancelled.length ? ` · ${r.cancelled.length} pedido(s) cancelados` : ''}`, 'ok'); m.close(); done?.(c.id); render(); }
    catch (e) { toast(e.message, 'bad'); }
  });
  $('#altaC', m.el)?.addEventListener('click', async () => {
    if (!(await confirmDlg(`¿Reactivar a ${c.name}? Se le podrán volver a crear pedidos (los cancelados no se reactivan solos).`))) return;
    try { await POST(`/api/customers/${c.id}/alta`, {}); toast('Cliente reactivado', 'ok'); m.close(); done?.(c.id); render(); } catch (e) { toast(e.message, 'bad'); }
  });
  const f = $('#cf', m.el);
  const mobChk = () => { const d = (x) => String(x || '').replace(/\D/g, '').slice(-10); $('#mobWarn', m.el).hidden = !(d(f.phone.value) && d(f.phone.value) === d(f.external_id.value)); };
  f.phone.addEventListener('input', mobChk); f.external_id.addEventListener('input', mobChk); mobChk();
  const map = makeMap($('#cmap', m.el), c.lat ? [c.lat, c.lng] : null, c.lat ? 16 : 12);
  let mk = null;
  const setPt = (lat, lng, pan, q = '') => {
    f.lat.value = lat.toFixed(6); f.lng.value = lng.toFixed(6);
    f.geo_quality.value = q; // si viene de "Ubicar" y es aproximada, se guarda marcada "por revisar"; si se movió a mano, es manual
    $('#coords', m.el).textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    if (mk) mk.setLatLng([lat, lng]); else mk = L.marker([lat, lng], { draggable: true }).addTo(map).on('dragend', (e) => setPt(e.target.getLatLng().lat, e.target.getLatLng().lng));
    if (pan) map.setView([lat, lng], 16);
  };
  if (c.lat) setPt(c.lat, c.lng);
  map.on('click', (e) => setPt(e.latlng.lat, e.latlng.lng));
  $('#here', m.el).onclick = async () => { const p = await getPosition(); if (p) setPt(p.lat, p.lng, true); else toast('No se obtuvo GPS', 'bad'); };
  const geoQ = () => `address=${encodeURIComponent(f.address.value)}&colonia=${encodeURIComponent(f.colonia?.value || '')}&city=${encodeURIComponent(f.city.value)}&zip=${encodeURIComponent(f.zip?.value || "")}`;
  $('#geo', m.el).onclick = async (e) => {
    const btn = e.currentTarget;
    if (!f.address.value.trim()) return toast('Escribe el domicilio', 'bad');
    btn.disabled = true; btn.textContent = 'Buscando…';
    try {
      const r = await GET('/api/geocode?' + geoQ());
      if (r.quality === 'exacta') { setPt(r.lat, r.lng, true, 'exacta'); toast('Ubicado. Revisa el pin y arrástralo si hace falta', 'ok'); }
      else if (['calle', 'colonia', 'cp'].includes(r.quality)) { setPt(r.lat, r.lng, true, r.quality); toast(`Ubicación aproximada (${GEO_TXT[r.quality]}): arrastra el pin al domicilio exacto`, ''); }
      else if (r.quality === 'ciudad') { map.setView([r.lat, r.lng], 14); toast('No se encontró el número: toca el mapa en el domicilio correcto', 'bad'); }
      else toast('No se encontró: toca el mapa en el domicilio correcto', 'bad');
    } catch (er) { toast(er.message || 'No se pudo buscar; marca en el mapa', 'bad'); }
    btn.disabled = false; btn.textContent = 'Ubicar';
  };
  // sin ubicación: acerca el mapa a su ciudad para marcarlo fácil
  if (!c.lat && c.city && !driverMode()) GET('/api/geocode?city=' + encodeURIComponent(c.city)).then((r) => { if (r.lat && !f.lat.value) map.setView([r.lat, r.lng], 13); }).catch(() => {});
  // alta de cliente: productos (el módem con más existencia primero) y repartidores activos
  if ($('#newOrdBox', m.el)) {
    $('#noOn', m.el).onchange = (e) => { $('#noBody', m.el).hidden = !e.target.checked; };
    Promise.all([GET('/api/products?limit=500').then((r) => r.rows || r).catch(() => []), GET('/api/users?role=repartidor').then((r) => (Array.isArray(r) ? r : r.rows || []).filter((d) => d.active)).catch(() => [])]).then(([prods, drvs]) => {
      const ps = [...prods].sort((a, b) => (b.serialized ? 1 : 0) - (a.serialized ? 1 : 0) || (Number(b.stock) || 0) - (Number(a.stock) || 0));
      $('#noP', m.el).innerHTML = ps.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('') || '<option value="">Sin productos</option>';
      $('#noR', m.el).innerHTML = '<option value="">— Sin asignar —</option>' + drvs.sort((a, b) => a.name.localeCompare(b.name)).map((d) => `<option value="${d.id}">${esc(d.name)}${d.vehicle ? ' · ' + esc(d.vehicle) : ''}</option>`).join('');
    });
  }
  // Programar entrega del pedido abierto: día, hora acordada y repartidor
  let sched = null;
  if ($('#schedBody', m.el)) (async () => {
    const box = $('#schedBody', m.el);
    const open = (c.orders || []).filter((o) => ['pendiente', 'asignado', 'cargado', 'fallido'].includes(o.status));
    // pedidos del cliente + crear uno nuevo con el producto por número de serie
    const extra = async () => {
      const all = (c.orders || []).filter((o) => o.status !== 'cancelado');
      const [prods, drvs] = await Promise.all([GET('/api/products?limit=500').then((r) => r.rows || r).catch(() => []), GET('/api/users?role=repartidor').then((r) => (Array.isArray(r) ? r : r.rows || []).filter((d) => d.active)).catch(() => [])]);
      const admin = store.user.role === 'admin';
      box.insertAdjacentHTML('beforeend', `
        ${all.length ? `<div style="margin-top:10px"><b>Pedidos de este cliente</b>${all.map((o) => `<div class="row between" style="gap:8px;padding:5px 0;border-top:1px solid var(--border)"><span class="grow"><b class="mono">${esc(o.tracking_code)}</b> ${badge(o.status)} <small class="muted">${esc(o.scheduled_date || '')}</small></span><button type="button" class="btn sm" data-oopen="${o.id}">${icon(admin ? 'edit' : 'box')} ${admin ? 'Abrir y editar' : 'Abrir'}</button></div>`).join('')}</div>` : ''}
        <div class="card" style="margin-top:10px;padding:10px 12px;border:2px solid var(--brand,#1d5a96)"><b>${icon('plus')} Nuevo pedido</b> <small class="muted">(el S/N es opcional)</small>
          <div class="row" style="gap:6px;margin-top:6px"><input id="npSn" class="grow mono" placeholder="S/N del equipo (opcional)" autocomplete="off" style="text-transform:uppercase" /><button type="button" class="btn" id="npScan">${icon('scan')}</button></div>
          <div id="npRes" class="stack" style="gap:4px;margin-top:4px"></div>
          <div class="grid g3" style="margin-top:6px"><label class="f">Producto<select id="npP">${prods.map((p) => `<option value="${p.id}" data-s="${p.serialized ? 1 : 0}" ${p.serialized ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
            <label class="f">Fecha<input type="date" id="npD" value="${today()}" /></label>
            <label class="f">Repartidor<select id="npR"><option value="">— Sin asignar —</option>${drvs.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label></div>
          ${admin ? `<label class="row" style="gap:6px;margin-top:6px"><input type="checkbox" id="npDel" /> Ya se entregó (registrar entrega)</label>
            <label class="f" id="npRecBox" hidden>Recibió<input id="npRec" value="${esc(c.name || '')}" /></label>` : ''}
          <button type="button" class="btn primary block" id="npGo" style="margin-top:8px">${icon('check')} Crear pedido</button></div>`);
      $$('[data-oopen]', box).forEach((b) => (b.onclick = () => { m.close(); openOrder(Number(b.dataset.oopen)); }));
      $('#npDel', box)?.addEventListener('change', (e) => { $('#npRecBox', box).hidden = !e.target.checked; });
      // buscar S/N disponible por cualquier parte del número
      let t;
      const pickSn = (x) => { $('#npSn', box).value = x.serial; $('#npRes', box).innerHTML = `<small class="ok-txt">✓ ${esc(x.serial)} · ${esc(x.product_name || '')}${x.holder_name ? ' · lo trae ' + esc(x.holder_name) : x.warehouse_name ? ' · ' + esc(x.warehouse_name) : ''}</small>`; if (x.product_id) $('#npP', box).value = x.product_id; };
      $('#npSn', box).oninput = (e) => {
        clearTimeout(t);
        const q = e.target.value.trim().toUpperCase();
        if (q.length < 3) { $('#npRes', box).innerHTML = ''; return; }
        t = setTimeout(async () => {
          const r = await GET(`/api/serials?status=disponible&q=${encodeURIComponent(q)}&limit=12`).catch(() => ({ rows: [] }));
          $('#npRes', box).innerHTML = r.rows.length ? r.rows.map((x, i) => `<button type="button" class="btn sm block" data-npk="${i}" style="justify-content:space-between"><span class="mono">${esc(x.serial)}</span><small class="muted">${esc(x.holder_name ? 'lo trae ' + x.holder_name : x.open_pool ? 'abierto' : x.warehouse_name || 'almacén')}</small></button>`).join('')
            : '<small class="muted">No hay equipos disponibles con ese número (si es nuevo, escríbelo completo: se registra al crear el pedido).</small>';
          $$('[data-npk]', box).forEach((b) => (b.onclick = () => pickSn(r.rows[Number(b.dataset.npk)])));
        }, 250);
      };
      $('#npScan', box).onclick = () => openScanner({ title: 'Escanear S/N', onCode: async (code) => { $('#npSn', box).value = String(code).trim().toUpperCase(); $('#npSn', box).dispatchEvent(new Event('input')); return 'leído'; } });
      $('#npGo', box).onclick = async (e) => {
        const btn = e.currentTarget;
        const sn = $('#npSn', box).value.trim().toUpperCase();
        const pid = Number($('#npP', box).value), ser = $('#npP', box).selectedOptions[0]?.dataset.s === '1';
        const delivered = $('#npDel', box)?.checked;
        // solo al registrarlo como ya entregado hace falta el S/N del equipo
        if (ser && !sn && delivered) return toast('Para registrarlo como entregado escribe o escanea el número de serie', 'bad');
        const d = $('#npD', box).value || today(), r = $('#npR', box).value;
        btn.disabled = true;
        try {
          const o = await POST('/api/orders', { customer_id: c.id, items: [{ product_id: pid, qty: 1 }], scheduled_date: d });
          if (sn) await POST(`/api/orders/${o.id}/serials`, { serial: sn });
          if (delivered) await POST('/api/orders/bulk-status', { status: 'entregado', order_ids: [o.id], receiver_name: $('#npRec', box).value.trim() || c.name, date: d });
          else if (r) await POST('/api/routes/assign', { driver_id: r, date: d, order_ids: [o.id] });
          toast(`Pedido ${o.tracking_code} creado${sn ? ' con S/N ' + sn : ''}${delivered ? ' y registrado como entregado' : r ? ' y asignado' : ''}`, 'ok');
          m.close(); render(); customerForm(await GET('/api/customers/' + c.id), done);
        } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
      };
    };
    if (!open.length) { box.innerHTML = '<small class="muted">Este cliente no tiene pedidos abiertos.</small>'; extra(); return; }
    const drivers = (await GET('/api/users?role=repartidor').catch(() => [])).filter((d) => d.active);
    box.innerHTML = `${open.length > 1 ? `<label class="f">Pedido<select id="scO">${open.map((o) => `<option value="${o.id}">${esc(o.tracking_code)} · ${STATUS[o.status]}</option>`).join('')}</select></label>` : `<p style="margin:0 0 6px"><b class="mono">${esc(open[0].tracking_code)}</b> · ${badge(open[0].status)}</p>`}
      <div class="grid g3"><label class="f">Día de entrega<input type="date" id="scD" /></label><label class="f">Hora acordada<input type="time" id="scT" /></label>
        <label class="f">Repartidor<select id="scR"><option value="">— Sin asignar —</option>${drivers.map((d) => `<option value="${d.id}">${esc(d.name)}${d.vehicle ? ' · ' + esc(d.vehicle) : ''}</option>`).join('')}</select></label></div>
      <small class="muted">La ruta del repartidor se reordena respetando la hora acordada (±30 min).</small>
      <div class="row" style="margin-top:8px;gap:8px"><span class="muted">Estado del pedido:</span><span id="scSt"></span><button type="button" class="btn sm" id="scChg">${icon('check')} Cambiar estado</button></div>`;
    const fill = () => {
      const o = open.find((x) => String(x.id) === String($('#scO', box)?.value || open[0].id));
      $('#scD', box).value = o.scheduled_date || today(); $('#scT', box).value = o.appointment_time || ''; $('#scR', box).value = o.driver_id || '';
      sched = { o, d: $('#scD', box).value, t: $('#scT', box).value, r: $('#scR', box).value };
    };
    $('#scO', box)?.addEventListener('change', fill);
    fill();
    const showSt = () => { $('#scSt', box).innerHTML = badge(sched.o.status); };
    showSt();
    $('#scO', box)?.addEventListener('change', showSt);
    $('#scChg', box).onclick = () => statusPicker(sched.o, async () => { m.close(); render(); const c2 = await GET('/api/customers/' + c.id); customerForm(c2, done); });
    extra();
  })();
  const applySchedule = async () => {
    if (!sched) return '';
    const box = $('#schedBody', m.el);
    const d = $('#scD', box).value, t = $('#scT', box).value, r = $('#scR', box).value, o = sched.o;
    if (d === sched.d && t === sched.t && r === String(sched.r || '')) return '';
    if (o.status === 'cargado' && r !== String(o.driver_id || '')) throw new Error('Ese pedido ya va cargado en una unidad; descárgalo antes de cambiar de repartidor');
    await PUT(`/api/orders/${o.id}/schedule`, { date: d, time: t || null });
    if (r && (r !== String(o.driver_id || '') || d !== sched.d)) {
      const res = await POST('/api/routes/assign', { driver_id: r, date: d, order_ids: [o.id] });
      if (res.skipped?.length && res.skipped[0].reason && !/ya lo tiene/.test(res.skipped[0].reason)) throw new Error(res.skipped[0].reason);
    } else if (!r && o.driver_id) await POST('/api/orders/bulk-status', { status: 'pendiente', order_ids: [o.id], date: d });
    return ` · entrega ${d}${t ? ' ' + t : ''}${r ? ' con ' + $('#scR', box).selectedOptions[0].text.split(' · ')[0] : ''}`;
  };
  $('#saveC', m.el).onclick = async (e) => {
    const btn = e.currentTarget;
    if (!f.reportValidity()) return;
    const body = Object.fromEntries(new FormData(f));
    for (const k of ['notify_sms', 'notify_email', 'notify_whatsapp']) body[k] = f[k].checked ? 1 : 0;
    if (f.priority) body.priority = f.priority.checked ? 1 : 0;
    for (const k of ['phone', 'phone_alt', 'external_id']) if (body[k]) body[k] = fmtTel(body[k]);
    if (!body.lat && !(await confirmDlg('El cliente no tiene ubicación en el mapa; no podrá optimizarse su ruta. ¿Guardar así?'))) return;
    btn.disabled = true;
    try {
      let id = c.id;
      const isNew = !id;
      if (id) await PUT('/api/customers/' + id, body); else id = (await POST('/api/customers', body)).id;
      let extra = await applySchedule();
      if (isNew && $('#noOn', m.el)?.checked && $('#noP', m.el).value) {
        // el cliente ya quedó guardado: si algo del pedido falla se avisa sin perder el cliente
        try {
          const d = $('#noD', m.el).value || today(), t = $('#noT', m.el).value, r = $('#noR', m.el).value, sn = $('#noSn', m.el).value.trim().toUpperCase();
          const o = await POST('/api/orders', { customer_id: id, items: [{ product_id: Number($('#noP', m.el).value), qty: 1 }], scheduled_date: d, priority: body.priority ? 'alta' : 'normal' });
          if (t) await PUT(`/api/orders/${o.id}/schedule`, { date: d, time: t });
          if (sn) await POST(`/api/orders/${o.id}/serials`, { serial: sn });
          let asg = '';
          if (r) {
            const res = await POST('/api/routes/assign', { driver_id: r, date: d, order_ids: [o.id] });
            if (res.skipped?.length && !res.assigned) throw new Error(`Pedido ${o.tracking_code} creado, pero no se asignó: ${res.skipped[0].reason}`);
            asg = ' con ' + $('#noR', m.el).selectedOptions[0].text.split(' · ')[0];
          }
          extra += ` · pedido ${o.tracking_code}${asg}${sn ? ' · S/N ' + sn : ''}`;
        } catch (er2) { toast('Cliente guardado. ' + er2.message, 'bad'); m.close(); done?.(id); return; }
      }
      toast('Cliente guardado' + extra, 'ok'); m.close(); done?.(id);
    } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  };
}

// Panel único de la oficina: cliente o pedido → repartidor y fecha → módem (S/N), todo en un paso
async function assignPanel({ customerId = null, orderId = null } = {}) {
  const [drvs, prods] = await Promise.all([
    GET('/api/users?role=repartidor').then((r) => (Array.isArray(r) ? r : r.rows || []).filter((d) => d.active)).catch(() => []),
    GET('/api/products?limit=500').then((r) => r.rows || r).catch(() => []),
  ]);
  // el producto por omisión es el módem con más existencia
  const snProds = prods.filter((p) => p.serialized).sort((a, b) => (Number(b.stock) || 0) - (Number(a.stock) || 0));
  const m = modal('Asignar entrega', `
    <div class="stack" style="gap:12px">
      <div><b>1. Cliente o pedido</b>
        <div class="row" style="gap:6px;margin-top:6px"><input id="apQ" class="grow" placeholder="Nombre, teléfono, Telnor, domicilio, colonia, guía o S/N" autocomplete="off" /></div>
        <div id="apRes" class="stack" style="gap:4px;margin-top:6px"></div>
        <div id="apSel"></div></div>
      <div id="apStep2" hidden><b>2. Repartidor y fecha</b>
        <div class="grid g2" style="margin-top:6px"><label class="f">Repartidor<select id="apDrv"><option value="">— Sin asignar por ahora —</option>${drvs.map((d) => `<option value="${d.id}">${esc(d.name)}${d.vehicle ? ' · ' + esc(d.vehicle) : ''}</option>`).join('')}</select></label>
          <label class="f">Fecha de entrega<input type="date" id="apDate" value="${today()}" /></label></div></div>
      <div id="apStep3" hidden><b>3. Módem (número de serie)</b>
        <div id="apCur" style="margin-top:4px"></div>
        <div class="row" style="gap:6px;margin-top:6px"><input id="apSn" class="grow mono" placeholder="Busca por cualquier parte del S/N" autocomplete="off" style="text-transform:uppercase" /><button type="button" class="btn" id="apScan">${icon('scan')}</button></div>
        <div id="apSnRes" class="stack" style="gap:4px;margin-top:6px"></div>
        <div id="apSnPick" style="margin-top:4px"></div></div>
    </div>`, { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="apGo" disabled>' + icon('check') + ' Asignar</button>' });
  const B = m.el;
  const st = { c: null, order: null, serial: null, drop: false };
  const prodOf = () => st.order ? (st.order.serial_needs || [])[0]?.product_id || null : Number($('#apNewP', B)?.value) || null;
  // --- 1. buscar cliente o pedido
  let t;
  const search = async (q) => {
    if (q.trim().length < 2) { $('#apRes', B).innerHTML = ''; return; }
    const r = await GET('/api/customers?limit=15&q=' + encodeURIComponent(q.trim())).catch(() => ({ rows: [] }));
    $('#apRes', B).innerHTML = r.rows.map((c) => `<button type="button" class="live-row" data-apc="${c.id}" style="width:100%;text-align:left"><span class="grow"><b>${esc(c.name)}</b>${c.match_txt ? ` <small class="mono" style="color:var(--ok)">${esc(c.match_txt)}</small>` : ''}<br><small class="muted">${esc(c.address || '')}${c.colonia ? ', ' + esc(c.colonia) : ''}${c.external_id ? ' · Telnor ' + esc(c.external_id) : ''}${c.phone ? ' · ' + esc(c.phone) : ''}</small></span>
      ${c.baja_at ? '<span class="chip" style="background:#fde2e2;color:#9b1c1c">Baja</span>' : c.active_orders ? `<span class="chip">Pendiente${c.driver_name ? ' · ' + esc(c.driver_name) : ''}</span>` : `<span class="chip">${c.last_status === 'entregado' ? 'Ya entregado' : 'Sin pedido'}</span>`}</button>`).join('') || '<small class="muted">No se encontró ningún cliente con ese dato.</small>';
    $$('[data-apc]', B).forEach((b) => (b.onclick = () => pickCustomer(Number(b.dataset.apc))));
  };
  $('#apQ', B).oninput = (e) => { clearTimeout(t); t = setTimeout(() => search(e.target.value), 300); };
  async function pickCustomer(cid, oid) {
    const c = await GET('/api/customers/' + cid);
    st.c = c; st.serial = null; st.drop = false;
    $('#apRes', B).innerHTML = ''; $('#apQ', B).value = '';
    const open = (c.orders || []).filter((o) => ['pendiente', 'asignado', 'cargado', 'fallido'].includes(o.status));
    const delivered = (c.orders || []).filter((o) => o.status === 'entregado');
    const sel = $('#apSel', B);
    sel.innerHTML = `<div class="card" style="padding:10px 12px;margin-top:6px;border:2px solid var(--brand,#1d5a96)"><div class="row between"><div><b>${esc(c.name)}</b><br><small class="muted">${esc(c.address || '')}${c.colonia ? ', ' + esc(c.colonia) : ''}${c.external_id ? ' · Telnor ' + esc(c.external_id) : ''}</small></div><button type="button" class="btn sm ghost" id="apChg">Cambiar</button></div>
      ${c.baja_at ? `<div class="info-bar" style="margin-top:8px;background:#fde2e2;color:#9b1c1c">Cliente dado de baja (${esc(c.baja_reason || 'sin motivo')}): no se le asigna ni se le entrega. Si sí lo debe recibir, reactívalo primero en su ficha.</div>`
      : open.length ? `<div style="margin-top:8px">${open.map((o) => `<label class="row" style="gap:8px;padding:4px 0;justify-content:flex-start;cursor:pointer"><input type="radio" name="apO" value="${o.id}" style="width:auto;flex:none;margin:0" ${String(o.id) === String(oid || open[0].id) ? 'checked' : ''} /> <b class="mono">${esc(o.tracking_code)}</b> ${badge(o.status)} <small class="muted">${esc(o.scheduled_date || '')}${o.driver_name ? ' · ' + esc(o.driver_name) : ''}</small></label>`).join('')}</div>`
      : `<div style="margin-top:8px"><small class="muted">${delivered.length ? `Ya se le entregó ${esc(delivered[0].tracking_code)}. ` : ''}No tiene pedido pendiente: se creará uno nuevo con</small>
          <select id="apNewP" style="margin-top:4px">${prods.map((p) => `<option value="${p.id}" ${p.serialized && p.id === snProds[0]?.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>`}</div>`;
    $('#apChg', B).onclick = () => { st.c = null; st.order = null; sel.innerHTML = ''; $('#apStep2', B).hidden = $('#apStep3', B).hidden = true; $('#apGo', B).disabled = true; $('#apQ', B).focus(); };
    const ok = !c.baja_at;
    $('#apStep2', B).hidden = $('#apStep3', B).hidden = !ok;
    $('#apGo', B).disabled = !ok;
    if (!ok) return;
    $$('[name=apO]', B).forEach((r) => (r.onchange = () => loadOrder(Number(r.value))));
    $('#apNewP', B)?.addEventListener('change', () => { st.serial = null; drawSerials(); });
    if (open.length) await loadOrder(Number(oid || open[0].id)); else { st.order = null; drawCur(); drawSerials(); }
  }
  async function loadOrder(id) {
    st.order = await GET('/api/orders/' + id);
    st.serial = null; st.drop = false;
    if (st.order.driver_id) $('#apDrv', B).value = st.order.driver_id;
    if (st.order.scheduled_date && st.order.scheduled_date >= today()) $('#apDate', B).value = st.order.scheduled_date;
    drawCur(); drawSerials();
  }
  function drawCur() {
    const cur = (st.order?.serials || []).filter((s) => s.status === 'asignado');
    $('#apCur', B).innerHTML = cur.length ? `<div class="info-bar">Este pedido ya tiene el módem <b class="mono">${esc(cur.map((s) => s.serial).join(', '))}</b>. Elige otro abajo solo si lo quieres cambiar.</div>`
      : `<small class="muted">${(st.order?.serial_needs || []).length || !st.order ? 'Sin módem todavía: elige uno, o déjalo y el repartidor lo escanea al entregar.' : 'Este pedido no lleva productos con número de serie.'}</small>`;
  }
  // --- 3. módems: primero los que trae el repartidor elegido, luego los del almacén / abiertos
  const where = (x) => (x.holder_name ? 'lo trae ' + x.holder_name : x.open_pool ? 'abierto' : x.warehouse_name || 'almacén');
  async function drawSerials() {
    // pedido sin productos con número de serie: no hay módem que elegir
    const noSn = st.order ? !(st.order.serial_needs || []).length : !snProds.some((p) => p.id === prodOf());
    $('#apSn', B).parentElement.hidden = noSn;
    if (noSn) { $('#apSnRes', B).innerHTML = st.order ? '' : '<small class="muted">Este producto no lleva número de serie.</small>'; st.serial = null; drawPick(); return; }
    const q = $('#apSn', B).value.trim().toUpperCase();
    const pid = prodOf(), drv = $('#apDrv', B).value;
    const base = `/api/serials?status=disponible&limit=20${pid ? '&product_id=' + pid : ''}`;
    const [mine, any] = await Promise.all([
      drv ? GET(`${base}&holder_id=${drv}${q ? '&q=' + encodeURIComponent(q) : ''}`).catch(() => ({ rows: [] })) : { rows: [] },
      q.length >= 2 || !drv ? GET(`${base}${q ? '&q=' + encodeURIComponent(q) : ''}`).catch(() => ({ rows: [] })) : { rows: [] },
    ]);
    const seen = new Set();
    const rows = [...mine.rows, ...any.rows].filter((x) => !seen.has(x.serial) && seen.add(x.serial));
    const dname = drv ? $('#apDrv', B).selectedOptions[0].text.split(' · ')[0] : '';
    $('#apSnRes', B).innerHTML = (drv && !mine.rows.length && !q ? `<small class="muted">${esc(dname)} no trae módems disponibles${pid ? ' de este producto' : ''}. Busca uno del almacén por su S/N.</small>` : '')
      + rows.slice(0, 20).map((x, i) => `<button type="button" class="btn sm block" data-aps="${i}" style="justify-content:space-between${st.serial?.serial === x.serial ? ';border-color:var(--ok);background:#dff3e4' : ''}"><span class="mono">${esc(x.serial)}</span><small class="muted">${esc(x.product_name || '')} · ${esc(where(x))}</small></button>`).join('')
      + (!rows.length && q.length >= 2 ? '<small class="muted">No hay módems disponibles con ese número.</small>' : '');
    $$('[data-aps]', B).forEach((b) => (b.onclick = () => { st.serial = rows[Number(b.dataset.aps)]; drawPick(); drawSerials(); }));
  }
  function drawPick() {
    const x = st.serial;
    const drv = $('#apDrv', B).value;
    $('#apSnPick', B).innerHTML = x ? `<small class="ok-txt">✓ Módem elegido: <b class="mono">${esc(x.serial)}</b> · ${esc(where(x))}</small>${drv && x.holder_id && String(x.holder_id) !== drv ? `<br><small style="color:var(--warn)">Ojo: este módem lo trae ${esc(x.holder_name)}, no el repartidor elegido.</small>` : ''} <button type="button" class="btn sm ghost" id="apSnX">Quitar</button>` : '';
    $('#apSnX', B)?.addEventListener('click', () => { st.serial = null; drawPick(); drawSerials(); });
  }
  let t2;
  $('#apSn', B).oninput = () => { clearTimeout(t2); t2 = setTimeout(drawSerials, 250); };
  $('#apDrv', B).onchange = () => { drawSerials(); drawPick(); };
  $('#apScan', B).onclick = () => openScanner({ title: 'Escanear S/N', onCode: async (code) => { $('#apSn', B).value = String(code).trim().toUpperCase(); await drawSerials(); return 'leído'; } });
  // --- Asignar: crea el pedido si hace falta, liga el módem y lo pasa a la ruta del repartidor
  $('#apGo', B).onclick = async (e) => {
    const btn = e.currentTarget;
    if (!st.c) return toast('Elige el cliente', 'bad');
    const drv = $('#apDrv', B).value, date = $('#apDate', B).value || today();
    if (!drv && !st.serial && st.order) return toast('Elige el repartidor o el módem a asignar', 'bad');
    btn.disabled = true;
    const done = [];
    try {
      let o = st.order;
      if (!o) {
        const pid = st.serial?.product_id || prodOf();
        const body = { customer_id: st.c.id, items: [{ product_id: pid, qty: 1 }], scheduled_date: date };
        try { o = await POST('/api/orders', body); }
        catch (er) {
          // ya se le entregó antes: el administrador puede confirmar que es un segundo equipo
          if (er.data?.code === 'telnor_delivered' && store.user.role === 'admin' && (await confirmDlg(`${er.message}. ¿Es un segundo equipo para el mismo cliente? Se creará otro pedido.`))) o = await POST('/api/orders', { ...body, second_unit: true });
          else throw er;
        }
        done.push(`pedido ${o.tracking_code} creado`);
      }
      if (st.serial) {
        const cur = (o.serials || []).filter((s) => s.status === 'asignado' && s.product_id === st.serial.product_id);
        if (cur.length && !cur.some((s) => s.serial === st.serial.serial)) await api('DELETE', `/api/orders/${o.id}/serials/${cur[0].id}`);
        await POST(`/api/orders/${o.id}/serials`, { serial: st.serial.serial });
        done.push(`módem ${st.serial.serial}`);
      }
      if (drv) {
        const r = await POST('/api/routes/assign', { driver_id: drv, date, order_ids: [o.id] });
        if (r.skipped?.length && !/ya lo tiene/.test(r.skipped[0].reason || '')) throw new Error(`No se pasó a la ruta: ${r.skipped[0].reason}`);
        done.push(`a la ruta de ${r.driver} (${date})`);
      }
      toast(`${o.tracking_code}: ${done.join(' · ')}`, 'ok');
      m.close(); render();
    } catch (er) { toast((done.length ? `Se hizo: ${done.join(' · ')}. Falló: ` : '') + er.message, 'bad'); btn.disabled = false; }
  };
  if (orderId) { const o = await GET('/api/orders/' + orderId).catch(() => null); if (o) await pickCustomer(o.customer_id, o.id); }
  else if (customerId) await pickCustomer(customerId);
  else $('#apQ', B).focus();
}

async function viewCustomers(v) {
  const q = new URLSearchParams(location.hash.split('?')[1] || '').get('q') || '';
  const offF = new URLSearchParams(location.hash.split('?')[1] || '').get('office_id') || '';
  const r = await GET(`/api/customers?limit=200000&q=${encodeURIComponent(q)}&office_id=${offF}`);
  const staffC = !driverMode();
  const offList = staffC ? await GET('/api/warehouses').catch(() => []) : [];
  const geoSt = staffC ? await GET('/api/customers/geocode').catch(() => null) : null;
  const pend = geoSt ? (geoSt.stats.pendiente || 0) : 0;
  const notFound = geoSt ? (geoSt.stats.no_encontrada || 0) : 0;
  v.innerHTML = topbar('Clientes', `${staffC ? `<button class="btn" id="impC">${icon('upload')} Importar Excel</button><button class="btn primary" id="apBtn">${icon('truck')} Asignar entrega</button><button class="btn" id="asgX">${icon('truck')} Asignar por Excel</button>${store.user.role === 'admin' ? `<button class="btn" id="bajaX" title="Excel por teléfono Telnor: corrige datos de clientes y aplica su estatus (baja, canceló el servicio, no requiere, reactivar…)">${icon('upload')} Ajustes por Excel</button>` : ''}` : ''}<button class="btn primary" id="newC">${icon('plus')} Registrar cliente</button>`) + `
  ${pend ? `<div class="info-bar">${icon('live')} Ubicando ${pend} domicilio(s) en el mapa… (≈1 por segundo; puedes seguir trabajando)</div>` : ''}
  ${notFound || r.rows.some((c) => geoChk(c.geo_quality)) ? `<div class="offline-bar row between"><span>${notFound ? `${notFound} domicilio(s) no se encontraron · ` : ''}${r.rows.filter((c) => geoChk(c.geo_quality)).length} ubicación(es) aproximada(s) por revisar: ábrelas y mueve el pin al domicilio, o espera a que el repartidor la confirme al entregar.</span><span class="row" style="gap:6px"><button class="btn sm" id="geoList">Ver y ubicar</button><button class="btn sm" id="geoRetry">Reintentar</button></span></div>` : ''}
  <div class="grid g-main">
    <div class="card"><form class="row" id="cq" style="margin-bottom:10px"><input name="q" value="${esc(q)}" placeholder="Nombre, teléfono, Telnor, domicilio, colonia, S/N o guía" class="grow" />${store.user.role === 'admin' && offList.length > 1 ? `<select name="office_id" style="max-width:190px"><option value="">Todas las oficinas</option>${offList.map((w) => `<option value="${w.id}" ${String(w.id) === offF ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>` : ''}<button class="btn">Buscar</button><small class="muted">${r.total} clientes</small></form>
      <div class="table-wrap"><table><thead><tr>${staffC ? '<th style="width:34px"><input type="checkbox" id="selAll" title="Seleccionar los que tienen pedidos abiertos" /></th>' : ''}<th>Nombre</th><th>Teléfonos</th><th>Dirección</th><th>Ventana</th><th class="r">Pedidos</th></tr></thead><tbody>
      ${r.rows.map((c) => `<tr class="click" data-id="${c.id}">${staffC ? `<td><input type="checkbox" data-sel="${c.id}" ${c.active_orders || store.user.role === 'admin' ? '' : 'disabled title="Sin pedidos activos"'} /></td>` : ''}<td><b>${esc(c.name)}</b>${originChip(c.origin)}${escChip(c.escalated_at)}${c.match_txt ? `<br><small class="mono" style="color:var(--ok)">${esc(c.match_txt)}</small>` : ''}${c.driver_name ? `<br><small class="muted">${icon('truck')} ${esc(c.driver_name)}</small>` : ''}${c.lat == null ? ` <span class="badge b-fallido">${c.geo_quality === 'no_encontrada' ? 'sin ubicación' : c.geo_quality ? 'sin GPS' : 'ubicando…'}</span>` : geoChk(c.geo_quality) ? ` <span class="chip warn" title="Ubicación aproximada: revísala">${GEO_Q[c.geo_quality][0]}</span>` : ''}</td><td>${c.phone ? `${icon('phone')} ${esc(c.phone)}` : ''}${c.phone_alt ? `<br><small class="muted">Adicional: ${esc(c.phone_alt)}</small>` : ''}${c.external_id ? `<br><small class="muted">Telnor: ${esc(c.external_id)}</small>` : ''}</td><td><small>${esc(c.address)} ${esc(c.zip || '')}</small></td><td class="num">${c.window_start ? `${c.window_start}–${c.window_end}` : '—'}</td><td class="r num">${c.orders_count}${c.last_status ? `<br>${badge(c.last_status)}` : ''}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="card"><h2>Mapa de clientes</h2><div id="cmapall" class="map tall"></div></div>
  </div>`;
  $('#cq').onsubmit = (e) => { e.preventDefault(); location.hash = `#/customers?q=${encodeURIComponent(e.target.q.value)}&office_id=${e.target.office_id?.value || ''}`; };
  $('#newC').onclick = () => customerForm(null, () => render());
  $('#impC')?.addEventListener('click', () => importCustomers());
  $('#asgX')?.addEventListener('click', () => excelAssign({ mode: 'driver' }));
  $('#apBtn')?.addEventListener('click', () => assignPanel());
  $('#bajaX')?.addEventListener('click', () => ajustesExcel());
  if (staffC) bulkAssign(v, 'customers');
  $('#geoList')?.addEventListener('click', () => unlocatedCustomers(new URLSearchParams(location.hash.split('?')[1] || '').get('office_id')));
  $('#geoRetry')?.addEventListener('click', async () => { await POST('/api/customers/geocode', { retry_failed: true }); toast('Reintentando…', 'ok'); setTimeout(render, 1500); });
  if (pend) setTimeout(() => { if (location.hash.startsWith('#/customers') && !(v.bulkPicked?.().length)) render(); }, 15000);
  $$('tr[data-id]', v).forEach((tr) => (tr.onclick = async () => customerForm(await GET('/api/customers/' + tr.dataset.id), () => render())));
  const map = makeMap($('#cmapall'));
  L.marker(depotLatLng(), { icon: depotIcon() }).addTo(map);
  const pts = r.rows.filter((c) => c.lat != null).map((c) => { const lyr = L.circleMarker([c.lat, c.lng], { radius: 6, color: geoChk(c.geo_quality) ? '#e5612a' : '#1d5a96', fillOpacity: 0.6 }).addTo(map);
    editableCustomerPin(map, lyr, { id: c.id, name: c.name, address: c.address, extra: geoChk(c.geo_quality) ? `<br><small style="color:#e5612a">Ubicación aproximada (${c.geo_quality})</small>` : '' }); return [c.lat, c.lng]; });
  if (pts.length) map.fitBounds(pts, { padding: [20, 20] });
}

// ================= Rutas =================
// Reporte de rutas y estatus por periodo (para revisar incidencias): resumen por repartidor, detalle y descarga a Excel
async function routesReport() {
  const drivers = await GET('/api/users?role=repartidor').catch(() => []);
  const list = (Array.isArray(drivers) ? drivers : drivers.rows || []).filter((u) => u.active !== 0).sort((a, b) => a.name.localeCompare(b.name));
  const first = new Date(Date.now() - 6 * 864e5).toLocaleDateString('en-CA');
  const m = modal('Rutas y estatus por periodo', `<div class="stack">
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><label class="f">Desde<input type="date" id="rrFrom" value="${first}" /></label><label class="f">Hasta<input type="date" id="rrTo" value="${today()}" /></label>
      <label class="f">Repartidor<select id="rrDrv"><option value="">Todos</option>${list.map((u) => `<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select></label>
      <div class="f" style="position:relative">Estatus<button type="button" class="btn" id="rrStBtn" style="min-width:190px;justify-content:space-between">Todos ▾</button><div id="rrSt" class="card" style="display:none;position:absolute;z-index:30;top:100%;left:0;min-width:300px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.18)"><small class="muted" style="display:block;margin:6px 0 2px;font-weight:700">Resultado de la visita</small><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="entregado" /> Entregado</label><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="fallido" /> No entregado</label><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="sin_visita" /> Sin visita (pendiente en ruta)</label><small class="muted" style="display:block;margin:6px 0 2px;font-weight:700">Cómo se registró</small><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="manual" /> Registro manual (por administración)</label><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="mostrador" /> Entrega en mostrador</label><small class="muted" style="display:block;margin:6px 0 2px;font-weight:700">Número de serie</small><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="sin_telmex" /> Entregados sin Telmex S/N (vacío, PROD ID u otro código)</label><small class="muted" style="display:block;margin:6px 0 2px;font-weight:700">Estatus actual del pedido</small><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="hoy_entregado" /> Hoy está entregado</label><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="hoy_fallido" /> Hoy está no entregado</label><label class="row" style="gap:6px;padding:2px 0;font-weight:400"><input type="checkbox" value="hoy_abierto" /> Hoy sigue abierto (pendiente, asignado o cargado)</label><div class="row" style="gap:6px;margin-top:8px;justify-content:flex-end"><button type="button" class="btn sm ghost" id="rrStClr">Quitar filtro</button><button type="button" class="btn sm primary" id="rrStOk">Aplicar</button></div></div></div>
      <button class="btn primary" id="rrGo">Ver</button><button class="btn" id="rrCsv">${icon('download')} Excel (CSV)</button></div>
    <small class="muted">Incluye cada visita registrada en el periodo (entregada o no, en ruta, manual o en mostrador) y las paradas de rutas del periodo que siguen sin visitarse.</small>
    <div id="rrOut"></div></div>`, { wide: true, footer: '<button class="btn primary" data-close>Cerrar</button>' });
  const qs = () => `from=${$('#rrFrom', m.el).value}&to=${$('#rrTo', m.el).value}&driver_id=${$('#rrDrv', m.el).value}&status=${stSel().join(',')}`;
  const stSel = () => $$('#rrSt input:checked', m.el).map((x) => x.value);
  const VB = { Entregado: 'ok', 'No entregado': 'bad', 'Sin visita': 'warn' };
  const show = async () => {
    $('#rrOut', m.el).innerHTML = '<p class="muted">Cargando…</p>';
    const r = await GET('/api/reports/routes?' + qs());
    $('#rrOut', m.el).innerHTML = `<div class="table-wrap"><table><thead><tr><th>Repartidor</th><th class="r">Entregados</th><th class="r">No entregados</th><th class="r">Sin visita</th><th class="r">Manuales</th></tr></thead><tbody>
      ${r.summary.map((s) => `<tr><td>${esc(s.driver)}</td><td class="r num">${s.entregados}</td><td class="r num">${s.no_entregados}</td><td class="r num">${s.sin_visita}</td><td class="r num">${s.manual}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Sin movimientos en el periodo</td></tr>'}</tbody></table></div>
      ${r.rows.length ? `<div class="table-wrap" style="max-height:46vh;margin-top:10px"><table><thead><tr><th>Fecha</th><th>Repartidor</th><th>Guía</th><th>Cliente</th><th>Visita</th><th>Motivo / recibió</th><th>Estatus</th><th></th></tr></thead><tbody>
        ${r.rows.map((x) => `<tr><td class="num">${esc(x.date)} ${esc(x.time)}</td><td>${esc(x.driver)}${x.route ? `<br><small class="muted">${esc(x.route)}${x.stop !== '' ? ' · parada ' + x.stop : ''}</small>` : ''}</td><td class="mono">${esc(x.tracking_code)}</td>
          <td>${esc(x.customer)}${x.telnor ? `<br><small class="mono">☎ Telnor ${esc(x.telnor)}</small>` : ''}<br><small class="muted">${esc(x.address)}</small>${x.serials ? `<br><small class="mono">S/N ${esc(x.serials)}</small>` : ''}</td><td><span class="chip ${VB[x.visit] || ''}">${esc(x.visit)}</span>${x.recorded && x.recorded !== 'En ruta' ? `<br><small class="muted">${esc(x.recorded)}</small>` : ''}</td>
          <td><small>${esc(x.reason || x.receiver)}${x.notes ? `<br><span class="muted">${esc(x.notes)}</span>` : ''}</small></td><td>${esc(x.status)}</td><td class="r" style="white-space:nowrap">${x.st !== 'cancelado' && (x.st !== 'entregado' || store.user.role === 'admin') ? `<button type="button" class="btn sm" data-rrst="${x.oid}" data-tc="${esc(x.tracking_code)}" data-cur="${x.st}" title="Cambiar el estatus del pedido">Estatus</button> ` : ''}<button type="button" class="btn sm" data-rrod="${x.oid}" title="Ver el pedido: producto, S/N, evidencias y edición">Producto</button></td></tr>`).join('')}</tbody></table></div>
        ${r.total > r.rows.length ? `<small class="muted">Se muestran ${r.rows.length} de ${r.total}; descarga el Excel para verlos todos.</small>` : ''}` : `<p class="muted" style="margin-top:10px">Ningún renglón con ese estatus en el periodo.</p>`}
      ${r.rows.length ? `<small class="muted">${fmtN(r.total)} renglón(es) en el detalle${stSel().length ? ' con el estatus elegido' : ''}.</small>` : ''}`;
  };
  $('#rrGo', m.el).onclick = () => show().catch((e) => toast(e.message, 'bad'));
  $('#rrDrv', m.el).onchange = () => show().catch((e) => toast(e.message, 'bad'));
  // estatus de selección múltiple
  const stBox = $('#rrSt', m.el);
  const stLabel = () => { const n = stSel(); $('#rrStBtn', m.el).textContent = (n.length ? n.length === 1 ? $(`#rrSt input[value="${n[0]}"]`, m.el).parentElement.textContent.trim() : `${n.length} estatus` : 'Todos') + ' ▾'; };
  $('#rrStBtn', m.el).onclick = () => (stBox.style.display = stBox.style.display === 'none' ? 'block' : 'none');
  $('#rrStOk', m.el).onclick = () => { stBox.style.display = 'none'; stLabel(); show().catch((e) => toast(e.message, 'bad')); };
  $('#rrStClr', m.el).onclick = () => { $$('#rrSt input', m.el).forEach((x) => (x.checked = false)); stBox.style.display = 'none'; stLabel(); show().catch((e) => toast(e.message, 'bad')); };
  // editar desde el renglón: al cerrar el pedido o el cambio de estatus, el reporte se actualiza
  let dirty = false;
  const refresh = () => { if (!document.body.contains(m.el)) return; if (dirty && [...document.querySelectorAll('.modal-bg')].pop() === m.el) { dirty = false; show().catch(() => {}); } };
  m.el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rrst],[data-rrod]');
    if (!b) return;
    dirty = true;
    if (b.dataset.rrod) return orderDetail(Number(b.dataset.rrod));
    statusPicker({ id: Number(b.dataset.rrst), tracking_code: b.dataset.tc, status: b.dataset.cur }, () => { dirty = true; refresh(); });
  });
  window.__modalClosed = refresh;
  $('#rrCsv', m.el).onclick = async () => {
    try {
      const res = await fetch('/api/reports/routes?format=csv&' + qs(), { headers: { Authorization: 'Bearer ' + store.token } });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'No se pudo generar el archivo');
      const blob = await res.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = (res.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/)?.[1] || 'rutas.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    } catch (e) { toast(e.message, 'bad'); }
  };
  show().catch((e) => toast(e.message, 'bad'));
}
async function viewRoutes(v) {
  const p = new URLSearchParams(location.hash.split('?')[1] || '');
  const date = p.get('date') || today();
  const aCity = p.get('city') || '', aOff = p.get('office_id') || '';
  const aFrom = p.get('pfrom') || '', aTo = p.get('pto') || '';
  const aGrp = p.get('agrp') === 'cp' ? 'cp' : 'geo';
  const aZip = (p.get('azip') || '').split(/[,\s]+/).filter(Boolean);
  const [routes, pend, drivers, pick, cities, offList] = await Promise.all([GET(`/api/routes?date=${date}`), GET(`/api/orders?status=pendiente&unrouted=1&limit=500`), GET('/api/users?role=repartidor'),
    GET(`/api/orders?status=pendiente,fallido&unrouted=1&sort=${aGrp}&limit=200000&city=${encodeURIComponent(aCity)}&office_id=${aOff}${aZip.map((z) => '&zip=' + z).join('')}${aFrom ? `&date=${aFrom}&date_to=${aTo || aFrom}` : ''}`),
    GET(`/api/dashboard/breakdown?office_id=${aOff}`).then((r) => r.city_list).catch(() => []), GET('/api/warehouses').catch(() => [])]);
  const pending = pend.rows.filter((o) => o.scheduled_date <= date);
  const totKm = routes.reduce((a, r) => a + (r.distance_km || 0), 0);
  const totOrig = routes.reduce((a, r) => a + (r.original_distance_km || 0), 0);
  v.innerHTML = topbar('Planificación de rutas', `<input type="date" id="rdate" value="${date}" style="width:auto" /><button class="btn" id="xlsAll" title="Descarga un Excel con lo asignado a cada repartidor en esta fecha">${icon('download')} Excel por repartidor</button><button class="btn" id="rrRep" title="Visitas y estatus de las rutas en un periodo, con descarga a Excel">${icon('chart')} Reporte por periodo</button><button class="btn" id="manual">${icon('route')} Ruta manual</button><button class="btn primary" id="auto">⚡ Auto-planificar (${pending.length})</button>`) + `
  <div class="grid g4">
    <div class="card kpi"><div class="label">Rutas</div><div class="value">${routes.length}</div><div class="sub">${routes.reduce((a, r) => a + r.stops, 0)} paradas</div></div>
    <div class="card kpi"><div class="label">Km planificados</div><div class="value">${fmtN(totKm, 1)}</div><div class="sub">vs ${fmtN(totOrig, 1)} km sin optimizar</div></div>
    <div class="card kpi"><div class="label">Ahorro por optimización</div><div class="value" style="color:var(--ok)">${totOrig ? fmtN(((totOrig - totKm) / totOrig) * 100, 1) + '%' : '—'}</div><div class="sub">${fmtN(totOrig - totKm, 1)} km menos</div></div>
    <div class="card kpi"><div class="label">Sin ruta</div><div class="value" style="color:${pending.length ? 'var(--warn)' : 'inherit'}">${pending.length}</div><div class="sub">pedidos pendientes</div></div>
  </div>
  <div class="grid g-main" style="margin-top:14px">
    <div class="card"><div class="row map-tools" style="margin-bottom:8px">
        <button class="btn sm" id="selLasso" title="Encierra con el dedo o el ratón las entregas que quieras">${icon('edit')} Dibujar zona</button>
        <button class="btn sm" id="selTap" title="Toca cada pin para agregarlo o quitarlo">${icon('check')} Tocar pines</button>
        <select id="selZip" style="width:auto;max-width:170px" title="Marca todos los pedidos sin ruta de un código postal"><option value="">📮 Por CP…</option></select>
        <input id="mapColQ" list="mapColList" placeholder="🏘️ Colonias… (Enter)" title="Escribe una o varias colonias separadas por coma y presiona Enter: se marcan todos sus pedidos sin ruta" style="width:auto;max-width:190px" autocomplete="off" /><datalist id="mapColList"></datalist>
        <button class="btn sm ghost" id="selClear" hidden>Quitar selección</button>
        <button class="btn sm ghost" id="mapFull" title="Mapa a pantalla completa">⛶</button>
        <small class="muted grow" id="selHint">Selecciona entregas en el mapa para asignarlas y optimizar su ruta.</small></div>
      <div id="rmap" class="map tall"></div>
      <div id="mapSelBar" class="bulk-bar" hidden></div><div class="legend" style="margin-top:8px">${routes.map((r, i) => `<span><i style="background:${ROUTE_COLORS[i % ROUTE_COLORS.length]}"></i>${esc(r.driver_name)}</span>`).join('')}<span><i style="background:#7b8a85"></i>Pendiente sin ruta</span></div></div>
    <div class="stack">${routes.map((r, i) => {
      const done = r.delivered + r.failed;
      return `<div class="card" style="border-left:5px solid ${ROUTE_COLORS[i % ROUTE_COLORS.length]}">
        <div class="row between"><b>${esc(r.driver_name || 'Sin repartidor')}</b>${badge(r.status)}</div>
        <div class="row" style="margin:6px 0;gap:14px"><small class="num">📦 ${r.stops} paradas</small><small class="num">🛣️ ${fmtN(r.distance_km, 1)} km</small><small class="num" ${r.est_minutes > (Number(SETTINGS.workday_minutes) || 540) ? `style="color:var(--bad);font-weight:700" title="Pasa del tiempo de ruta sugerido de ${fmtN((Number(SETTINGS.workday_minutes) || 540) / 60, 1)} h: reparte paradas con otro repartidor u otro día"` : ''}>⏱️ ${fmtN(r.est_minutes / 60, 1)} h${r.est_minutes > (Number(SETTINGS.workday_minutes) || 540) ? ' ⚠️' : ''}</small>${r.original_distance_km ? (() => { const sv = ((r.original_distance_km - r.distance_km) / r.original_distance_km) * 100; return sv >= 0.5 ? `<small class="num" style="color:var(--ok)" title="Ahorro contra el orden original">−${fmtN(sv, 0)}%</small>` : sv <= -0.5 ? `<small class="num" style="color:var(--warn)" title="Más km que el plan original: se agregaron o movieron paradas">+${fmtN(-sv, 0)}%</small>` : ''; })() : ''}</div>
        <div class="progress"><i style="width:${r.stops ? (r.delivered / r.stops) * 100 : 0}%;background:var(--ok)"></i><i style="width:${r.stops ? (r.failed / r.stops) * 100 : 0}%;background:var(--bad)"></i></div>
        <div class="row between" style="margin-top:8px"><small class="muted">${done}/${r.stops} visitadas · ${r.loaded} en vehículo</small><button class="btn sm" data-route="${r.id}">Ver detalle</button></div></div>`;
    }).join('') || '<div class="card empty">No hay rutas para esta fecha.<br>Usa <b>Auto-planificar</b> para repartir los pedidos entre tus repartidores.</div>'}</div>
  </div>
  <div class="card" id="asgCard" style="margin-top:14px">
    <div class="row between" style="margin-bottom:8px"><h3 style="margin:0">${icon('truck')} Asignar pedidos por ciudad y ubicación</h3><small class="muted">${pick.total} pedido(s) sin ruta (pendientes o fallidos${aFrom ? `, programados ${aFrom === (aTo || aFrom) ? 'el ' + aFrom : `del ${aFrom} al ${aTo}`}` : ', de cualquier fecha'})</small></div>
    <form class="row" id="afilt" style="margin-bottom:8px;flex-wrap:wrap">
      ${store.user.role === 'admin' && offList.length > 1 ? `<select name="office_id" style="max-width:200px"><option value="">Todas las oficinas</option>${offList.map((w) => `<option value="${w.id}" ${String(w.id) === aOff ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>` : ''}
      <select name="city" style="max-width:200px"><option value="">Todas las ciudades</option>${cities.map((c) => `<option ${c.toLowerCase() === aCity.toLowerCase() ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <label class="row" style="gap:4px" title="Fecha de entrega programada de los pedidos"><small class="muted">Programados del</small><input type="date" name="pfrom" value="${esc(aFrom)}" style="max-width:150px" /><small class="muted">al</small><input type="date" name="pto" value="${esc(aTo || aFrom)}" style="max-width:150px" /></label>
      <select name="agrp" style="max-width:200px" title="Cómo agrupar la lista"><option value="geo" ${aGrp === 'geo' ? 'selected' : ''}>Agrupar por colonia</option><option value="cp" ${aGrp === 'cp' ? 'selected' : ''}>Agrupar por código postal</option></select>
      <input name="azip" value="${esc(aZip.join(', '))}" placeholder="CP (uno o varios: 22000, 22010)" inputmode="numeric" style="max-width:230px" title="Solo estos códigos postales" />
      <button type="button" class="btn sm ghost" id="aDay" title="Solo los programados para la fecha de la planificación">Del día</button><button type="button" class="btn sm ghost" id="aAll">Todas las fechas</button>
      <button class="btn">Filtrar</button>
      <span class="bulk-sep"></span>
      <small class="muted">Marca un pedido y agrega los más cercanos:</small><input type="number" id="nearN" min="1" value="20" style="width:80px" /><button type="button" class="btn sm" id="nearGo">${icon('live')} Seleccionar N más cercanos</button>
    </form>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 6px">
      <label class="search grow" style="min-width:240px;max-width:460px">${icon('search')}<input type="search" id="aq" placeholder="Buscar colonia, cliente, calle, guía o CP…" autocomplete="off" /></label>
      <small class="muted" id="aqN"></small>
      <button type="button" class="btn sm primary" id="aqSel" hidden>Seleccionar</button>
      <button type="button" class="btn sm ghost" id="aqClr" hidden>Limpiar búsqueda</button>
      <button type="button" class="btn sm" id="colMulti" title="Marca los pedidos de varias colonias a la vez">🏘️ Elegir varias colonias</button>
    </div>
    <div id="colChips" class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:6px"></div>
    <small class="muted">Marca una ciudad completa, pedidos sueltos o los más cercanos y elige el repartidor en la barra de abajo. La ruta se ordena sola por el camino más corto; los marcados se resaltan en azul en el mapa.</small>
    <div class="table-wrap" style="max-height:520px;margin-top:8px"><table><thead><tr><th style="width:34px"><input type="checkbox" id="selAll" title="Seleccionar todos" /></th><th>#</th><th>Guía</th><th>Cliente</th><th>Colonia</th><th>Dirección</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>
    ${pick.rows.map((o, ix) => `${o.city_group && (ix === 0 || pick.rows[ix - 1].city_group !== o.city_group) ? `<tr class="grp-row" style="background:var(--bg-soft,#f3f6fa)"><td><input type="checkbox" data-citysel="${esc(o.city_group)}" title="Seleccionar toda la ciudad" /></td><td colspan="7"><b>${icon('live')} ${esc(o.city_group)}</b> <small class="muted">· ${pick.rows.filter((x) => x.city_group === o.city_group).length} pedidos, por ${aGrp === 'cp' ? 'código postal' : 'colonia'} y cercanía desde la oficina</small></td></tr>` : ''}${o.col_group && (ix === 0 || pick.rows[ix - 1].col_group !== o.col_group || pick.rows[ix - 1].city_group !== o.city_group) ? `<tr class="grp-row col-row"><td><input type="checkbox" data-colsel="${esc(o.col_group)}" data-colcity="${esc(o.city_group)}" title="Seleccionar ${aGrp === 'cp' ? 'todo el código postal' : 'toda la colonia'}" /></td><td colspan="7" style="padding-left:22px">${aGrp === 'cp' ? '📮' : icon('building')} <b>${esc(o.col_group)}</b> <small class="muted">· ${pick.rows.filter((x) => x.city_group === o.city_group && x.col_group === o.col_group).length} pedido(s)</small></td></tr>` : ''}<tr class="click" data-oid="${o.id}"><td><input type="checkbox" data-sel="${o.id}" data-city="${esc(o.city_group || '')}" data-col="${esc(o.col_group || '')}" data-lat="${o.lat ?? ''}" data-lng="${o.lng ?? ''}" /></td><td class="num muted">${o.geo_seq ?? '<span title="Sin ubicación en el mapa">—</span>'}</td><td><b>${esc(o.tracking_code)}</b> ${prioBadge(o)}</td><td>${esc(o.customer_name)}</td><td><small>${esc(o.customer_colonia || '')}</small>${o.customer_zip ? `<br><small class="muted mono">CP ${esc(o.customer_zip)}</small>` : ''}</td><td><small>${esc(o.address)}</small></td><td class="num">${esc(o.scheduled_date)}</td><td>${badge(o.status)}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">No hay pedidos sin ruta</td></tr>'}
    </tbody></table></div>
  </div>`;
  $('#rdate').onchange = (e) => (location.hash = `#/routes?date=${e.target.value}&city=${encodeURIComponent(aCity)}&office_id=${aOff}&pfrom=${aFrom}&pto=${aTo}&agrp=${aGrp}&azip=${encodeURIComponent(aZip.join(','))}`);
  $('#afilt').onsubmit = (e) => { e.preventDefault(); location.hash = `#/routes?date=${date}&${new URLSearchParams(new FormData(e.target))}`; };
  $('#afilt [name=agrp]').onchange = () => $('#afilt').requestSubmit();
  $('#aDay').onclick = () => { const f = $('#afilt'); f.pfrom.value = date; f.pto.value = date; f.requestSubmit(); };
  $('#aAll').onclick = () => { const f = $('#afilt'); f.pfrom.value = ''; f.pto.value = ''; f.requestSubmit(); };
  $('#xlsAll').onclick = () => exportAssignedExcel(date);
  $('#rrRep').onclick = () => routesReport().catch((e) => toast(e.message, 'bad'));
  const map = makeMap($('#rmap'));
  const all = [depotLatLng()];
  L.marker(depotLatLng(), { icon: depotIcon() }).addTo(map).bindPopup(esc(SETTINGS.depot_name));
  const dets = await Promise.all(routes.map((r) => GET('/api/routes/' + r.id)));
  const pinsSel = [];
  dets.forEach((d, i) => all.push(...drawRoute(map, d.stops, ROUTE_COLORS[i % ROUTE_COLORS.length], { depot: false, fit: false, onEdit: () => render(), collect: pinsSel })));
  // todos los pedidos sin ruta (pendientes o fallidos) como puntos ligeros: el mapa sigue rápido con miles
  const cv = L.canvas({ padding: 0.4 });
  const PEND_STYLE = (o) => ({ renderer: cv, radius: 6, weight: o.priority === 'alta' ? 3 : 1.5, color: o.priority === 'alta' ? '#c0392b' : o.status === 'fallido' ? '#e67e22' : '#46525e', fillColor: o.status === 'fallido' ? '#f5b041' : '#8795a1', fillOpacity: 0.9 });
  for (const o of pick.rows) if (o.lat != null && !pinsSel.some((p) => p.s.id === o.id)) {
    const mk = L.circleMarker([o.lat, o.lng], PEND_STYLE(o)).addTo(map)
      .bindPopup(`<b>${esc(o.customer_name)}</b><br>${esc(o.address || '')}${o.customer_zip ? ' · CP ' + esc(o.customer_zip) : ''}<br>${esc(o.tracking_code)} · ${o.status === 'fallido' ? 'no entregado, sin ruta' : 'sin ruta'}${o.priority === 'alta' ? ' · <b style="color:#c0392b">urgente</b>' : ''}<br><button class="btn sm" data-od="${o.id}">Ver pedido</button>`);
    mk.on('popupopen', (e) => e.popup.getElement().querySelector('[data-od]')?.addEventListener('click', () => { map.closePopup(); orderDetail(o.id); }));
    mk._base = PEND_STYLE(o);
    pinsSel.push({ s: o, mk });
    all.push([o.lat, o.lng]);
  }
  mapSelection(v, map, pinsSel, drivers, date, routes);
  // por CP: marca de un jalón los pedidos sin ruta de ese código postal
  const zips = new Map();
  for (const p of pinsSel) if (!p.s.route_id && p.s.customer_zip) { const z = String(p.s.customer_zip).replace(/\D/g, '').slice(0, 5); if (z) zips.set(z, (zips.get(z) || 0) + 1); }
  $('#selZip', v).insertAdjacentHTML('beforeend', [...zips.entries()].sort((a, b) => b[1] - a[1]).map(([z, n]) => `<option value="${z}">CP ${z} · ${n}</option>`).join(''));
  $('#mapFull', v).onclick = () => { $('#rmap', v).closest('.card').classList.toggle('map-full'); setTimeout(() => map.invalidateSize(), 50); };
  if (all.length > 1) map.fitBounds(all, { padding: [30, 30] });
  // Panel "Asignar por ciudad y ubicación": los marcados se ven en azul en el mapa, con su orden de cercanía
  const pickLayer = L.layerGroup().addTo(map);
  const pickById = new Map(pick.rows.map((r) => [r.id, r]));
  const syncPick = () => {
    pickLayer.clearLayers();
    const pts = $$('#asgCard [data-sel]', v).filter((x) => x.checked && x.dataset.lat).map((x) => {
      const o = pickById.get(Number(x.dataset.sel));
      L.marker([o.lat, o.lng], { icon: pinIcon(String(o.geo_seq ?? '•'), '#2563eb'), zIndexOffset: 500 }).addTo(pickLayer).bindPopup(`<b>${esc(o.customer_name)}</b><br>${esc(o.address || '')}<br>${esc(o.tracking_code)}`);
      return [o.lat, o.lng];
    });
    if (pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
  };
  bulkAssign(v, 'orders');
  geoPickWire($('#asgCard', v), syncPick);
  // Búsqueda rápida (colonia, cliente, calle, guía o CP) y selección por colonia: escribe, marca y asigna desde la barra de abajo
  const normQ = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const colOf = (o) => { const c = String(o.customer_colonia || o.col_group || '').trim(); return /^sin colonia|^(na|n\/a|s\/n|-)$/i.test(c) ? '' : c; };
  const qIdx = new Map(pick.rows.map((o) => [o.id, normQ([colOf(o), o.customer_name, o.address, o.tracking_code, o.customer_zip, o.city_group].join(' '))]));
  const pickTr = $$('#asgCard tr[data-oid]', v);
  const colCount = new Map();
  for (const o of pick.rows) { const c = colOf(o); if (c) { const k = normQ(c); const x = colCount.get(k) || { name: c, n: 0, ids: [] }; x.n++; x.ids.push(o.id); colCount.set(k, x); } }
  const pickChanged = () => { $('#asgCard [data-sel]', v)?.dispatchEvent(new Event('change')); };
  const checkIds = (ids, on = true) => { const set = new Set(ids); $$('#asgCard [data-sel]', v).forEach((cb) => { if (set.has(Number(cb.dataset.sel)) && !cb.disabled) cb.checked = on; }); pickChanged(); };
  const drawChips = (n) => {
    const list = [...colCount.values()].filter((c) => !n || normQ(c.name).includes(n)).sort((a, b) => b.n - a.n).slice(0, n ? 40 : 24);
    $('#colChips', v).innerHTML = list.length ? `<small class="muted" style="margin-right:2px">${n ? 'Colonias que coinciden' : 'Colonias con más pedidos'} (toca para marcarla completa):</small>` + list.map((c) => `<button type="button" class="btn sm" data-colq="${esc(normQ(c.name))}" title="Marcar los ${c.n} pedidos de ${esc(c.name)}">${esc(c.name)} <b>${c.n}</b></button>`).join('') : '';
  };
  const applyQ = () => {
    const n = normQ($('#aq', v).value).trim();
    const words = n.split(/\s+/).filter(Boolean);
    let c = 0;
    for (const tr of pickTr) { const ok = !words.length || words.every((w) => qIdx.get(Number(tr.dataset.oid))?.includes(w)); tr.hidden = !ok; if (ok) c++; }
    // encabezados de ciudad y colonia: se ocultan si no les queda ningún pedido visible
    for (const g of $$('#asgCard tr.grp-row', v)) {
      const isCol = g.classList.contains('col-row');
      let x = g.nextElementSibling, any = false;
      while (x && !(x.classList.contains('grp-row') && (isCol || !x.classList.contains('col-row')))) { if (x.dataset.oid && !x.hidden) { any = true; break; } x = x.nextElementSibling; }
      g.hidden = !!words.length && !any;
    }
    $('#aqN', v).textContent = words.length ? `${c} de ${pickTr.length} pedidos coinciden` : '';
    $('#aqSel', v).hidden = !words.length || !c;
    $('#aqSel', v).textContent = `Marcar los ${c}`;
    $('#aqClr', v).hidden = !words.length;
    drawChips(n);
  };
  let aqT;
  $('#aq', v).oninput = () => { clearTimeout(aqT); aqT = setTimeout(applyQ, 150); };
  $('#aq', v).onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); applyQ(); $('#aqSel', v).click(); } };
  $('#aqSel', v).onclick = () => { const ids = pickTr.filter((tr) => !tr.hidden).map((tr) => Number(tr.dataset.oid)); checkIds(ids); toast(`${ids.length} pedido(s) marcados: elige el repartidor en la barra de abajo`, 'ok'); };
  $('#aqClr', v).onclick = () => { $('#aq', v).value = ''; applyQ(); };
  $('#colChips', v).onclick = (e) => {
    const b = e.target.closest('[data-colq]');
    if (!b) return;
    const c = colCount.get(b.dataset.colq);
    const on = !c.ids.every((id) => $(`#asgCard [data-sel="${id}"]`, v)?.checked);
    checkIds(c.ids, on);
    b.classList.toggle('primary', on);
    toast(on ? `${c.name}: ${c.ids.length} pedido(s) marcados` : `${c.name}: desmarcada`, on ? 'ok' : '');
  };
  drawChips('');
  // varias colonias a la vez: lista con casillas, búsqueda y conteo; se marcan todos sus pedidos sin ruta
  $('#colMulti', v).onclick = () => {
    const all = [...colCount.entries()].sort((a, b) => b[1].n - a[1].n);
    const m = modal('Elegir varias colonias', `<div class="stack"><label class="search">${icon('search')}<input type="search" id="cmQ" placeholder="Filtrar colonias…" autocomplete="off" /></label>
      <div class="row between"><label class="row" style="gap:6px"><input type="checkbox" id="cmAll" /> Todas las que se ven</label><small class="muted" id="cmN"></small></div>
      <div id="cmList" style="max-height:52vh;overflow:auto;border:1px solid var(--border);border-radius:8px;padding:6px 10px">${all.map(([k, c]) => `<label class="row" style="gap:8px;padding:5px 0;border-bottom:1px solid var(--border)" data-cmk="${esc(k)}"><input type="checkbox" value="${esc(k)}" ${c.ids.every((id) => $(`#asgCard [data-sel="${id}"]`, v)?.checked) ? 'checked' : ''} /> <span class="grow">${esc(c.name)}</span><b class="num">${c.n}</b></label>`).join('')}</div></div>`,
      { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="cmGo">Marcar</button>' });
    const boxes = () => $$('#cmList input', m.el);
    const init = new Set(boxes().filter((b) => b.checked).map((b) => b.value));
    const count = () => { const ks = boxes().filter((b) => b.checked).map((b) => b.value); const n = ks.reduce((a, k) => a + colCount.get(k).n, 0); $('#cmN', m.el).textContent = `${ks.length} colonia(s) · ${n} pedido(s)`; $('#cmGo', m.el).textContent = n ? `Marcar ${n} pedido(s)` : 'Marcar'; };
    $('#cmQ', m.el).oninput = (e) => { const n = normQ(e.target.value).trim(); $$('[data-cmk]', m.el).forEach((l) => (l.hidden = !!n && !l.dataset.cmk.includes(n))); };
    $('#cmAll', m.el).onchange = (e) => { $$('[data-cmk]', m.el).filter((l) => !l.hidden).forEach((l) => ($('input', l).checked = e.target.checked)); count(); };
    $('#cmList', m.el).onchange = count;
    count();
    $('#cmGo', m.el).onclick = () => {
      const ks = boxes().filter((b) => b.checked).map((b) => b.value);
      const off = boxes().filter((b) => !b.checked && init.has(b.value)).flatMap((b) => colCount.get(b.value).ids);
      checkIds(off, false);
      const ids = ks.flatMap((k) => colCount.get(k).ids);
      checkIds(ids, true);
      $$('#colChips [data-colq]', v).forEach((b) => b.classList.toggle('primary', ks.includes(b.dataset.colq)));
      m.close();
      toast(ids.length ? `${ks.length} colonia(s), ${ids.length} pedido(s) marcados: elige el repartidor en la barra de abajo` : 'Sin colonias marcadas', ids.length ? 'ok' : '');
    };
  };
  // en el mapa: escribe la colonia y Enter = marca todos sus pedidos sin ruta (se ven en azul)
  const mq = $('#mapColQ', v);
  if (mq) {
    $('#mapColList', v).innerHTML = [...colCount.values()].sort((a, b) => b.n - a.n).map((c) => `<option value="${esc(c.name)}">${c.n} pedido(s)</option>`).join('');
    const go = () => {
      const parts = normQ(mq.value).split(',').map((x) => x.trim()).filter(Boolean);
      if (!parts.length) return;
      const n = parts.join(', ');
      const exact = parts.length === 1 ? colCount.get(parts[0]) : null;
      const ids = [...new Set(parts.flatMap((p) => colCount.get(p) ? colCount.get(p).ids : [...colCount.entries()].filter(([k]) => k.includes(p)).flatMap(([, c]) => c.ids)))];
      if (!ids.length) return toast('No hay pedidos sin ruta en esa colonia', 'bad');
      checkIds(ids);
      toast(`${ids.length} pedido(s) de ${exact ? exact.name : `colonias con "${mq.value}"`} marcados: elige el repartidor en la barra de abajo`, 'ok');
      mq.value = '';
    };
    mq.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
    mq.onchange = () => { if (colCount.has(normQ(mq.value).trim())) go(); };
  }
  $$('#asgCard [data-sel]', v).forEach((c) => c.addEventListener('change', syncPick));
  $('#selAll', v)?.addEventListener('change', syncPick);
  $$('#asgCard tr[data-oid]', v).forEach((tr) => (tr.onclick = () => orderDetail(tr.dataset.oid)));
  $$('[data-route]', v).forEach((b) => (b.onclick = () => routeDetail(b.dataset.route)));

  $('#auto').onclick = () => {
    if (!pending.length) return toast('No hay pedidos pendientes', 'bad');
    const m = modal('Auto-planificar rutas', `
      <p class="muted" style="margin-top:0">Se repartirán <b>${pending.length}</b> pedidos pendientes con la misma lógica de Pedidos: cada oficina con sus propios repartidores, por <b>ciudad y cercanía</b> desde la oficina (una zona compacta por repartidor, según su capacidad). Se agregan a la ruta del día de cada repartidor y se optimiza el camino (vecino más cercano + 2-opt, urgentes primero y ventanas horarias).</p>
      <div class="grid g3" style="gap:10px"><label class="f">Planificar para el día<input type="date" id="apDate" value="${date < today() ? today() : date}" min="${today()}" /></label>
        <label class="f">Días seguidos<input type="number" id="apDays" min="1" max="14" value="1" /><small class="muted">Lo que no quepa un día pasa al siguiente.</small></label>
        <label class="row" style="gap:6px;align-self:center"><input type="checkbox" id="apSun" checked /> Sin domingos</label></div>
      <fieldset style="margin-top:10px"><legend>Salida de cada ruta</legend>
        <label class="radio"><input type="radio" name="apStart" value="almacen" checked /> <span><b>Almacén de la ciudad</b><br><small class="muted">Zonas en orden de cercanía desde la oficina.</small></span></label>
        <label class="radio"><input type="radio" name="apStart" value="domicilio" /> <span><b>Domicilio de cada repartidor</b> 🏠<br><small class="muted">A cada uno le toca la zona más cercana a su casa y su ruta sale de ahí. Quien no tiene domicilio registrado sale del almacén.</small></span></label></fieldset>
      <h3 style="margin-top:14px">Repartidores disponibles</h3>
      ${drivers.filter((d) => d.active).map((d) => `<label class="row" style="padding:6px 0"><input type="checkbox" value="${d.id}" checked /> <span class="grow">${esc(d.name)} <small class="muted">${esc(d.vehicle || '')}</small>${d.home_lat != null ? ' <span title="Tiene domicilio registrado">🏠</span>' : ''}</span><small class="muted">cap. ${d.capacity}</small></label>`).join('')}
      <small class="muted">🏠 = domicilio registrado (se registra en Usuarios → el repartidor, o él mismo desde Mi perfil con su GPS).</small>`,
      { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="go">Generar rutas</button>' });
    $('#go', m.el).onclick = async () => {
      const ids = $$('input[type=checkbox][value]:checked', m.el).map((x) => Number(x.value)).filter(Boolean);
      if (!ids.length) return toast('Elige al menos un repartidor', 'bad');
      const start = $('input[name=apStart]:checked', m.el).value;
      const nDays = Math.min(14, Math.max(1, Number($('#apDays', m.el).value) || 1));
      // días a planificar (sin domingos si se pide)
      const days = []; let dd = new Date(($('#apDate', m.el).value || today()) + 'T12:00:00');
      while (days.length < nDays) { if (!($('#apSun', m.el).checked && dd.getDay() === 0)) days.push(dd.toLocaleDateString('en-CA')); dd.setDate(dd.getDate() + 1); }
      const btn = $('#go', m.el); btn.disabled = true;
      const res = [];
      try {
        for (const [i, d] of days.entries()) {
          btn.textContent = `Planificando ${i + 1} de ${days.length}…`;
          try { const r = await POST('/api/routes/auto', { date: d, driver_ids: ids, start }); res.push([d, r]); }
          catch (e) { if (/No hay pedidos pendientes/.test(e.message)) break; throw e; }
        }
        const rutas = res.reduce((a, [, r]) => a + r.created.length, 0), peds = res.reduce((a, [, r]) => a + r.created.reduce((x, c) => x + c.stops, 0), 0);
        const saved = res.reduce((a, [, r]) => a + r.created.reduce((x, c) => x + (c.original_distance_km - c.distance_km), 0), 0);
        const last = res[res.length - 1]?.[1];
        toast(res.length ? `${rutas} ruta(s) en ${res.length} día(s) (${res.map(([d]) => d.slice(5)).join(', ')}) · ${peds} pedidos · ${fmtN(saved, 1)} km ahorrados${last?.overflow.length ? ` · ${last.overflow.length} sin asignar (capacidad, sin ubicación o sin repartidor en su oficina)` : ''}` : 'No hay pedidos pendientes por rutear', res.length ? 'ok' : 'bad');
        m.close();
        if (res.length) { window.__routesDate = res[0][0]; location.hash = `#/routes?date=${res[0][0]}`; }
        render();
      } catch (e) { toast(e.message, 'bad'); btn.disabled = false; btn.textContent = 'Generar rutas'; }
    };
  };
  $('#manual').onclick = () => {
    const m = modal('Crear ruta manual', `
      <div class="grid g2"><label class="f">Repartidor<select id="mdrv">${drivers.filter((d) => d.active).map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
      <label class="f">Hora de salida<input type="time" id="mtime" value="${esc(SETTINGS.start_time || '09:00')}" /></label></div>
      <div class="row between" style="margin:12px 0 6px"><h3 style="margin:0">Pedidos pendientes</h3><label class="row"><input type="checkbox" id="mall" /> Todos</label></div>
      <div class="table-wrap" style="max-height:340px"><table><tbody>${pending.map((o) => `<tr><td style="width:30px"><input type="checkbox" value="${o.id}" class="mo" /></td><td><b>${esc(o.tracking_code)}</b> ${prioBadge(o)}<br><small>${esc(o.customer_name)} · ${esc(o.address)}</small></td></tr>`).join('') || '<tr><td class="muted">No hay pendientes</td></tr>'}</tbody></table></div>`,
      { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="mgo">Crear y optimizar</button>' });
    $('#mall', m.el).onchange = (e) => $$('.mo', m.el).forEach((x) => (x.checked = e.target.checked));
    $('#mgo', m.el).onclick = async () => {
      const ids = $$('.mo:checked', m.el).map((x) => Number(x.value));
      if (!ids.length) return toast('Selecciona pedidos', 'bad');
      try {
        const r = await POST('/api/routes', { driver_id: Number($('#mdrv', m.el).value), date, order_ids: ids, start_time: $('#mtime', m.el).value });
        toast(`Ruta creada: ${r.distance_km} km (${r.saving_pct}% menos que sin optimizar)`, 'ok'); m.close(); render();
      } catch (e) { toast(e.message, 'bad'); }
    };
  };
}

// Módems que trae el repartidor en su custodia, contra lo que le falta entregar en la ruta
async function driverModems(el, id, open, after) {
  if (!el || !id) return;
  let c; try { c = await GET(`/api/drivers/${id}/modems`); } catch { return; }
  if (!el.isConnected) return;
  const sn = c.items.reduce((a, x) => a + x.serials.length, 0), loose = c.total - sn, miss = open - c.total;
  el.innerHTML = `📡 Trae <b style="font-size:1.1em">${fmtN(c.total)}</b> módem${c.total === 1 ? '' : 's'} asignado${c.total === 1 ? '' : 's'}${sn && loose ? ` <small class="muted">(${sn} con S/N, ${loose} por cantidad)</small>` : ''}${c.total ? ' · <a href="#" class="dm-see">Ver</a>' : ''}
    ${open ? `<br><small style="color:${miss > 0 ? 'var(--bad)' : 'var(--ok)'}">${miss > 0 ? `Le falta${miss === 1 ? '' : 'n'} <b>${miss}</b> para sus ${open} pedidos por entregar de esta ruta` : `Alcanza para sus ${open} pedidos por entregar de esta ruta${miss < 0 ? ` (le sobran ${-miss})` : ''}`}</small>` : ''}`;
  $('.dm-see', el)?.addEventListener('click', (e) => { e.preventDefault(); custodyDetail(c, after); });
}
// Devolución de módems al desactivar, eliminar o después (persona inactiva que aún los debe).
// Resuelve { pending: n que siguen con la persona } o null si se canceló.
function modemReturn(u, cust, { title, intro = '', okText = 'Aceptar', allowPending = true, defer = false } = {}) {
  return new Promise((ok) => {
    let done = false;
    const items = cust.items.map((it) => ({ ...it, loose: it.qty - it.serials.length }));
    const m = modal(title, `<div class="stack">${intro ? `<p style="margin:0">${esc(intro)}</p>` : ''}
      <div style="padding:10px;border:1px solid var(--border,#e2e8f0);border-radius:10px"><b>📡 ${esc(u.name)} trae ${fmtN(cust.total)} módem${cust.total === 1 ? '' : 's'}</b>
        ${items.map((it) => `<br><small class="muted">${esc(it.name)}: ${it.qty}${it.serials.length && it.loose ? ` (${it.serials.length} con S/N, ${it.loose} por cantidad)` : it.serials.length ? ' con S/N' : ' por cantidad'}</small>`).join('')}</div>
      <b>Confirma que los regresa al almacén</b>
      <label class="row" style="gap:8px;flex-wrap:nowrap;cursor:pointer"><input type="radio" style="width:20px;height:20px;flex:none" name="mr" value="all" checked /> Sí, regresa ${cust.total === 1 ? 'el módem' : `los ${fmtN(cust.total)}`}: todo vuelve al almacén</label>
      <label class="row" style="gap:8px;flex-wrap:nowrap;cursor:pointer"><input type="radio" style="width:20px;height:20px;flex:none" name="mr" value="part" /> Regresó solo una parte</label>
      ${allowPending ? '<label class="row" style="gap:8px;flex-wrap:nowrap;cursor:pointer"><input type="radio" style="width:20px;height:20px;flex:none" name="mr" value="none" /> Todavía no los regresa (quedan pendientes a su nombre)</label>' : ''}
      <div id="mrPart" hidden style="padding-left:8px">${items.map((it, i) => `${it.loose ? `<label class="f">${esc(it.name)} por cantidad: ¿cuántos de ${it.loose}?<input type="number" min="0" max="${it.loose}" value="0" data-mq="${i}" /></label>` : ''}
        ${it.serials.length ? `<div style="margin-top:6px"><small><b>Marca los S/N que regresó</b></small><div style="max-height:220px;overflow:auto">${it.serials.map((s) => `<label class="row" style="gap:8px;padding:3px 0;flex-wrap:nowrap"><input type="checkbox" style="width:20px;height:20px;flex:none" data-ms="${esc(s.serial)}" /> <span class="mono">${esc(s.serial)}</span></label>`).join('')}</div></div>` : ''}`).join('')}</div></div>`,
      { footer: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="mrOk">${esc(okText)}</button>`, onClose: () => { if (!done) ok(null); } });
    $$('input[name=mr]', m.el).forEach((r) => (r.onchange = () => { $('#mrPart', m.el).hidden = r.value !== 'part'; }));
    $('#mrOk', m.el).onclick = async () => {
      const how = $('input[name=mr]:checked', m.el)?.value;
      if (!how) return toast('Indica si regresó los módems', 'bad');
      const sns = $$('[data-ms]:checked', m.el).map((x) => x.dataset.ms);
      const qty = $$('[data-mq]', m.el).map((x) => ({ product_id: items[x.dataset.mq].product_id, qty: Math.trunc(Number(x.value)) || 0, max: Number(x.max) })).filter((x) => x.qty);
      if (how === 'part') {
        if (qty.some((x) => x.qty < 0 || x.qty > x.max)) return toast('Revisa las cantidades', 'bad');
        if (!sns.length && !qty.length) return toast('Indica cuántos regresó', 'bad');
      }
      // todo regresa: se aplica junto con la baja, en un solo paso
      if (how === 'all' && defer) { done = true; m.close(); return ok({ all: true, back: 0, pending: 0 }); }
      const b = $('#mrOk', m.el); b.disabled = true;
      const reference = 'Devolución por baja';
      let back = 0;
      try {
        if (how === 'all') back += (await POST('/api/custody/return', { driver_id: u.id, all: true, reference })).returned;
        if (how === 'part') {
          if (sns.length) back += (await POST('/api/custody/return', { driver_id: u.id, serials: sns, reference })).returned;
          for (const q of qty) back += (await POST('/api/custody/return', { driver_id: u.id, product_id: q.product_id, qty: q.qty, reference })).returned;
        }
        done = true; m.close(); ok({ back, pending: Math.max(0, cust.total - back) });
      } catch (e) { toast(e.message, 'bad'); done = true; m.close(); ok(null); }
    };
  });
}
// Retroalimentación al repartidor con su antecedente (ventana de la ruta y Capital Humano)
async function driverFeedback(el, id, routeId = null) {
  if (!el || !id) return;
  let rows; try { rows = await GET(`/api/drivers/${id}/feedback`); } catch { return; }
  if (!el.isConnected) return;
  const cmp = (f) => {
    if (!f.before) return '';
    if (!f.after) return `Promedio 7 días antes: ${fmtN(f.before.avg, 1)} entregas/día`;
    const up = f.after.avg - f.before.avg;
    return `Promedio ${fmtN(f.before.avg, 1)} → <b style="color:${up > 0 ? 'var(--ok)' : up < 0 ? 'var(--bad)' : 'inherit'}">${fmtN(f.after.avg, 1)}</b> entregas/día (7 días antes y ${f.after.days} trabajado${f.after.days === 1 ? '' : 's'} después)`;
  };
  el.innerHTML = `<div style="margin-top:10px;padding:10px;border:1px solid var(--line,#e2e8f0);border-radius:10px"><b>📋 Retroalimentación</b> <small class="muted">${rows.length ? `${rows.length} en su antecedente` : 'sin antecedentes'}</small>
    <textarea class="fb-t" rows="3" maxlength="1000" style="width:100%;margin-top:6px" placeholder="Ej. Buen ritmo; empieza antes de las 9:00 para llegar a la meta…"></textarea>
    <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button type="button" class="btn sm primary" data-fb="0" title="Solo la ve la oficina">Guardar</button><button type="button" class="btn sm" data-fb="1" title="Se guarda y le llega a su chat de soporte en la app">Guardar y enviársela</button></div>
    <div style="max-height:260px;overflow:auto;margin-top:8px">${rows.map((f) => `<div style="padding:7px 0;border-top:1px solid var(--border,#e2e8f0)"><div class="row between" style="gap:6px"><small class="muted">${esc(f.at.slice(8, 10) + '/' + f.at.slice(5, 7) + '/' + f.at.slice(0, 4) + ' ' + f.at.slice(11))} · ${esc(f.by || '—')}${f.sent ? ' · enviada a su app' : ''}</small>${store.user.role === 'admin' ? `<button type="button" class="btn ghost sm" data-fbx="${f.id}" title="Borrar">${icon('x')}</button>` : ''}</div>
      <div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(f.body)}</div><small class="muted">${cmp(f)}</small></div>`).join('')}</div></div>`;
  $$('[data-fb]', el).forEach((b) => (b.onclick = async () => {
    const body = $('.fb-t', el).value.trim(); if (!body) return toast('Escribe la retroalimentación', 'bad');
    const send = b.dataset.fb === '1';
    $$('[data-fb]', el).forEach((x) => (x.disabled = true));
    try { await POST(`/api/drivers/${id}/feedback`, { body, send, route_id: routeId }); toast(send ? 'Guardada y enviada a su app' : 'Guardada en su antecedente', 'ok'); driverFeedback(el, id, routeId); }
    catch (e) { toast(e.message, 'bad'); $$('[data-fb]', el).forEach((x) => (x.disabled = false)); }
  }));
  $$('[data-fbx]', el).forEach((b) => (b.onclick = async () => {
    if (!(await confirmDlg('¿Borrar esta retroalimentación de su antecedente?'))) return;
    try { await api('DELETE', `/api/drivers/${id}/feedback/${b.dataset.fbx}`); driverFeedback(el, id, routeId); } catch (e) { toast(e.message, 'bad'); }
  }));
}
// Productividad por día del repartidor, con hora en que inicia y en que termina
async function driverDays(el, id) {
  if (!el || !id) return;
  let q; try { q = await GET(`/api/drivers/${id}/days?days=14`); } catch { return; }
  if (!el.isConnected) return;
  const D = q.days, past = D.filter((d) => d.date !== q.to), use = past.length ? past : D;
  const avg = (k) => use.reduce((a, d) => a + d[k], 0) / use.length;
  const mins = (k) => { const x = use.filter((d) => d[k]).map((d) => Number(d[k].slice(0, 2)) * 60 + Number(d[k].slice(3))); if (!x.length) return '—'; const t = Math.round(x.reduce((a, b) => a + b, 0) / x.length); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  const day = (d) => (d === q.to ? 'Hoy' : ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][new Date(d + 'T12:00:00').getDay()] + ' ' + d.slice(8) + '/' + d.slice(5, 7));
  el.innerHTML = `<div style="margin-top:10px;padding:10px;border:1px solid var(--line,#e2e8f0);border-radius:10px"><b>📊 Productividad por día</b> <small class="muted">últimos 14 días</small>
    ${D.length ? `<div style="margin:4px 0 6px"><small>Promedio${past.length ? ' (sin hoy)' : ''}: <b>${fmtN(avg('delivered'), 1)}</b> entregas · inicia <b>${mins('start')}</b> · termina <b>${mins('end')}</b></small></div>
    <div class="table-wrap" style="max-height:250px"><table class="rd-days"><thead><tr><th>Día</th><th class="r" title="Entregas">Entr.</th><th class="r" title="Visitas sin entrega">No</th><th class="r">Inicia</th><th class="r">Termina</th><th class="r" title="Visitas por hora">x hora</th></tr></thead><tbody>
    ${D.map((d) => `<tr${d.manual ? ` title="${d.manual} registrada(s) a mano por la oficina: no cuentan para el horario"` : ''}><td>${day(d.date)}</td><td class="r num"><b style="color:${d.delivered >= q.goal ? 'var(--ok)' : 'inherit'}">${d.delivered}</b></td><td class="r num">${d.failed || '—'}</td><td class="r num">${d.start || '—'}</td><td class="r num">${d.end || '—'}${d.date === q.to && d.end ? '*' : ''}</td><td class="r num">${d.per_hour != null ? fmtN(d.per_hour, 1) : '—'}</td></tr>`).join('')}</tbody></table></div>
    <small class="muted">Entr. = entregas · No = visitas sin entrega · x hora = visitas por hora. Inicia: al iniciar la ruta o en su primera visita. Termina: en su última visita${D.some((d) => d.date === q.to && d.end) ? ' (* última hasta ahora)' : ''}. En verde: llegó a la meta de ${q.goal}.</small>` : '<div><small class="muted">Sin visitas en estos días.</small></div>'}</div>`;
}
async function routeDetail(id) {
  const [r, drivers, onl] = await Promise.all([GET('/api/routes/' + id), GET('/api/users?role=repartidor'), GET('/api/calls/online').catch(() => ({ users: [] }))]);
  const rd = drivers.find((d) => d.id === r.driver_id);
  const rdOn = (onl.users || []).includes(r.driver_id);
  const rdTel = String(rd?.phone || '').replace(/[^\d+]/g, '');
  const rdWa = rdTel.replace(/\D/g, '').length === 10 ? '52' + rdTel.replace(/\D/g, '') : rdTel.replace(/\D/g, '');
  const late = r.stops.filter((s) => s.eta && s.window_end && s.eta > s.window_end).length;
  const m = modal(r.name, `
    <div class="grid g2">
      <div><div class="row" style="gap:6px;margin-bottom:6px;flex-wrap:wrap" id="selTools"><button type="button" class="btn sm" id="selPin" title="Toca los pines para marcarlos o desmarcarlos">👆 Seleccionar pines</button><button type="button" class="btn sm" id="selDraw" title="Dibuja con el dedo o el mouse alrededor de los pines">✏️ Dibujar zona</button><button type="button" class="btn sm ghost" id="selClr">Limpiar</button><small class="muted" id="selHint"></small></div>
        ${(() => { const n = r.stops.filter((x) => x.lat != null && geoChk(x.geo_quality) && ['asignado', 'cargado', 'fallido', 'pendiente'].includes(x.status)).length; return n ? `<div class="offline-bar" style="margin-bottom:6px">⚠ ${n} parada(s) con <b>ubicación aproximada</b> (pin con <b>!</b>: por código postal, colonia o calle). El repartidor la confirma al llegar. ${['admin', 'despachador'].includes(store.user.role) && !driverMode() ? '<button type="button" class="btn sm" id="geoImp">📍 Mejorar ubicaciones de esta ruta</button>' : ''}</div>` : ''; })()}
        <div id="rdmap" class="map"></div>
        <div class="grid g3" style="margin-top:10px">
          <div class="kpi"><div class="label">Distancia</div><div class="value" style="font-size:1.3rem">${fmtN(r.distance_km, 1)} km</div><div class="sub">sin optimizar ${fmtN(r.original_distance_km, 1)}</div></div>
          <div class="kpi"><div class="label">Duración est.</div><div class="value" style="font-size:1.3rem">${fmtN(r.est_minutes / 60, 1)} h</div><div class="sub">${r.stops.length} paradas</div></div>
          <div class="kpi"><div class="label">Fuera de ventana</div><div class="value" style="font-size:1.3rem;color:${late ? 'var(--bad)' : 'var(--ok)'}">${late}</div><div class="sub">paradas</div></div>
        </div>
        <div class="row" style="margin-top:10px;gap:6px;align-items:flex-end"><label class="f grow" style="margin:0">Fecha de la ruta<input type="date" id="rdate2" value="${esc(r.date)}" /></label><button class="btn" id="rdateGo" title="Mueve la ruta completa a otra fecha (si aún no tiene entregas)">📅 Cambiar fecha</button><button class="btn" id="rmoveOpen" title="Mueve a otro día solo lo que no se ha entregado, con el mismo repartidor">📦 Mover no entregados</button></div>
        ${rd ? `<div style="margin-top:10px;padding:10px;border:1px solid var(--line,#e2e8f0);border-radius:10px"><div class="row between" style="gap:6px"><b>${icon('truck')} ${esc(rd.name)}</b><small style="color:${rdOn ? 'var(--ok)' : 'var(--muted)'}">${rdOn ? '● app abierta' : '○ sin app abierta'}</small></div>
          <div style="margin-top:4px;line-height:1.7">${rd.phone ? `<a href="tel:${esc(rdTel)}">${icon('phone')} <b class="mono">${esc(fmtTel(rd.phone))}</b></a> · <a href="https://wa.me/${esc(rdWa)}" target="_blank" rel="noopener">${icon('chat')} WhatsApp</a>` : '<span class="muted">Sin teléfono registrado</span>'}<br>${rd.email ? `<a href="mailto:${esc(rd.email)}">${icon('mail')} ${esc(rd.email)}</a>` : '<span class="muted">Sin correo registrado</span>'}</div>
          <div id="rdMod" style="margin-top:6px"></div>
          <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" id="rdCall" ${rdOn ? '' : 'disabled title="No tiene la app abierta: llámale por teléfono"'}>📞 Llamar por la app</button><button type="button" class="btn sm" id="rdMeet">👥 Reunión</button></div></div>` : ''}
        <div id="rdDays"></div><div id="rdFb"></div>
        <label class="f" style="margin-top:10px">Reasignar repartidor<select id="rdrv">${drivers.map((d) => `<option value="${d.id}" ${d.id === r.driver_id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>
      </div>
      <div><div class="row" id="rmBar" style="gap:6px;margin-bottom:6px;flex-wrap:wrap;position:sticky;top:0;z-index:2;background:var(--card,#fff);padding:6px;border-radius:8px;box-shadow:0 1px 4px rgba(0,0,0,.12)" hidden><b id="rmN"></b><button class="btn sm bad" id="rmGo">${icon('x')} Quitar de la ruta</button>
        <select id="rmDrv" style="width:auto;max-width:180px"><option value="">Pasar a repartidor…</option>${drivers.filter((d) => d.id !== r.driver_id).map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select>
        <select id="rmSt" style="width:auto;max-width:160px"><option value="">Cambiar estado…</option><option value="pendiente">Pendiente (sale de la ruta)</option><option value="fallido">No entregado</option>${store.user.role === 'admin' ? '<option value="entregado">Entregado (manual)</option><option value="cancelado">Cancelado</option>' : ''}</select>
        <button class="btn sm ghost" id="rmNone">Desmarcar</button></div>
      <div class="table-wrap" style="max-height:520px"><table><thead><tr><th><input type="checkbox" id="rmAll" title="Marcar todos los pendientes" /></th><th>#</th><th>Cliente</th><th>ETA</th><th>Estado</th><th></th></tr></thead><tbody>
        ${r.stops.map((s) => `<tr><td>${['asignado', 'cargado'].includes(s.status) ? `<input type="checkbox" data-rms="${s.id}" />` : ''}</td><td class="num"><b>${s.stop_seq}</b><br><small class="muted">${s.leg_km ?? ''} km</small></td><td>${esc(s.customer_name)} ${s.priority === 'alta' ? '<span class="badge b-alta">!</span>' : ''}<br><small>${esc(s.address)}</small>${s.appointment_time ? `<br><small><b>⏰ ${esc(s.appointment_time)}</b> acordada</small>` : s.window_start ? `<br><small class="muted">Ventana ${s.window_start}–${s.window_end}</small>` : ''}</td><td class="num" style="${s.window_end && s.eta > s.window_end ? 'color:var(--bad)' : ''}">${esc(s.eta || '—')}</td><td>${badge(s.status)}</td>
          <td>${['asignado', 'cargado'].includes(s.status) ? `<button class="btn ghost sm" data-rm="${s.id}" title="Quitar este cliente de la ruta" style="color:var(--bad)">${icon('x')} Quitar</button>` : s.status === 'fallido' ? `<button class="btn ghost sm" data-react="${s.id}" title="El cliente sí lo quiere: regresa a la ruta" style="color:var(--ok)">↩ Sí lo quiere</button>` : ''}</td></tr>`).join('')}
      </tbody></table></div></div>
    </div>`, {
    wide: true,
    footer: `${r.closed_cancelled && store.user.role === 'admin' ? `<button class="btn" id="rreopen" title="Se cancelaron al cerrar esta ruta: vuelven a pendientes para otro repartidor">↩ Reabrir ${r.closed_cancelled} cancelado(s)</button>` : ''}${r.status !== 'completada' && r.stops.some((x) => ['asignado', 'cargado'].includes(x.status)) ? `<button class="btn bad" id="rclose" title="Reprogramar, liberar, pasar a otro repartidor o cancelar lo que falta">${icon('x')} Cerrar ruta</button>` : ''}${r.stops.some((x) => ['entregado', 'fallido'].includes(x.status)) ? '' : '<button class="btn bad" id="rdel">Eliminar ruta</button>'}<button class="btn" id="rxls">${icon('download')} Excel</button><button class="btn" id="ropt">Re-optimizar</button><a class="btn" target="_blank" href="${gmapsUrl(r.stops.filter((s) => ['asignado', 'cargado'].includes(s.status)))}">${icon('nav')} Google Maps</a><button class="btn primary" data-close>Cerrar</button>`,
    onClose: () => render(),
  });
  const map = makeMap($('#rdmap', m.el));
  const rdPins = [];
  drawRoute(map, r.stops, undefined, { depotLL: r.depot_lat != null ? [r.depot_lat, r.depot_lng] : null, onEdit: () => { m.el.remove(); routeDetail(r.id); }, collect: rdPins });
  if (r.last_lat) L.marker([r.last_lat, r.last_lng], { icon: truckIcon() }).addTo(map).bindPopup('Última posición ' + fmtDT(r.last_seen));
  $('#rdateGo', m.el).onclick = async () => {
    const d = $('#rdate2', m.el).value;
    if (!d || d === r.date) return toast('Elige otra fecha', 'bad');
    if (!(await confirmDlg(`¿Mover la ruta completa al ${new Date(d + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}? Si el repartidor ya tiene ruta ese día, se juntan y se reordena.`))) return;
    try { const o = await POST(`/api/routes/${r.id}/date`, { date: d }); toast(`Ruta movida al ${d}: ${o.assigned} pedido(s)`, 'ok'); m.close(); render(); }
    catch (er) { toast(er.message, 'bad'); }
  };
  // mover a otro día solo lo que no se ha entregado (mismo repartidor)
  $('#rmoveOpen', m.el).onclick = () => {
    const open = r.stops.filter((x) => ['asignado', 'cargado'].includes(x.status)).length;
    const fail = r.stops.filter((x) => x.status === 'fallido').length;
    if (!open && !fail) return toast('Esta ruta no tiene pedidos sin entregar', 'bad');
    const tom = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toLocaleDateString('en-CA'); })();
    const d0 = $('#rdate2', m.el).value && $('#rdate2', m.el).value !== r.date && $('#rdate2', m.el).value >= today() ? $('#rdate2', m.el).value : tom;
    const mm = modal('Mover lo no entregado a otro día', `<div class="stack"><p style="margin:0">Pasan a la ruta de <b>${esc(r.driver_name || 'el repartidor')}</b> del día que elijas (si ya tiene ruta ese día, se juntan y se reordena). Lo entregado se queda en esta ruta.</p>
      <label class="f">Nuevo día<input type="date" id="moD" value="${d0}" min="${today()}" /></label>
      <label class="row" style="gap:6px"><input type="checkbox" id="moO" ${open ? 'checked' : 'disabled'} /> Pendientes y en vehículo <b>(${open})</b></label>
      <label class="row" style="gap:6px"><input type="checkbox" id="moF" ${fail ? '' : 'disabled'} /> También los no entregados (visitados sin entrega) <b>(${fail})</b></label></div>`,
      { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="moGo">Mover</button>' });
    $('#moGo', mm.el).onclick = async (e) => {
      const btn = e.currentTarget;
      const d = $('#moD', mm.el).value;
      if (!d || d < today()) return toast('Elige hoy o una fecha futura', 'bad');
      if (!$('#moO', mm.el).checked && !$('#moF', mm.el).checked) return toast('Elige qué mover', 'bad');
      btn.disabled = true;
      try {
        const o = await POST(`/api/routes/${r.id}/move-open`, { date: d, include_open: $('#moO', mm.el).checked, include_failed: $('#moF', mm.el).checked });
        toast(`${o.assigned} pedido(s) movidos al ${d}${o.skipped?.length ? ` · ${o.skipped.length} no se movieron` : ''}`, o.skipped?.length ? '' : 'ok');
        mm.close(); m.close(); render();
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    };
  };
  $('#rdrv', m.el).onchange = async (e) => { await PUT('/api/routes/' + r.id, { driver_id: Number(e.target.value) }); toast('Repartidor reasignado', 'ok'); };
  driverDays($('#rdDays', m.el), r.driver_id);
  driverFeedback($('#rdFb', m.el), r.driver_id, r.id);
  driverModems($('#rdMod', m.el), r.driver_id, r.stops.filter((s) => ['asignado', 'cargado'].includes(s.status)).length, () => { m.close(); routeDetail(r.id); });
  $('#rdCall', m.el)?.addEventListener('click', () => callStart({ to: r.driver_id, label: rd.name }));
  $('#rdMeet', m.el)?.addEventListener('click', () => (CALLS.meet?.host ? POST(`/api/meetings/${CALLS.meet.id}/invite`, { user_ids: [r.driver_id] }).then(() => toast('Invitado a la reunión en curso', 'ok')).catch((e) => toast(e.message, 'bad')) : meetPicker({ preset: [r.driver_id] })));
  $('#rxls', m.el).onclick = () => exportAssignedExcel(r.date, r.driver_id);
  $('#ropt', m.el).onclick = async () => { const o = await POST(`/api/routes/${r.id}/optimize`); toast(`Re-optimizada: ${o.distance_km} km`, 'ok'); m.el.remove(); routeDetail(r.id); };
  const __drvs = drivers;
  $('#rclose', m.el)?.addEventListener('click', () => {
    const left = r.stops.filter((x) => ['asignado', 'cargado'].includes(x.status));
    const del = r.stops.filter((x) => x.status === 'entregado').length, fail = r.stops.filter((x) => x.status === 'fallido').length;
    const loaded = left.filter((x) => x.status === 'cargado').length;
    const tom = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toLocaleDateString('en-CA'); })();
    const d = modal('Cerrar ruta del día', `<form id="rcF" class="stack">
      <p style="margin:0">Se cierra la ruta de <b>${esc(r.driver_name || 'el repartidor')}</b> tal como está:</p>
      <ul style="margin:0"><li><b>${del}</b> entregados y <b>${fail}</b> no entregados quedan registrados.</li>
        <li><b>${left.length}</b> parada(s) sin visitar regresan a <b>pendientes</b>, sin repartidor.</li></ul>
      ${loaded ? `<div class="offline-bar">${loaded} paquete(s) ya estaban cargados en la unidad: recógelos o regístralos de vuelta en el almacén.</div>` : ''}
      <fieldset class="ch-line"><legend>¿Qué hacer con las ${left.length} sin visitar?</legend>
        <label class="row" style="gap:8px"><input type="radio" name="mode" value="re" checked /> <span class="grow">Reprogramar para</span><input type="date" name="date" value="${tom}" style="width:auto" /></label>
        <label class="row" style="gap:8px"><input type="radio" name="mode" value="keep" /> <span>Liberarlas <small class="muted">(quedan pendientes, sin repartidor, para asignarlas a quien elijas)</small></span></label>
        <label class="row" style="gap:8px"><input type="radio" name="mode" value="driver" /> <span class="grow">Pasarlas a</span><select name="driver_id" style="width:auto;max-width:190px"><option value="">Repartidor…</option>${(__drvs || []).filter((x) => x.id !== r.driver_id).map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>
        ${store.user.role === 'admin' ? `<label class="row" style="gap:8px"><input type="radio" name="mode" value="cancel" /> <span>Cancelarlas <small class="muted">(ya no se le entrega al cliente; pide motivo. Si el problema es del repartidor, usa Liberarlas o Pasarlas)</small></span></label>` : ''}
      </fieldset>
      <label class="f">Motivo (opcional)<input name="reason" placeholder="Ej. el repartidor se retiró por enfermedad" /></label>
    </form>`, { footer: '<button class="btn" data-close>Cancelar</button><button class="btn bad" id="rcGo">Cerrar ruta</button>' });
    $('#rcGo', d.el).onclick = async () => {
      const f = $('#rcF', d.el);
      const md = f.mode.value;
      if (md === 'driver' && !f.driver_id.value) return toast('Elige a quién pasarle las paradas', 'bad');
      if (md === 'cancel' && f.reason.value.trim().length < 5) { f.reason.focus(); return toast('Escribe por qué se cancelan. Si el problema es del repartidor, elige Liberarlas o Pasarlas a otro', 'bad'); }
      if (md === 'cancel' && !(await confirmDlg(`¿Cancelar ${left.length} pedido(s)? A esos clientes ya no se les entregará. El administrador puede reabrirlos desde esta misma ruta.`))) return;
      try {
        const x = await POST(`/api/routes/${r.id}/close`, { mode: md, driver_id: f.driver_id.value, date: md === 're' ? f.date.value : null, reason: f.reason.value });
        toast(md === 'driver' ? `${x.moved} parada(s) pasaron a la ruta de ${x.to} (${x.date})${x.skipped?.length ? ` · ${x.skipped.length} no se movieron` : ''}` : md === 'cancel' ? `${x.cancelled} pedido(s) cancelados` : `Ruta cerrada: ${x.delivered} entregados · ${x.returned} regresan a pendientes${x.date ? ' para el ' + x.date : ''}`, 'ok');
        d.close(); m.close(); render();
      } catch (er) { toast(er.message, 'bad'); }
    };
  });
  // pedidos cancelados al cerrar la ruta: el administrador los regresa a pendientes para asignarlos a otro repartidor
  $('#rreopen', m.el)?.addEventListener('click', () => {
    const hoy = new Date().toLocaleDateString('en-CA');
    const d = modal('Reabrir pedidos cancelados', `<form id="roF" class="stack">
      <p style="margin:0"><b>${r.closed_cancelled}</b> pedido(s) se cancelaron al cerrar la ruta de <b>${esc(r.driver_name || 'el repartidor')}</b>. Vuelven a <b>pendientes</b>, sin repartidor. No se incluyen clientes de baja ni los que ya tienen otro pedido.</p>
      <label class="f">Fecha de entrega<input type="date" name="date" value="${hoy}" min="${hoy}" /></label>
      <label class="row" style="gap:8px"><input type="checkbox" name="high" checked /> <span>En alta prioridad</span></label>
      <label class="f">Motivo *<input name="reason" value="Problema con el repartidor, el cliente sí lo requiere" maxlength="200" /></label>
    </form>`, { footer: '<button class="btn" data-close>Volver</button><button class="btn primary" id="roGo">Reabrir pedidos</button>' });
    $('#roF', d.el).onsubmit = (e) => { e.preventDefault(); $('#roGo', d.el).click(); };
    $('#roGo', d.el).onclick = async (e) => {
      const f = $('#roF', d.el);
      if (!f.reason.value.trim()) return toast('Escribe el motivo', 'bad');
      e.target.disabled = true;
      try {
        const x = await POST(`/api/routes/${r.id}/reopen-cancelled`, { date: f.date.value, high: f.high.checked, reason: f.reason.value });
        toast(`${x.reopened} pedido(s) vuelven a pendientes para el ${x.date}: ya los puedes asignar`, 'ok');
        d.close(); m.close(); render();
      } catch (er) { e.target.disabled = false; toast(er.message, 'bad'); }
    };
  });
  $('#rdel', m.el)?.addEventListener('click', async () => { if (!(await confirmDlg('¿Eliminar la ruta? Los pedidos regresarán a pendientes.'))) return; try { await api('DELETE', '/api/routes/' + r.id); toast('Ruta eliminada', 'ok'); m.close(); } catch (e) { toast(e.message, 'bad'); } });
  // quitar uno o varios clientes de la ruta
  const reopenRd = () => { m.el.remove(); routeDetail(r.id); };
  if ($('#geoImp', m.el)) $('#geoImp', m.el).onclick = async (e) => {
    e.target.disabled = true; e.target.textContent = 'Buscando domicilios…';
    try { const x = await POST(`/api/routes/${r.id}/geo-improve`, {}); toast(x.mejoradas ? `${x.mejoradas} de ${x.revisadas} ubicaciones mejoradas${x.mismo_domicilio ? ` (${x.mismo_domicilio} por domicilio ya confirmado)` : ''}` : `Se revisaron ${x.revisadas}: no se encontró una ubicación más precisa`, x.mejoradas ? 'ok' : ''); reopenRd(); }
    catch (er) { toast(er.message, 'bad'); e.target.disabled = false; e.target.textContent = '📍 Mejorar ubicaciones de esta ruta'; }
  };
  $$('[data-react]', m.el).forEach((b) => (b.onclick = () => reactivateOrder({ ...r.stops.find((x) => x.id === Number(b.dataset.react)), driver_id: r.driver_id }, reopenRd)));
  const rmSel = () => $$('[data-rms]', m.el).filter((c) => c.checked).map((c) => Number(c.dataset.rms));
  const pinOf = (id) => rdPins.find((p) => p.s.id === id);
  const paintPins = () => rdPins.forEach(({ s: st, mk }) => { const c = $(`[data-rms="${st.id}"]`, m.el); mk.getElement()?.classList.toggle('pin-sel', !!c?.checked); });
  const rmUpd = () => { const n = rmSel().length; $('#rmBar', m.el).hidden = !n; $('#rmN', m.el).textContent = `${n} marcado(s)`; paintPins(); };
  const setSel = (id, on) => { const c = $(`[data-rms="${id}"]`, m.el); if (c) c.checked = on ?? !c.checked; };
  $$('[data-rms]', m.el).forEach((c) => (c.onchange = rmUpd));
  $('#rmAll', m.el).onchange = (e) => { $$('[data-rms]', m.el).forEach((c) => (c.checked = e.target.checked)); rmUpd(); };
  $('#rmNone', m.el).onclick = () => { $$('[data-rms]', m.el).forEach((c) => (c.checked = false)); $('#rmAll', m.el).checked = false; rmUpd(); };
  $('#selClr', m.el).onclick = () => $('#rmNone', m.el).click();
  // pasar lo marcado a otro repartidor (a su ruta del mismo día)
  $('#rmDrv', m.el).onchange = async (e) => {
    const did = Number(e.target.value); if (!did) return;
    const ids = rmSel(); const name = e.target.selectedOptions[0].text;
    const d = r.date >= today() ? r.date : today();
    if (!(await confirmDlg(`¿Pasar ${ids.length} cliente(s) a la ruta de ${name} del ${d}?`))) { e.target.value = ''; return; }
    try {
      const x = await POST('/api/routes/assign', { driver_id: did, date: d, order_ids: ids });
      toast(`${x.assigned} pasaron a ${x.driver}${x.skipped.length ? ` · ${x.skipped.length} no se movieron (${x.skipped[0].reason})` : ''}`, x.skipped.length ? '' : 'ok');
      reopenRd();
    } catch (er) { toast(er.message, 'bad'); e.target.value = ''; }
  };
  $('#rmSt', m.el).onchange = (e) => { const st = e.target.value; e.target.value = ''; if (st) bulkStatus(st, 'orders', rmSel(), reopenRd); };
  // modos del mapa: tocar pines o dibujar zona
  let selMode = '';
  const setMode = (md) => {
    selMode = selMode === md ? '' : md;
    $('#selPin', m.el).classList.toggle('primary', selMode === 'pin');
    $('#selDraw', m.el).classList.toggle('primary', selMode === 'draw');
    $('#selHint', m.el).textContent = selMode === 'pin' ? 'Toca los pines para marcarlos' : selMode === 'draw' ? 'Dibuja alrededor de los pines que quieras marcar' : '';
    lassoMode(map, selMode === 'draw');
  };
  $('#selPin', m.el).onclick = () => setMode('pin');
  $('#selDraw', m.el).onclick = () => setMode('draw');
  rdPins.forEach(({ s: st, mk }) => mk.on('click', () => {
    if (selMode !== 'pin' || !['asignado', 'cargado'].includes(st.status)) return;
    setTimeout(() => mk.closePopup(), 0);
    setSel(st.id); rmUpd();
  }));
  // dibujar zona a mano alzada
  const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [yi, xi] = [poly[i].lat, poly[i].lng], [yj, xj] = [poly[j].lat, poly[j].lng]; if ((yi > pt.lat) !== (yj > pt.lat) && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi) c = !c; } return c; };
  let lasso = null, lassoPts = [];
  const mc = map.getContainer();
  const toLL = (ev) => map.mouseEventToLatLng(ev);
  mc.addEventListener('pointerdown', (ev) => {
    if (selMode !== 'draw' || !ev.isPrimary) return;
    ev.preventDefault(); ev.stopPropagation(); try { mc.setPointerCapture?.(ev.pointerId); } catch {}
    lassoPts = [toLL(ev)];
    lasso?.remove(); lasso = L.polyline(lassoPts, { color: '#ef7d2d', weight: 3, dashArray: '4 4' }).addTo(map);
  }, true);
  mc.addEventListener('pointermove', (ev) => { if (selMode !== 'draw' || !lassoPts.length) return; ev.preventDefault(); lassoPts.push(toLL(ev)); lasso.setLatLngs(lassoPts); }, true);
  const endLasso = () => {
    if (selMode !== 'draw' || lassoPts.length < 3) { lassoPts = []; return; }
    lasso.remove(); lasso = L.polygon(lassoPts, { color: '#ef7d2d', weight: 2, fillOpacity: 0.12 }).addTo(map);
    let n = 0;
    rdPins.forEach(({ s: st, mk }) => { if (['asignado', 'cargado'].includes(st.status) && inPoly(mk.getLatLng(), lassoPts)) { setSel(st.id, true); n++; } });
    lassoPts = []; rmUpd();
    toast(n ? `${n} cliente(s) marcados en la zona` : 'No hay paradas pendientes dentro de la zona', n ? 'ok' : '');
    const z = lasso; setTimeout(() => z.remove(), 2500);
  };
  mc.addEventListener('pointerup', endLasso, true);
  mc.addEventListener('pointercancel', endLasso, true);
  $('#rmGo', m.el).onclick = () => removeFromRoute(r, rmSel(), reopenRd);
  $$('[data-rm]', m.el).forEach((b) => (b.onclick = () => removeFromRoute(r, [Number(b.dataset.rm)], reopenRd)));
  // en el mapa: botón "Quitar de la ruta" en el globo de cada parada pendiente
  rdPins.forEach(({ s: st, mk }) => {
    if (!['asignado', 'cargado'].includes(st.status)) return;
    mk.on('popupopen', (e) => {
      const el = e.popup.getElement();
      if ($('[data-rmp]', el)) return;
      const row = $('.row', el) || el.querySelector('.leaflet-popup-content');
      row.insertAdjacentHTML('beforeend', `<button class="btn sm" data-rmp="1" style="color:var(--bad)">${icon('x')} Quitar de la ruta</button>`);
      $('[data-rmp]', el).onclick = () => { map.closePopup(); removeFromRoute(r, [st.id], reopenRd); };
    });
  });
}

// ================= Inventario =================
// ================= Cumplimiento (unidades, recurso confiable, checklist, prácticas médicas, certificado) =================
const DOC_STATE = { vigente: ['Vigente', 'ok'], por_vencer: ['Por vencer', 'warn'], vencido: ['Vencido', 'off'], sin_dato: ['Sin dato', ''] };
const docChip = (st) => `<span class="chip ${DOC_STATE[st]?.[1] || ''}">${DOC_STATE[st]?.[0] || esc(st)}</span>`;
const VTYPES = { moto: 'Motocicleta', auto: 'Automóvil', van: 'Van / camioneta', camion: 'Camión', refrigerada: 'Unidad refrigerada', bici: 'Bicicleta' };
const SHIP_TYPES = { general: 'General', medicamento: 'Medicamento', muestra: 'Muestra biológica', dispositivo: 'Dispositivo médico', refrigerado: 'Refrigerado (cadena de frío)' };
const TEMP_PRESETS = { '': ['Sin control', '', ''], amb: ['Ambiente controlado 15–25 °C', 15, 25], ref: ['Refrigerado 2–8 °C', 2, 8], cong: ['Congelado ≤ -15 °C', '', -15] };
const fmtD = (d) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const fmtRange = (a, b) => (a == null && b == null ? '' : a != null && b != null ? `${a} a ${b} °C` : a != null ? `≥ ${a} °C` : `≤ ${b} °C`);
// Documento (foto o PDF) a data URL, sin sello de fecha
function fileToDataURL(file) {
  return new Promise((ok, fail) => {
    if (file.type === 'application/pdf') {
      if (file.size > 8 * 1024 * 1024) return fail(new Error('El PDF es demasiado grande (máx. 8 MB)'));
      const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsDataURL(file); return;
    }
    if (!file.type.startsWith('image/')) return fail(new Error('Sube una foto o un PDF'));
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1800 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = fail; img.src = URL.createObjectURL(file);
  });
}
const docLink = (f, label = 'Ver documento') => (f ? `<a href="/uploads/${esc(f)}" target="_blank" rel="noopener" class="doc-link">${icon(String(f).endsWith('.pdf') ? 'sheet' : 'camera')} ${label}</a>` : '');
const docInput = (name, label, current) => `<label class="f">${label}<span class="row"><label class="btn sm">${icon('upload')} Subir foto o PDF<input type="file" accept="image/*,application/pdf" data-doc="${name}" hidden /></label><small class="muted" data-docname="${name}">${current ? docLink(current) : 'Sin archivo'}</small></span></label>`;
function wireDocs(root, files) {
  $$('[data-doc]', root).forEach((inp) => (inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try { files[inp.dataset.doc] = await fileToDataURL(f); $(`[data-docname="${inp.dataset.doc}"]`, root).textContent = `✅ ${f.name}`; }
    catch (e) { toast(e.message, 'bad'); }
  }));
}

function vehicleForm(v, drivers, done) {
  v = v || { type: 'van', active: 1 };
  const files = {};
  const m = modal(v.id ? `Unidad ${v.name}` : 'Nueva unidad', `<form id="vf" class="stack">
    <div class="grid g3"><label class="f">Nombre interno <b class="req">*</b><input name="name" required value="${esc(v.name)}" placeholder="Van 01" /></label>
      <label class="f">Placas <b class="req">*</b><input name="plates" required value="${esc(v.plates)}" style="text-transform:uppercase" /></label>
      <label class="f">Tipo<select name="type">${Object.entries(VTYPES).map(([k, l]) => `<option value="${k}" ${v.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <div class="grid g4"><label class="f">Marca<input name="brand" value="${esc(v.brand)}" /></label><label class="f">Modelo<input name="model" value="${esc(v.model)}" /></label>
      <label class="f">Año<input name="year" type="number" value="${esc(v.year)}" /></label><label class="f">Color<input name="color" value="${esc(v.color)}" /></label></div>
    <fieldset><legend>${icon('shield')} Seguro</legend><div class="grid g3">
      <label class="f">Aseguradora<input name="insurer" value="${esc(v.insurer)}" /></label><label class="f">Póliza<input name="policy_no" value="${esc(v.policy_no)}" /></label>
      <label class="f">Vigencia hasta<input name="insurance_expires" type="date" value="${esc(v.insurance_expires)}" /></label></div>${docInput('insurance_file', 'Póliza', v.insurance_file)}</fieldset>
    <fieldset><legend>${icon('sheet')} Tarjeta de circulación</legend><div class="grid g2"><label class="f">Número / folio<input name="circulation_card" value="${esc(v.circulation_card)}" /></label>${docInput('circulation_file', 'Documento', v.circulation_file)}</div></fieldset>
    <fieldset><legend>${icon('check')} Certificado de fumigación</legend><div class="grid g4">
      <label class="f">Fecha<input name="fumigation_date" type="date" value="${esc(v.fumigation_date)}" /></label><label class="f">Vigencia hasta<input name="fumigation_expires" type="date" value="${esc(v.fumigation_expires)}" /></label>
      <label class="f">Proveedor<input name="fumigation_provider" value="${esc(v.fumigation_provider)}" /></label><label class="f">No. de certificado<input name="fumigation_cert" value="${esc(v.fumigation_cert)}" /></label></div>${docInput('fumigation_file', 'Certificado', v.fumigation_file)}</fieldset>
    <fieldset><legend>${icon('info')} Temperatura</legend>
      <label class="row"><input type="checkbox" name="refrigerated" ${v.refrigerated ? 'checked' : ''} /> Unidad o caja refrigerada</label>
      <div class="grid g4"><label class="f">Mínima (°C)<input name="temp_min" type="number" step="0.1" value="${esc(v.temp_min)}" placeholder="2" /></label><label class="f">Máxima (°C)<input name="temp_max" type="number" step="0.1" value="${esc(v.temp_max)}" placeholder="8" /></label>
      <label class="f">Termómetro / registrador (ID)<input name="thermometer_id" value="${esc(v.thermometer_id)}" /></label><label class="f">Calibración vigente hasta<input name="thermometer_calibrated" type="date" value="${esc(v.thermometer_calibrated)}" /></label></div>${docInput('thermometer_file', 'Certificado de calibración', v.thermometer_file)}</fieldset>
    <div class="grid g3"><label class="row"><input type="checkbox" name="branded" ${v.branded ? 'checked' : ''} /> Unidad rotulada</label>
      <label class="f">Repartidor habitual<select name="driver_id"><option value="">—</option>${drivers.map((d) => `<option value="${d.id}" ${v.driver_id === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>
      <label class="row"><input type="checkbox" name="active" ${v.active ? 'checked' : ''} /> Activa</label></div>
    <label class="f">Notas<textarea name="notes">${esc(v.notes)}</textarea></label></form>`, { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="saveV">Guardar unidad</button>' });
  const f = $('#vf', m.el);
  wireDocs(f, files);
  $('#saveV', m.el).onclick = async () => {
    if (!f.reportValidity()) return;
    const b = { ...Object.fromEntries(new FormData(f)), ...files };
    for (const k of ['refrigerated', 'branded', 'active']) b[k] = f[k].checked;
    try { if (v.id) await PUT('/api/vehicles/' + v.id, b); else await POST('/api/vehicles', b); toast('Unidad guardada', 'ok'); m.close(); done?.(); }
    catch (e) { toast(e.message, 'bad'); }
  };
}
function personnelForm(p, vehicles, done) {
  const files = {};
  let trainings = (p.trainings || []).slice();
  const m = modal(`Recurso confiable · ${p.name}`, `<form id="pfc" class="stack">
    <fieldset><legend>${icon('shield')} Certificado de recurso confiable</legend>
      <div class="grid g3"><label class="f">Folio<input name="trusted_cert_folio" value="${esc(p.trusted_cert_folio)}" /></label>
        <label class="f">Emitido por<input name="trusted_cert_issuer" value="${esc(p.trusted_cert_issuer)}" placeholder="Empresa certificadora / autoridad" /></label>
        <label class="f">Vigente hasta<input name="trusted_cert_expires" type="date" value="${esc(p.trusted_cert_expires)}" /></label></div>
      ${docInput('trusted_cert_file', 'Certificado', p.trusted_cert_file)}</fieldset>
    <label class="f">Unidad asignada<select name="vehicle_id"><option value="">—</option>${vehicles.map((v) => `<option value="${v.id}" ${p.vehicle_id === v.id ? 'selected' : ''}>${esc(v.name)} · ${esc(v.plates)}</option>`).join('')}</select></label>
    <fieldset><legend>${icon('check')} Capacitaciones</legend><div id="trs" class="stack"></div>
      <button type="button" class="btn sm" id="addTr">${icon('plus')} Agregar capacitación</button>
      <small class="muted">Ej.: Manejo de medicamentos y cadena de frío, Manejo de muestras biológicas (UN3373), Primeros auxilios, Manejo defensivo.</small></fieldset></form>`,
  { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="saveP">Guardar</button>' });
  const f = $('#pfc', m.el);
  wireDocs(f, files);
  const drawTr = () => {
    $('#trs', m.el).innerHTML = trainings.map((t, i) => `<div class="grid g4 tr-row"><input placeholder="Capacitación" value="${esc(t.name)}" data-k="name" data-i="${i}" />
      <input type="date" value="${esc(t.date)}" data-k="date" data-i="${i}" title="Fecha" /><input type="date" value="${esc(t.expires)}" data-k="expires" data-i="${i}" title="Vigencia" />
      <button type="button" class="btn sm ghost" data-del="${i}">${icon('x')}</button></div>`).join('') || '<small class="muted">Sin capacitaciones registradas</small>';
  };
  drawTr();
  $('#trs', m.el).oninput = (e) => { const t = e.target; if (t.dataset.i != null) trainings[t.dataset.i][t.dataset.k] = t.value; };
  $('#trs', m.el).onclick = (e) => { const b = e.target.closest('[data-del]'); if (b) { trainings.splice(b.dataset.del, 1); drawTr(); } };
  $('#addTr', m.el).onclick = () => { trainings.push({ name: '', date: '', expires: '' }); drawTr(); };
  $('#saveP', m.el).onclick = async () => {
    try { await PUT(`/api/users/${p.id}/compliance`, { ...Object.fromEntries(new FormData(f)), ...files, trainings }); toast('Guardado', 'ok'); m.close(); done?.(); }
    catch (e) { toast(e.message, 'bad'); }
  };
}

async function viewCompliance(v) {
  const tab = new URLSearchParams(location.hash.split('?')[1] || '').get('tab') || 'resumen';
  const isAdmin = store.user.role === 'admin';
  const c = await GET('/api/compliance');
  const t = c.totals;
  const tabs = [['resumen', 'Resumen', 'dash'], ['unidades', 'Unidades', 'truck'], ['personal', 'Recurso confiable', 'users'], ['checklists', 'Checklists', 'check'],
    ['practicas', 'Prácticas médicas', 'shield'], ...(isAdmin ? [['empresa', 'Datos de la empresa', 'cog'], ['certificado', 'Certificado', 'sign']] : [])];
  v.innerHTML = topbar('Cumplimiento', '', 'Unidades con placas, seguro y fumigación; personal confiable; checklist diario y prácticas para empresas médicas.') +
    `<div class="tabs">${tabs.map(([k, l, i]) => `<a href="#/compliance?tab=${k}" class="${k === tab ? 'on' : ''}">${icon(i)} ${l}</a>`).join('')}</div><div id="ctab"></div>`;
  const box = $('#ctab');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '—');
  const reload = () => render();
  const drivers = c.personnel_full.filter((p) => p.role === 'repartidor' && p.active);

  if (tab === 'resumen') {
    box.innerHTML = `<div class="grid g4">
      <div class="card kpi"><div class="label">Unidades con seguro vigente</div><div class="value">${t.insured}/${t.vehicles}</div><div class="sub">${t.branded} rotuladas · ${t.refrigerated} refrigeradas</div></div>
      <div class="card kpi"><div class="label">Fumigación vigente</div><div class="value">${t.fumigated}/${t.vehicles}</div></div>
      <div class="card kpi"><div class="label">Repartidores recurso confiable</div><div class="value">${t.trusted}/${t.drivers}</div></div>
      <div class="card kpi"><div class="label">Checklists hoy</div><div class="value">${t.checks_today}</div><div class="sub">${t.checks_today_ok} aprobados · ${t.checks_30d} en 30 días (${pct(t.checks_passed_30d, t.checks_30d)} ok)</div></div></div>
    <div class="grid g2" style="margin-top:14px">
      <div class="card"><h2>Envíos médicos (90 días)</h2><dl class="kv"><dt>Entregados</dt><dd>${t.medical_deliveries_90d}</dd>
        <dt>Temperatura en rango</dt><dd>${t.temp_records ? `${t.temp_in_range}/${t.temp_records} (${pct(t.temp_in_range, t.temp_records)})` : 'Sin registros'}</dd>
        <dt>Sellos íntegros</dt><dd>${t.seal_records ? `${t.seal_ok}/${t.seal_records} (${pct(t.seal_ok, t.seal_records)})` : 'Sin registros'}</dd>
        <dt>Prácticas adoptadas</dt><dd>${c.practices.length} de ${c.med_practices.length}</dd></dl></div>
      <div class="card"><h2>Pendientes</h2>${c.alerts.length ? `<ul class="alert-list">${c.alerts.map((a) => `<li>${icon('info')} ${esc(a)}</li>`).join('')}</ul>` : `<p class="muted">${t.vehicles ? 'Todo en orden ✅' : 'Registra tus unidades para empezar.'}</p>`}</div></div>`;
  }

  if (tab === 'unidades') {
    const full = await GET('/api/vehicles');
    box.innerHTML = `<div class="card"><div class="row between" style="margin-bottom:10px"><h2 style="margin:0">Unidades</h2><button class="btn primary" id="newV">${icon('plus')} Nueva unidad</button></div>
      <div class="table-wrap"><table><thead><tr><th>Unidad</th><th>Placas</th><th>Seguro</th><th>Fumigación</th><th>Temp.</th><th>Rotulada</th><th>Repartidor</th></tr></thead><tbody>
      ${full.map((x) => `<tr class="click" data-v="${x.id}"><td><b>${esc(x.name)}</b><br><small class="muted">${esc(VTYPES[x.type] || x.type)} ${esc([x.brand, x.model, x.year].filter(Boolean).join(' '))}</small></td>
        <td class="mono">${esc(x.plates)}</td><td>${docChip(x.insurance_state)}<br><small class="muted">${esc(x.insurer || '')} ${x.insurance_expires ? '· ' + fmtD(x.insurance_expires) : ''}</small></td>
        <td>${docChip(x.fumigation_state)}<br><small class="muted">${x.fumigation_expires ? fmtD(x.fumigation_expires) : ''}</small></td>
        <td>${x.refrigerated ? `❄️ ${fmtRange(x.temp_min, x.temp_max)}` : '—'}</td><td>${x.branded ? '✅' : '—'}</td>
        <td>${esc(x.driver_name || '')}${x.active ? '' : ' <span class="chip off">Inactiva</span>'}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Sin unidades registradas</td></tr>'}
      </tbody></table></div></div>`;
    $('#newV').onclick = () => vehicleForm(null, drivers, reload);
    $$('[data-v]', box).forEach((tr) => (tr.onclick = () => vehicleForm(full.find((x) => x.id === Number(tr.dataset.v)), drivers, reload)));
  }

  if (tab === 'personal') {
    const vehicles = await GET('/api/vehicles');
    box.innerHTML = `<div class="card"><h2>Recurso confiable y capacitación</h2><div class="table-wrap"><table><thead><tr><th>Prestador</th><th>Certificado</th><th>Vigencia</th><th>Capacitaciones</th><th>Unidad</th></tr></thead><tbody>
      ${c.personnel_full.filter((p) => p.active).map((p) => `<tr class="click" data-p="${p.id}"><td>${avatar(p)} <b>${esc(p.name)}</b><br><small class="muted">${ROLE[p.role]}</small></td>
        <td>${p.trusted_cert_folio ? `<span class="mono">${esc(p.trusted_cert_folio)}</span><br><small class="muted">${esc(p.trusted_cert_issuer || '')}</small> ${docLink(p.trusted_cert_file, 'Ver')}` : '<small class="muted">Sin certificado</small>'}</td>
        <td>${docChip(p.trusted_state)}${p.trusted_cert_expires ? `<br><small class="muted">${fmtD(p.trusted_cert_expires)}</small>` : ''}</td>
        <td>${p.trainings.length ? p.trainings.map((x) => `<small>• ${esc(x.name)}</small>`).join('<br>') : '<small class="muted">—</small>'}</td>
        <td><small>${esc(vehicles.find((x) => x.id === p.vehicle_id)?.plates || '—')}</small></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Da de alta a tus repartidores en Usuarios</td></tr>'}
      </tbody></table></div></div>`;
    $$('[data-p]', box).forEach((tr) => (tr.onclick = () => personnelForm(c.personnel_full.find((x) => x.id === Number(tr.dataset.p)), vehicles, reload)));
  }

  if (tab === 'checklists') {
    const r = await GET('/api/vehicle-checks');
    box.innerHTML = `<div class="card"><h2>Checklists de unidad (30 días)</h2><div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Unidad</th><th>Repartidor</th><th>Resultado</th><th>Combustible</th><th>Temp.</th></tr></thead><tbody>
      ${r.rows.map((x, i) => `<tr class="click" data-i="${i}"><td>${fmtDT(x.created_at)}</td><td><b>${esc(x.vehicle_name)}</b> <span class="mono">${esc(x.plates)}</span></td><td>${esc(x.driver_name || '')}</td>
        <td>${x.passed ? '<span class="chip ok">Aprobado</span>' : '<span class="chip off">Con observaciones</span>'}</td><td>${esc(x.fuel || '—')}</td><td>${x.temp_c != null ? x.temp_c + ' °C' : '—'}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Aún no hay checklists. Los repartidores los llenan en su app antes de salir.</td></tr>'}
      </tbody></table></div></div>`;
    $$('[data-i]', box).forEach((tr) => (tr.onclick = () => {
      const x = r.rows[tr.dataset.i];
      modal(`Checklist · ${x.vehicle_name} ${x.plates}`, `<div class="stack"><div class="row between"><span>${fmtDT(x.created_at)} · ${esc(x.driver_name || '')}</span>${x.passed ? '<span class="chip ok">Aprobado</span>' : '<span class="chip off">Con observaciones</span>'}</div>
        <table><tbody>${r.items.map(([k, l]) => `<tr><td>${l}</td><td class="r">${{ ok: '✅ Sí', no: '❌ No', na: '— N/A' }[x.items[k]] || '—'}</td></tr>`).join('')}
        <tr><td>Combustible</td><td class="r">${esc(x.fuel || '—')}</td></tr>${x.odometer ? `<tr><td>Kilometraje</td><td class="r">${x.odometer}</td></tr>` : ''}${x.temp_c != null ? `<tr><td>Temperatura de la caja</td><td class="r">${x.temp_c} °C</td></tr>` : ''}</tbody></table>
        ${x.notes ? `<p><b>Comentarios:</b> ${esc(x.notes)}</p>` : ''}<div class="grid g2">${x.photo_path ? `<img class="evid-img" src="/uploads/${esc(x.photo_path)}" alt="Foto de la unidad" />` : ''}${x.signature_path ? `<img class="evid-img" src="/uploads/${esc(x.signature_path)}" alt="Firma" />` : ''}</div></div>`, { wide: true });
    }));
  }

  if (tab === 'practicas') {
    const s = await GET('/api/settings');
    let adopted = [];
    try { adopted = JSON.parse(s.medical_practices || '[]'); } catch {}
    box.innerHTML = `<div class="grid g-main"><form class="card stack" id="mpf"><h2>Prácticas para empresas médicas</h2>
      <p class="muted" style="margin:0">Marca las prácticas que tu empresa aplica. Aparecerán en el certificado.</p>
      ${c.med_practices.map(([k, l]) => `<label class="radio"><input type="checkbox" name="mp" value="${k}" ${adopted.includes(k) ? 'checked' : ''} ${isAdmin ? '' : 'disabled'} /> <span>${esc(l)}</span></label>`).join('')}
      <h3 style="margin-top:8px">En la operación</h3>
      <label class="switch"><input type="checkbox" name="compliance_in_delivery" ${s.compliance_in_delivery === '1' ? 'checked' : ''} ${isAdmin ? '' : 'disabled'} /><span></span><div><b>Rubro de cumplimiento en la entrega</b><br><small class="muted">Temperatura, sello y empaque al entregar (opcional en envíos generales, obligatorio en médicos con rango de temperatura o sello).</small></div></label>
      <label class="switch"><input type="checkbox" name="require_vehicle_check" ${s.require_vehicle_check === '1' ? 'checked' : ''} ${isAdmin ? '' : 'disabled'} /><span></span><div><b>Checklist de unidad obligatorio</b><br><small class="muted">El repartidor no puede cargar paquetes sin llenar el checklist del día.</small></div></label>
      ${isAdmin ? '<div><button class="btn primary">Guardar</button></div>' : ''}</form>
      <div class="card stack guide"><h2>Guía rápida para envíos médicos</h2>
        <p><b>Al crear el pedido</b> elige el tipo (medicamento, muestra biológica, dispositivo médico o refrigerado), el rango de temperatura y si lleva sello o precinto.</p>
        <p><b>Antes de salir</b> el repartidor llena el checklist: limpieza y desinfección, revisión mecánica, llantas, combustible, EPP, documentos y, en unidades refrigeradas, la temperatura de la caja.</p>
        <p><b>Al entregar</b> registra la temperatura, revisa que el sello y el empaque estén íntegros y entrega solo a la persona autorizada con identificación. Si algo falla, la app exige describir la incidencia.</p>
        <p><b>Rangos de referencia:</b> refrigerado 2–8 °C, ambiente controlado 15–25 °C, congelado −15 °C o menos. Usa siempre el rango que indique el fabricante o tu cliente.</p>
        <p><b>Muestras biológicas:</b> triple embalaje (recipiente primario hermético, secundario y exterior rígido) con la etiqueta UN3373 cuando aplique.</p>
        <p class="muted"><small>Referencias de consulta: NOM-059-SSA1 y Suplemento para Establecimientos de la FEUM (buenas prácticas de almacenamiento y distribución), guía modelo de la OMS para almacenamiento y transporte de productos sensibles a la temperatura e instrucciones ONU/IATA para UN3373. Confirma los requisitos aplicables con tu responsable sanitario.</small></p></div></div>`;
    if (isAdmin) $('#mpf').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      SETTINGS = await PUT('/api/settings', { medical_practices: JSON.stringify($$('input[name=mp]:checked', f).map((x) => x.value)), compliance_in_delivery: f.compliance_in_delivery.checked ? '1' : '0', require_vehicle_check: f.require_vehicle_check.checked ? '1' : '0' });
      toast('Guardado', 'ok');
    };
  }

  if (tab === 'empresa' && isAdmin) {
    const s = await GET('/api/settings');
    box.innerHTML = `<form class="card stack" id="cf2" style="max-width:860px"><h2>Datos de la empresa para el certificado</h2>
      <div class="grid g2"><label class="f">Razón social<input name="company_legal_name" value="${esc(s.company_legal_name)}" /></label><label class="f">RFC<input name="company_rfc" value="${esc(s.company_rfc)}" style="text-transform:uppercase" /></label></div>
      <label class="f">Domicilio<input name="company_address" value="${esc(s.company_address)}" /></label>
      <div class="grid g2"><label class="f">Teléfono<input name="company_phone" value="${esc(s.company_phone)}" /></label><label class="f">Correo<input name="company_email" type="email" value="${esc(s.company_email)}" /></label></div>
      <div class="grid g2"><label class="f">Responsable que firma<input name="company_responsible" value="${esc(s.company_responsible)}" /></label><label class="f">Cargo<input name="company_responsible_title" value="${esc(s.company_responsible_title)}" /></label></div>
      <div class="grid g2"><label class="f">Licencia sanitaria / aviso de funcionamiento (si aplica)<input name="company_sanitary_license" value="${esc(s.company_sanitary_license)}" /></label>
        <label class="f">Vigencia del certificado (días)<input name="cert_validity_days" type="number" min="7" max="365" value="${esc(s.cert_validity_days)}" /></label></div>
      <div><button class="btn primary">Guardar</button></div></form>`;
    $('#cf2').onsubmit = async (e) => { e.preventDefault(); SETTINGS = await PUT('/api/settings', Object.fromEntries(new FormData(e.target))); toast('Datos guardados', 'ok'); };
  }

  if (tab === 'certificado' && isAdmin) {
    const list = await GET('/api/certificates');
    box.innerHTML = `<div class="grid g-main"><div class="card stack"><h2>Generar certificado de la empresa</h2>
      <p class="muted" style="margin:0">Se genera con los datos actuales: unidades con placas, seguro y fumigación, personal confiable, checklists, cadena de frío y prácticas adoptadas. Lleva folio y un QR para que tu cliente verifique que está vigente.</p>
      <label class="f">Dirigido a (opcional)<input id="cTo" placeholder="Ej. Laboratorios XYZ, S.A. de C.V." /></label>
      <label class="f">Alcance del servicio (opcional)<textarea id="cScope" rows="2" placeholder="Ej. Recolección y entrega de medicamentos y muestras biológicas en Tijuana y zona metropolitana"></textarea></label>
      ${c.alerts.length ? `<div class="offline-bar">${c.alerts.length} pendiente(s): ${esc(c.alerts.slice(0, 2).join('; '))}${c.alerts.length > 2 ? '…' : ''}. Quedarán reflejados en el certificado.</div>` : ''}
      <div><button class="btn primary" id="genC">${icon('sign')} Generar certificado</button></div></div>
      <div class="card"><h2>Emitidos</h2>${list.map((x) => {
        const st = x.revoked ? ['Revocado', 'off'] : Date.parse(x.valid_until + 'T23:59:59') < Date.now() ? ['Vencido', 'off'] : ['Vigente', 'ok'];
        return `<div class="cert-row"><div><b class="mono">${esc(x.folio)}</b> <span class="chip ${st[1]}">${st[0]}</span><br><small class="muted">${fmtDT(x.issued_at)} · vence ${fmtD(x.valid_until)}${x.data.addressed_to ? ' · ' + esc(x.data.addressed_to) : ''}</small></div>
          <div class="row"><button class="btn sm" data-print="${x.id}">${icon('print')} Ver / imprimir</button>${x.revoked ? '' : `<button class="btn sm bad" data-rev="${x.id}">Revocar</button>`}</div></div>`;
      }).join('') || '<p class="muted">Aún no se emite ninguno.</p>'}</div></div>`;
    $('#genC').onclick = async () => {
      try { const r = await POST('/api/certificates', { addressed_to: $('#cTo').value, scope: $('#cScope').value }); toast(`Certificado ${r.folio} emitido`, 'ok'); await render(); const l2 = await GET('/api/certificates'); openCertificate(l2.find((x) => x.id === r.id)); }
      catch (e) { toast(e.message, 'bad'); }
    };
    $$('[data-print]', box).forEach((b) => (b.onclick = () => openCertificate(list.find((x) => x.id === Number(b.dataset.print)))));
    $$('[data-rev]', box).forEach((b) => (b.onclick = async () => { if (await confirmDlg('¿Revocar este certificado? Al escanear su QR aparecerá como revocado.')) { await POST(`/api/certificates/${b.dataset.rev}/revoke`); toast('Revocado', 'ok'); render(); } }));
  }
}

async function openCertificate(x) {
  const d = x.data;
  const t = d.totals;
  const co = d.company;
  const qr = await GET(`/api/certificates/${x.id}/qr`).catch(() => null);
  const yes = (b) => (b ? '✔' : '✘');
  const m = modal(`Certificado ${x.folio}`, `<div class="certificate" id="certDoc">
    <div class="cert-head">${logo()}<div class="r"><small>Folio</small><b class="mono">${esc(x.folio)}</b><small>Emitido ${fmtDT(x.issued_at)}</small><small>Vigente hasta <b>${fmtD(x.valid_until)}</b></small></div></div>
    <h1 class="cert-title">Certificado de Cumplimiento Operativo</h1>
    <p class="cert-sub">Constancia que emite <b>${esc(co.legal_name || co.name)}</b>${co.rfc ? ` (RFC ${esc(co.rfc)})` : ''} con base en los registros de su sistema de gestión de entregas${d.addressed_to ? `, a solicitud de <b>${esc(d.addressed_to)}</b>` : ''}.</p>
    ${d.scope ? `<p><b>Alcance del servicio:</b> ${esc(d.scope)}</p>` : ''}
    <div class="cert-kpis"><div><b>${t.insured}/${t.vehicles}</b><small>unidades con placas y seguro vigente</small></div><div><b>${t.fumigated}/${t.vehicles}</b><small>con fumigación vigente</small></div>
      <div><b>${t.trusted}/${t.drivers}</b><small>repartidores recurso confiable</small></div><div><b>${t.checks_30d}</b><small>checklists de unidad en 30 días (${t.checks_30d ? Math.round((t.checks_passed_30d / t.checks_30d) * 100) : 0}% aprobados)</small></div></div>
    <h3>Unidades</h3><table class="cert-table"><thead><tr><th>Unidad</th><th>Placas</th><th>Seguro</th><th>Fumigación</th><th>Rotulada</th><th>Temperatura</th></tr></thead><tbody>
      ${d.vehicles.map((v) => `<tr><td>${esc(v.name)}<br><small>${esc([VTYPES[v.type], v.brand, v.model, v.year].filter(Boolean).join(' '))}</small></td><td class="mono">${esc(v.plates)}</td>
        <td>${esc(v.insurer || '—')}${v.policy_no ? `<br><small>Póliza ${esc(v.policy_no)}</small>` : ''}<br><small>${DOC_STATE[v.insurance_state][0]}${v.insurance_expires ? ' · ' + fmtD(v.insurance_expires) : ''}</small></td>
        <td>${esc(v.fumigation_provider || '—')}${v.fumigation_cert ? `<br><small>Cert. ${esc(v.fumigation_cert)}</small>` : ''}<br><small>${DOC_STATE[v.fumigation_state][0]}${v.fumigation_expires ? ' · ' + fmtD(v.fumigation_expires) : ''}</small></td>
        <td class="c">${yes(v.branded)}</td><td>${v.refrigerated ? `Refrigerada ${fmtRange(v.temp_min, v.temp_max)}${v.thermometer_id ? `<br><small>Termómetro ${esc(v.thermometer_id)}${v.thermometer_calibrated ? ' · calibrado a ' + fmtD(v.thermometer_calibrated) : ''}</small>` : ''}` : 'Ambiente'}</td></tr>`).join('')}</tbody></table>
    <h3>Personal</h3><table class="cert-table"><thead><tr><th>Prestador</th><th>Recurso confiable</th><th>Capacitación</th></tr></thead><tbody>
      ${d.personnel.map((p) => `<tr><td>${esc(p.name)}<br><small>${ROLE[p.role]}</small></td><td>${p.trusted_cert_folio ? `Folio ${esc(p.trusted_cert_folio)}${p.trusted_cert_issuer ? ' · ' + esc(p.trusted_cert_issuer) : ''}<br><small>${DOC_STATE[p.trusted_state][0]}${p.trusted_cert_expires ? ' · ' + fmtD(p.trusted_cert_expires) : ''}</small>` : '<small>Sin certificado</small>'}</td>
        <td><small>${p.trainings.map((x) => esc(x.name)).join(', ') || '—'}</small></td></tr>`).join('') || '<tr><td colspan="3">—</td></tr>'}</tbody></table>
    <h3>Prácticas aplicadas</h3>${d.practices.length ? `<ul class="cert-list">${d.practices.map((p) => `<li>${esc(p.label)}</li>`).join('')}</ul>` : '<p>—</p>'}
    ${t.medical_deliveries_90d ? `<p><b>Envíos médicos (últimos 90 días):</b> ${t.medical_deliveries_90d} entregados; temperatura en rango ${t.temp_in_range}/${t.temp_records}; sellos íntegros ${t.seal_ok}/${t.seal_records}.</p>` : ''}
    <div class="cert-foot"><div class="cert-sign"><div class="line"></div><b>${esc(co.responsible || '')}</b><small>${esc(co.responsible_title || '')}</small><small>${esc(co.legal_name || co.name)}</small></div>
      <div class="cert-qr">${qr?.qr ? `<img src="${qr.qr}" alt="QR de verificación" />` : ''}<small>Verifica su vigencia escaneando el código</small></div></div>
    <p class="cert-legal">${esc(co.address || '')}${co.phone ? ' · ' + esc(co.phone) : ''}${co.email ? ' · ' + esc(co.email) : ''}${co.sanitary_license ? ` · Licencia/aviso sanitario: ${esc(co.sanitary_license)}` : ''}<br>
      Documento emitido por la empresa como autodeclaración con base en sus registros internos a la fecha de emisión; no sustituye certificaciones o permisos otorgados por autoridades u organismos acreditados.</p>
  </div>`, { wide: true, footer: `${qr?.url ? `<button class="btn" id="cpC">${icon('copy')} Copiar enlace de verificación</button>` : ''}<button class="btn primary" id="prC">${icon('print')} Imprimir / guardar PDF</button>` });
  $('#prC', m.el).onclick = () => printEl($('#certDoc', m.el));
  $('#cpC', m.el)?.addEventListener('click', () => copyText(qr.url));
}

// ---------- Repartidor: checklist de la unidad antes de salir ----------
async function viewCheck(v) {
  const r = await GET('/api/my/check');
  if (r.check) {
    v.innerHTML = topbar('Checklist de unidad', '<a href="#/my" class="btn sm">Mi ruta</a>') + `<div class="card stack"><div class="row between"><b>${esc(r.check.vehicle_name)} · <span class="mono">${esc(r.check.plates)}</span></b>${r.check.passed ? '<span class="chip ok">Aprobado</span>' : '<span class="chip off">Con observaciones</span>'}</div>
      <p class="muted" style="margin:0">Ya llenaste el checklist de hoy (${fmtDT(r.check.created_at)}).</p>
      <table><tbody>${r.items.map(([k, l]) => `<tr><td>${l}</td><td class="r">${{ ok: '✅', no: '❌', na: '—' }[r.check.items[k]]}</td></tr>`).join('')}</tbody></table>
      ${r.check.notes ? `<p><b>Comentarios:</b> ${esc(r.check.notes)}</p>` : ''}<a href="#/my" class="btn primary block">Ir a mi ruta</a></div>`;
    return;
  }
  if (!r.vehicles.length) { v.innerHTML = topbar('Checklist de unidad') + '<div class="card empty">Aún no hay unidades registradas. Pide al despacho que las dé de alta en Cumplimiento → Unidades.</div>'; return; }
  let photo = null;
  v.innerHTML = topbar('Checklist de unidad', '<a href="#/my" class="btn sm">Volver</a>') + `<form class="card stack" id="ckf">
    <p class="muted" style="margin:0">Revisa tu unidad antes de salir. Toca Sí, No o N/A en cada punto.</p>
    <label class="f">Unidad<select name="vehicle_id">${r.vehicles.map((x) => `<option value="${x.id}" ${x.id === r.suggested_vehicle ? 'selected' : ''} data-ref="${x.refrigerated ? 1 : 0}">${esc(x.name)} · ${esc(x.plates)}</option>`).join('')}</select></label>
    <div class="ck-list">${r.items.map(([k, l, crit]) => `<div class="ck-item"><span>${esc(l)}${crit ? ' <b class="req">*</b>' : ''}</span>
      <div class="ck-opts" role="radiogroup">${[['ok', 'Sí'], ['no', 'No'], ...(crit ? [] : [['na', 'N/A']])].map(([val, lab]) => `<label><input type="radio" name="ck_${k}" value="${val}" /><span class="ck-${val}">${lab}</span></label>`).join('')}</div></div>`).join('')}</div>
    <div class="grid g3"><label class="f">Combustible<select name="fuel"><option>Lleno</option><option>3/4</option><option>1/2</option><option>1/4</option><option>Reserva</option></select></label>
      <label class="f">Kilometraje<input name="odometer" type="number" inputmode="numeric" /></label>
      <label class="f" id="tempBox" hidden>Temperatura de la caja (°C) <b class="req">*</b><input name="temp_c" type="number" step="0.1" inputmode="decimal" /></label></div>
    <div><label class="f">Foto de la unidad</label><label class="btn block" style="margin-top:4px">${icon('camera')} Tomar foto<input type="file" accept="image/*" capture="environment" id="ckPhoto" hidden /></label><img id="ckPrev" class="photo-prev" hidden alt="" /></div>
    <div><label class="f">Firma del repartidor</label><div class="sig-wrap" style="margin-top:4px"><canvas id="ckSig"></canvas><button type="button" class="btn sm clear" id="ckClr">Borrar</button></div></div>
    <label class="f">Comentarios<textarea name="notes" placeholder="Obligatorio si algún punto no se cumple"></textarea></label>
    <button class="btn ok lg block">${icon('check')} Guardar checklist</button></form>`;
  const f = $('#ckf');
  const sig = signaturePad($('#ckSig'));
  $('#ckClr').onclick = () => sig.clear();
  const upd = () => { $('#tempBox').hidden = f.vehicle_id.selectedOptions[0].dataset.ref !== '1'; };
  f.vehicle_id.onchange = upd; upd();
  wirePhoto($('#ckPhoto'), (d) => { photo = d; $('#ckPrev').src = d; $('#ckPrev').hidden = false; }, { title: 'Foto de la unidad' });
  f.onsubmit = async (e) => {
    e.preventDefault();
    const items = {};
    for (const [k, l] of r.items) { const sel = $(`input[name=ck_${k}]:checked`, f); if (!sel) return toast(`Falta: ${l}`, 'bad'); items[k] = sel.value; }
    try {
      const res = await POST('/api/my/check', { vehicle_id: f.vehicle_id.value, items, fuel: f.fuel.value, odometer: f.odometer.value, temp_c: f.temp_c.value, notes: f.notes.value, photo, signature: sig.data() });
      toast(res.passed ? 'Checklist aprobado ✅' : 'Checklist guardado con observaciones: avisa al despacho', res.passed ? 'ok' : '');
      location.hash = '#/my';
    } catch (er) { toast(er.message, 'bad'); }
  };
}

// Rubro de cumplimiento en la entrega (opcional; obligatorio en envíos médicos con rango o sello)
function complianceFields(o) {
  if (SETTINGS.compliance_in_delivery !== '1') return '';
  const med = o.shipment_type && o.shipment_type !== 'general';
  const range = fmtRange(o.temp_min, o.temp_max);
  const needT = med && range;
  return `<details class="comp-box" ${med || o.requires_seal ? 'open' : ''}><summary>${icon('shield')} Cumplimiento ${med ? `· ${esc(SHIP_TYPES[o.shipment_type])}` : '(opcional)'}${range ? ` · ${range}` : ''}</summary>
    <div class="grid g2" style="margin-top:10px">
      <label class="f">Temperatura al entregar (°C) ${needT ? '<b class="req">*</b>' : ''}<input id="cTemp" type="number" step="0.1" inputmode="decimal" /><small class="muted" id="cTempMsg"></small></label>
      <label class="f">Sello / precinto ${o.requires_seal ? '<b class="req">*</b>' : ''}<input id="cSeal" value="${esc(o.seal_number || '')}" placeholder="Número de sello" /></label></div>
    <div class="grid g2"><div class="f"><span>¿Sello íntegro?</span><div class="ck-opts"><label><input type="radio" name="cSealOk" value="1" /><span class="ck-ok">Sí</span></label><label><input type="radio" name="cSealOk" value="0" /><span class="ck-no">No</span></label></div></div>
      <div class="f"><span>¿Empaque íntegro?</span><div class="ck-opts"><label><input type="radio" name="cPkgOk" value="1" /><span class="ck-ok">Sí</span></label><label><input type="radio" name="cPkgOk" value="0" /><span class="ck-no">No</span></label></div></div></div>
    <small class="muted">Se registran también la unidad (placas, seguro y fumigación), el checklist del día y tu certificado de recurso confiable.</small></details>`;
}
function wireCompliance(root, o) {
  const t = $('#cTemp', root);
  if (!t) return () => ({});
  t.oninput = () => {
    const v = Number(t.value);
    const msg = $('#cTempMsg', root);
    if (t.value === '' || (o.temp_min == null && o.temp_max == null)) { msg.textContent = ''; return; }
    const ok = !((o.temp_min != null && v < o.temp_min) || (o.temp_max != null && v > o.temp_max));
    msg.innerHTML = ok ? '<span style="color:var(--ok)">✅ Dentro del rango</span>' : '<span style="color:var(--bad)">⚠️ Fuera de rango: describe la incidencia en comentarios</span>';
  };
  return () => {
    const r = (n) => $(`input[name=${n}]:checked`, root)?.value;
    return { temp_c: t.value, seal_number: $('#cSeal', root).value, seal_ok: r('cSealOk') ?? '', package_ok: r('cPkgOk') ?? '' };
  };
}
const complianceHTML = (c) => {
  if (!c) return '';
  const yn = (v) => (v == null ? '—' : v ? '✅ Sí' : '❌ No');
  return `<dt>Cumplimiento</dt><dd>${c.shipment_type && c.shipment_type !== 'general' ? `<b>${esc(SHIP_TYPES[c.shipment_type])}</b><br>` : ''}
    ${c.temp_c != null ? `Temperatura ${c.temp_c} °C ${fmtRange(c.temp_min, c.temp_max) ? `(rango ${fmtRange(c.temp_min, c.temp_max)}: ${c.temp_in_range ? 'en rango' : 'FUERA DE RANGO'})` : ''}<br>` : ''}
    ${c.seal_number || c.seal_ok != null ? `Sello ${esc(c.seal_number || '')} íntegro: ${yn(c.seal_ok)}<br>` : ''}${c.package_ok != null ? `Empaque íntegro: ${yn(c.package_ok)}<br>` : ''}
    ${c.vehicle ? `Unidad ${esc(c.vehicle.name)} · <span class="mono">${esc(c.vehicle.plates)}</span> · seguro ${yn(c.vehicle.insured)} · fumigación ${yn(c.vehicle.fumigated)}<br>` : ''}
    ${c.check ? `Checklist de unidad ${fmtD(c.check.date)}: ${c.check.passed ? 'aprobado' : 'con observaciones'}<br>` : ''}
    ${c.trusted ? `Recurso confiable: folio ${esc(c.trusted.folio)}${c.trusted.valid ? '' : ' (vencido)'}` : ''}</dd>`;
};

// ================= Guía del administrador (en vivo) =================
async function viewGuide(v) {
  const r = await fetch('/api/guide', { headers: { Authorization: 'Bearer ' + store.token } });
  if (!r.ok) throw new Error('No se pudo cargar la guía');
  const html = await r.text();
  v.innerHTML = topbar('Guía del administrador', `<button class="btn" id="gOpen">${icon('ext')} Abrir en ventana</button><button class="btn primary" id="gPrint">${icon('print')} Imprimir / PDF</button>`,
    'Panorama general de la operación, con los datos de este momento.') + '<iframe id="gFrame" class="guide-frame" title="Guía del administrador"></iframe>';
  const f = $('#gFrame');
  f.srcdoc = html;
  f.onload = () => { try { f.style.height = f.contentDocument.documentElement.scrollHeight + 20 + 'px'; } catch {} };
  $('#gPrint').onclick = () => f.contentWindow.print();
  $('#gOpen').onclick = () => { const u = URL.createObjectURL(new Blob([html], { type: 'text/html' })); window.open(u, '_blank'); setTimeout(() => URL.revokeObjectURL(u), 60000); };
}

// ================= Números de serie =================
const SN_STATUS = { disponible: ['En almacén', 'ok'], asignado: ['Asignado a pedido', 'warn'], entregado: ['Entregado', ''], baja: ['Baja', 'off'] };
const snChip = (st) => `<span class="chip ${SN_STATUS[st]?.[1] || ''}">${SN_STATUS[st]?.[0] || esc(st)}</span>`;
const SN_EVENT = { recibido: 'Recibido en almacén', alta: 'Registrado al asignar', asignado: 'Asignado al pedido', liberado: 'Liberado del pedido', entregado: 'Entregado al cliente', baja: 'Dado de baja', reingreso: 'Reingresado', devolucion: 'Devuelto por el cliente', repartidor: 'Entregado a repartidor', almacen: 'Devuelto al almacén por el repartidor', abierto: 'Abierto para cualquier repartidor' };

// Asignar S/N a mano: escribir / escanear o elegir de los disponibles (también para pedidos ya entregados)
async function assignSerialManual(o) {
  const pids = (o.serial_needs || []).filter((n) => n.missing).map((n) => n.product_id);
  const lists = await Promise.all(pids.map((pid) => GET(`/api/serials?status=disponible&product_id=${pid}&limit=500`).then((r) => r.rows).catch(() => [])));
  const avail = lists.flat();
  const where = (x) => (x.holder_name ? `Lo trae ${x.holder_name}` : x.open_pool ? 'Abierto (cualquier repartidor)' : x.warehouse_name || 'Almacén');
  const m = modal(`Asignar S/N · ${o.tracking_code}`, `<div class="stack">
    ${o.status === 'entregado' ? '<div class="info-bar">El pedido ya está entregado: el equipo que asignes queda como <b>entregado</b> a este cliente y se actualiza la hoja de Google.</div>' : ''}
    <p style="margin:0">${(o.serial_needs || []).filter((n) => n.missing).map((n) => `${esc(n.name)}: falta${n.missing === 1 ? '' : 'n'} <b>${n.missing}</b>`).join(' · ')}</p>
    <div class="row"><input id="msnIn" class="grow mono" placeholder="Escribe o escanea el S/N (ej. HWTCDE3E15BA)" autocomplete="off" style="text-transform:uppercase" /><button class="btn" id="msnScan">${icon('scan')}</button><button class="btn primary" id="msnGo">Asignar</button></div>
    <h3 style="margin:6px 0 0">…o elige de los disponibles (${avail.length})</h3>
    <input id="msnQ" placeholder="Buscar S/N, almacén o repartidor" />
    <div class="table-wrap" style="max-height:300px"><table><tbody>${avail.map((x) => `<tr data-r="${esc((x.serial + ' ' + where(x)).toLowerCase())}"><td class="mono">${esc(x.serial)}</td><td><small>${esc(x.product_name)}</small></td><td><small class="muted">${esc(where(x))}</small></td><td class="r"><button class="btn sm" data-pick="${esc(x.serial)}">Usar</button></td></tr>`).join('') || '<tr><td class="muted">No hay equipos disponibles de este producto.</td></tr>'}</tbody></table></div></div>`,
    { wide: true, footer: '<button class="btn" data-close>Cancelar</button>' });
  const go = async (sn) => {
    sn = String(sn || '').trim().toUpperCase();
    if (!sn) return toast('Escribe el número de serie', 'bad');
    try {
      const r = await POST(`/api/orders/${o.id}/serials`, { serial: sn });
      toast(`S/N ${r.serial} asignado a ${o.tracking_code}${r.missing ? ` · faltan ${r.missing}` : ''}`, 'ok');
      m.close(); render(); orderDetail(o.id);
    } catch (e) { toast(e.message, 'bad'); }
  };
  $('#msnGo', m.el).onclick = () => go($('#msnIn', m.el).value);
  $('#msnIn', m.el).onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(e.target.value); } };
  $('#msnScan', m.el).onclick = () => openScanner({ title: 'Escanear S/N', onCode: async (c) => { $('#msnIn', m.el).value = c; await go(c); } });
  $('#msnQ', m.el).oninput = (e) => { const q = e.target.value.toLowerCase().trim(); $$('tr[data-r]', m.el).forEach((tr) => (tr.hidden = !!q && !tr.dataset.r.includes(q))); };
  $$('[data-pick]', m.el).forEach((b) => (b.onclick = async () => { if (await confirmDlg(`¿Asignar ${b.dataset.pick} al pedido ${o.tracking_code}?`)) go(b.dataset.pick); }));
  setTimeout(() => $('#msnIn', m.el)?.focus(), 100);
}
// Escanear los S/N que le faltan a un pedido (despacho, mostrador o repartidor)
function ensureSerials(order, onDone) {
  const draw = (needs, serials) => {
    const box = $('#snNeeds', m.el);
    if (!box) return;
    box.innerHTML = needs.map((n) => `<div class="row between"><span>${esc(n.name)}</span><b class="${n.missing ? '' : 'ok-txt'}">${n.qty - n.missing}/${n.qty}</b></div>`).join('') +
      (serials.length ? `<div class="sn-list">${serials.map((x) => `<span class="chip">${esc(x.serial)}</span>`).join('')}</div>` : '');
  };
  const m = openScanner({
    title: `Números de serie · ${order.tracking_code}`, continuous: true,
    hint: 'Escanea el S/N de cada equipo que va en este pedido (normalmente viene en la etiqueta de la caja).',
    onCode: async (code) => {
      const r = await POST(`/api/orders/${order.id}/serials`, { serial: code });
      const o2 = await GET('/api/orders/' + order.id);
      draw(o2.serial_needs, o2.serials);
      if (!r.missing) { toast('Series completas ✅', 'ok'); setTimeout(() => { m.close(); onDone?.(o2); }, 600); }
      return r.already ? 'ya estaba asignado' : `${r.product} · ${r.missing ? `faltan ${r.missing}` : 'completo'}`;
    },
  });
  m.el.querySelector('.body').insertAdjacentHTML('afterbegin', '<div class="sn-needs card" id="snNeeds"></div>');
  GET('/api/orders/' + order.id).then((o2) => draw(o2.serial_needs, o2.serials)).catch(() => {});
  return m;
}
// Si el servidor responde que faltan series, abre el escáner de series y luego reintenta la acción
async function withSerials(fn, orderHint) {
  try { return await fn(); }
  catch (e) {
    if (e.data?.code !== 'serials_required') throw e;
    toast(e.message, 'bad');
    await new Promise((ok) => ensureSerials({ id: e.data.order_id, tracking_code: e.data.tracking_code || orderHint }, ok));
    return fn();
  }
}

async function serialDetail(sn) {
  const s = await GET('/api/serials/lookup/' + encodeURIComponent(sn));
  if (s.mine === false) return modal(`S/N ${s.serial}`, `<p>${esc(s.product_name)} · ${snChip(s.status)}</p><p class="muted">Este equipo no pertenece a tus pedidos.</p>`);
  const staff = !driverMode();
  const acts = staff ? {
    disponible: `<button class="btn bad" data-act="baja">Dar de baja</button>`,
    baja: `<button class="btn" data-act="reingreso">Reingresar al almacén</button>`,
    entregado: `<button class="btn" data-act="devolucion">Registrar devolución del cliente</button>`,
  }[s.status] || '' : '';
  const m = modal(`S/N ${s.serial}`, `<div class="stack">
    <div class="row between"><div><b>${esc(s.product_name)}</b><br><small class="muted">${esc(s.sku)}</small></div>${snChip(s.status)}</div>
    <div class="label-print"><svg id="snbc"></svg></div>
    ${s.tracking_code ? `<div class="sn-order"><small class="muted">Pedido</small><b class="mono">${esc(s.tracking_code)}</b> ${badge(s.order_status)}<br>${esc(s.customer_name || '')}<br><small class="muted">${esc(s.address || '')}</small>
      <div class="row" style="margin-top:6px">${staff ? `<button class="btn sm" id="snOrd">${icon('box')} Ver pedido</button>` : ''}${s.public_link && s.status === 'entregado' ? `<a class="btn sm" target="_blank" href="${esc(s.public_link)}">${icon('sign')} Comprobante</a>` : ''}</div></div>` : ''}
    <div><h3>Historial</h3><div class="timeline">${(s.events || []).map((e) => `<div><b>${SN_EVENT[e.event] || esc(e.event)}</b>${e.tracking_code ? ` <span class="mono">${esc(e.tracking_code)}</span>` : ''} <small class="muted">· ${fmtDT(e.created_at)}${e.user_name ? ' · ' + esc(e.user_name) : ''}</small>${e.detail ? `<br><small>${esc(e.detail)}</small>` : ''}</div>`).join('') || '<p class="muted">Sin movimientos</p>'}</div></div>
  </div>`, { footer: `${acts}<button class="btn primary" data-close>Cerrar</button>` });
  try { JsBarcode($('#snbc', m.el), s.serial, { format: 'CODE128', height: 50, fontSize: 14 }); } catch {}
  $('#snOrd', m.el)?.addEventListener('click', () => { m.close(); orderDetail(s.order_id); });
  $$('[data-act]', m.el).forEach((b) => (b.onclick = async () => {
    const act = b.dataset.act;
    let notes = '';
    if (act === 'baja') { notes = prompt('Motivo de la baja (dañado, extraviado, garantía…):') || ''; if (!notes.trim()) return; }
    else if (!(await confirmDlg(act === 'devolucion' ? `¿Registrar que el cliente devolvió el equipo ${s.serial}? Volverá al almacén.` : `¿Reingresar ${s.serial} al almacén?`))) return;
    try { await POST(`/api/serials/${s.id}/action`, { action: act, notes }); toast('Listo', 'ok'); m.close(); if (location.hash.startsWith('#/serials') || location.hash.startsWith('#/inventory')) render(); }
    catch (e) { toast(e.message, 'bad'); }
  }));
}

// Opciones de repartidor para "entregar al recibir"
async function fillDriverSelect(sel) {
  try {
    const ds = (await GET('/api/users?role=repartidor')).filter((d) => d.active);
    sel.insertAdjacentHTML('beforeend', ds.map((d) => `<option value="${d.id}">${esc(d.name)}${d.vehicle ? ' · ' + esc(d.vehicle) : ''}</option>`).join(''));
  } catch {}
}
function receiveSerials(products, preselect) {
  if (!products.length) return toast('Primero activa "Controlar por número de serie" en algún producto (Inventario → editar producto)', 'bad');
  const m = modal('Recibir equipos por número de serie', `<div class="stack">
    <div class="grid g2"><label class="f">Producto<select id="rsP">${products.map((p) => `<option value="${p.id}" ${String(p.id) === String(preselect) ? 'selected' : ''}>${esc(p.name)} (${esc(p.sku)})</option>`).join('')}</select></label>
      <label class="f">Referencia<input id="rsRef" placeholder="Factura, remisión, lote…" maxlength="80" /></label></div>
    <div class="grid g2"><label class="f">Almacén<select id="rsWh"></select></label>
    <label class="f"><span>${icon('truck')} Entregar de inmediato a repartidor <small class="muted">(opcional)</small></span><select id="rsDrv"><option value="">— Dejar en almacén —</option></select></label></div>
    <div class="row"><button class="btn primary grow" id="rsScan">${icon('scan')} Escanear series</button></div>
    <label class="f">…o pega una lista (una serie por línea, p. ej. desde Excel)<textarea id="rsList" rows="5" placeholder="HWTCDE3D40BA&#10;HWTCDE3D40BB"></textarea></label>
    <div class="row"><button class="btn" id="rsPaste">Registrar lista</button><small class="muted" id="rsCount"></small></div>
    <div class="scan-log" id="rsLog"></div></div>`, { wide: true, footer: '<button class="btn primary" data-close>Listo</button>', onClose: () => render() });
  const send = async (serials) => {
    const r = await POST('/api/serials/receive', { product_id: $('#rsP', m.el).value, serials, reference: $('#rsRef', m.el).value, driver_id: $('#rsDrv', m.el).value || null, warehouse_id: $('#rsWh', m.el).value || null });
    const log = $('#rsLog', m.el);
    for (const x of r.results) log.insertAdjacentHTML('afterbegin', `<div style="${x.ok ? '' : 'color:var(--bad)'}">${x.ok ? '✅' : '⛔'} <b>${esc(x.serial)}</b>${x.ok && r.driver ? ` → ${icon('truck')} ${esc(r.driver)}` : ''}${x.error ? ' · ' + esc(x.error) : ''}</div>`);
    $('#rsCount', m.el).textContent = `Existencia actual: ${r.stock}`;
    return r;
  };
  fillDriverSelect($('#rsDrv', m.el));
  fillWarehouseSelect($('#rsWh', m.el));
  $('#rsList', m.el).oninput = (e) => { const n = e.target.value.split(/[\r\n,;\t]+/).filter((x) => x.trim()).length; $('#rsCount', m.el).textContent = n ? `${n} series en la lista` : ''; };
  excelSerialsInto($('#rsList', m.el));
  $('#rsPaste', m.el).onclick = async () => {
    const list = $('#rsList', m.el).value.split(/[\r\n,;\t]+/).map((x) => x.trim()).filter(Boolean);
    if (!list.length) return toast('Pega al menos una serie', 'bad');
    try { const r = await send(list); toast(`${r.received} equipos recibidos${r.errors.length ? `, ${r.errors.length} con error` : ''}`, r.errors.length ? '' : 'ok'); $('#rsList', m.el).value = ''; }
    catch (e) { toast(e.message, 'bad'); }
  };
  $('#rsScan', m.el).onclick = () => openScanner({
    title: 'Recibir series', continuous: true,
    hint: `Producto: ${$('#rsP', m.el).selectedOptions[0].text}. Cada lectura registra un equipo y suma 1 a la existencia.`,
    onCode: async (code) => { const r = await send([code]); if (!r.received) throw new Error(r.errors[0]?.error || 'No registrado'); return `existencia ${r.stock}`; },
  });
}

// ================= Asignación masiva a repartidor =================
// Barra que aparece al marcar pedidos o clientes: elige repartidor y fecha, y asigna todo de un jalón.
// Selección por ciudad (casilla del encabezado) y "N más cercanos" en listas de pedidos agrupadas por ciudad
function geoPickWire(v, onPick) {
  const changed = () => { $('[data-sel]', v)?.dispatchEvent(new Event('change')); onPick?.(); };
  $$('[data-citysel]', v).forEach((cb) => (cb.onchange = () => {
    $$(`[data-sel][data-city="${CSS.escape(cb.dataset.citysel)}"]`, v).filter((x) => !x.disabled).forEach((x) => (x.checked = cb.checked));
    $$(`[data-colsel][data-colcity="${CSS.escape(cb.dataset.citysel)}"]`, v).forEach((x) => (x.checked = cb.checked));
    changed();
  }));
  $$('[data-colsel]', v).forEach((cb) => (cb.onchange = () => {
    $$(`[data-sel][data-city="${CSS.escape(cb.dataset.colcity)}"][data-col="${CSS.escape(cb.dataset.colsel)}"]`, v).filter((x) => !x.disabled).forEach((x) => (x.checked = cb.checked));
    changed();
  }));
  // los N más cercanos a lo ya marcado (o desde el primero de la lista)
  $('#nearGo', v)?.addEventListener('click', () => {
    const n = Math.max(1, Number($('#nearN', v).value) || 0);
    const all = $$('[data-sel]', v).filter((x) => !x.disabled && x.dataset.lat);
    let sel = all.filter((x) => x.checked);
    let extra = n;
    if (!sel.length) { const first = all[0]; if (!first) return toast('No hay pedidos con ubicación para seleccionar', 'bad'); first.checked = true; sel = [first]; extra = n - 1; }
    const pts = sel.map((x) => [Number(x.dataset.lat), Number(x.dataset.lng)]);
    const kx = Math.cos((pts[0][0] * Math.PI) / 180);
    const dist = (x) => Math.min(...pts.map(([la, ln]) => ((Number(x.dataset.lng) - ln) * kx) ** 2 + (Number(x.dataset.lat) - la) ** 2));
    all.filter((x) => !x.checked).sort((a, b) => dist(a) - dist(b)).slice(0, extra).forEach((x) => (x.checked = true));
    changed();
    toast(`${$$('[data-sel]', v).filter((x) => x.checked).length} pedidos seleccionados (los más cercanos entre sí)`, 'ok');
  });
}

// Selector visual de repartidor: filtro por oficina, carga del día contra su capacidad y productividad (14 días)
async function driverPicker({ date = today(), need = 0, title = 'Elegir repartidor', multi = false, preselect = [] } = {}) {
  const { rows } = await GET('/api/drivers/board?date=' + date);
  const offices = [...new Map(rows.map((d) => [d.office_id, d.office_name || 'Sin oficina'])).entries()];
  const st = (() => { try { return JSON.parse(localStorage.getItem('dpick') || '{}'); } catch { return {}; } })();
  let off = st.off && offices.some(([id]) => String(id) === String(st.off)) ? st.off : '', sort = st.sort || 'score', q = '';
  const sel = new Set(preselect.map(Number));
  const maxScore = Math.max(1, ...rows.map((d) => d.score));
  return new Promise((done) => {
    const m = modal(title, `<div class="stack">
      <div class="row" style="gap:6px;flex-wrap:wrap" id="dpOff"><button class="btn sm" data-off="">Todas (${rows.length})</button>${offices.map(([id, n]) => `<button class="btn sm" data-off="${id}">${esc(n)} (${rows.filter((d) => d.office_id === id).length})</button>`).join('')}</div>
      <div class="row" style="gap:8px;flex-wrap:wrap"><input id="dpQ" class="grow" placeholder="Buscar repartidor…" autocomplete="off" style="min-width:160px" />
        <select id="dpSort" style="width:auto"><option value="score">Más productivos</option><option value="free">Más espacio libre</option><option value="success">Mejor efectividad</option><option value="name">Nombre</option></select></div>
      ${need ? `<small class="muted">Vas a asignar <b>${need}</b> pedido(s) para el <b>${esc(date)}</b>. La barra muestra su carga de ese día y cómo quedaría.</small>` : ''}
      <div id="dpList" class="dp-grid"></div></div>`,
      { wide: true, footer: multi ? '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="dpOk">Usar seleccionados</button>' : '<button class="btn" data-close>Cancelar</button>', onClose: () => done(null) });
    const draw = () => {
      $$('#dpOff [data-off]', m.el).forEach((b) => b.classList.toggle('primary', String(b.dataset.off) === String(off)));
      let list = rows.filter((d) => (!off || String(d.office_id) === String(off)) && (!q || d.name.toLowerCase().includes(q)));
      const free = (d) => d.capacity - d.load;
      list.sort(sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : sort === 'free' ? (a, b) => free(b) - free(a) : sort === 'success' ? (a, b) => (b.success ?? -1) - (a.success ?? -1) : (a, b) => b.score - a.score || free(b) - free(a));
      $('#dpList', m.el).innerHTML = list.map((d) => {
        const after = d.load + need, pctNow = Math.min(100, (d.load / d.capacity) * 100), pctAdd = Math.min(100 - pctNow, (need / d.capacity) * 100);
        const over = after > d.capacity;
        const sc = d.success == null ? 'muted' : d.success >= 90 ? 'ok' : d.success >= 75 ? 'warn' : 'bad';
        return `<button type="button" class="dp-card${sel.has(d.id) ? ' on' : ''}" data-dp="${d.id}">
          <div class="row between" style="gap:6px"><b class="grow" style="text-align:left">${multi ? `<input type="checkbox" ${sel.has(d.id) ? 'checked' : ''} tabindex="-1" /> ` : ''}${esc(d.name)}${d.has_home ? ' 🏠' : ''}</b><span class="chip">${esc(d.office_name || '')}</span></div>
          <small class="muted" style="text-align:left">${esc(d.vehicle || '')}${d.cell_name ? ' · célula ' + esc(d.cell_name) : ''}</small>
          <div class="dp-bar" title="Carga del día"><i style="width:${pctNow}%"></i><i class="add${over ? ' over' : ''}" style="width:${pctAdd}%"></i></div>
          <div class="row between" style="font-size:12.5px"><span>${d.load}${need ? ` → <b style="color:var(--${over ? 'bad' : 'ok'})">${after}</b>` : ''} / ${d.capacity}${over ? ' <b style="color:var(--bad)">pasa su capacidad</b>' : ''}</span><span class="muted">hoy ${d.today_delivered} ✓</span></div>
          <div class="dp-stats"><span title="Entregas por día trabajado (14 días)"><b>${fmtN(d.per_day, 1)}</b><small>por día</small></span><span title="Entregados / (entregados + no entregados), 14 días" class="${sc}"><b>${d.success == null ? '—' : d.success + '%'}</b><small>efectividad</small></span><span title="Entregas en 14 días"><b>${d.delivered}</b><small>14 días</small></span>
            <span title="Productividad" style="flex:1.4"><span class="dp-score"><i style="width:${(d.score / maxScore) * 100}%"></i></span><small>productividad</small></span></div></button>`;
      }).join('') || '<p class="muted">Sin repartidores con ese filtro.</p>';
      $$('[data-dp]', m.el).forEach((b) => (b.onclick = () => {
        const d = rows.find((x) => x.id === Number(b.dataset.dp));
        if (!multi) { m.el.remove(); done(d); return; }
        sel.has(d.id) ? sel.delete(d.id) : sel.add(d.id); draw();
      }));
      try { localStorage.setItem('dpick', JSON.stringify({ off, sort })); } catch {}
    };
    $$('#dpOff [data-off]', m.el).forEach((b) => (b.onclick = () => { off = b.dataset.off; draw(); }));
    $('#dpSort', m.el).value = sort; $('#dpSort', m.el).onchange = (e) => { sort = e.target.value; draw(); };
    $('#dpQ', m.el).oninput = (e) => { q = e.target.value.trim().toLowerCase(); draw(); };
    $('#dpOk', m.el)?.addEventListener('click', () => { m.el.remove(); done(rows.filter((d) => sel.has(d.id))); });
    draw();
  });
}

async function bulkAssign(v, kind) {
  const boxes = () => $$(`[data-sel]`, v).filter((c) => !c.disabled);
  const picked = () => boxes().filter((c) => c.checked).map((c) => Number(c.dataset.sel));
  let bar = $('#bulkBar', v);
  if (!bar) { v.insertAdjacentHTML('beforeend', '<div id="bulkBar" class="bulk-bar" hidden></div>'); bar = $('#bulkBar', v); }
  let drivers = null;
  const draw = async () => {
    const ids = picked();
    const all = $('#selAll', v);
    if (all) { all.checked = ids.length && ids.length === boxes().length; all.indeterminate = ids.length > 0 && ids.length < boxes().length; }
    bar.hidden = !ids.length;
    if (!ids.length) return;
    if (!drivers) {
      drivers = (await GET('/api/users?role=repartidor')).filter((d) => d.active);
      // el despachador o admin puede asignarse a sí mismo (primera opción)
      if (store.user.role !== 'repartidor') { drivers = drivers.filter((d) => d.id !== store.user.id); drivers.unshift({ id: store.user.id, name: `Yo (${store.user.name})`, self: true }); }
    }
    const prev = { d: $('#bkDrv', bar)?.value, f: $('#bkDate', bar)?.value, multi: $('#bkMulti', bar)?.checked, t: $('#bkTo', bar)?.value, pd: $('#bkPer', bar)?.value, sun: $('#bkSun', bar)?.checked ?? true };
    bar.innerHTML = `<b>${ids.length} ${kind === 'customers' ? 'cliente' : 'pedido'}${ids.length === 1 ? '' : 's'}</b>
      <select id="bkDrv"><option value="">Asignar a…</option>${drivers.map((d) => `<option value="${d.id}">${esc(d.name)}${d.vehicle ? ' · ' + esc(d.vehicle) : ''}</option>`).join('')}</select><button type="button" class="btn" id="bkPick" title="Elegir por oficina, carga y productividad">${icon('users')} Elegir</button>
      <input type="date" id="bkDate" value="${prev.f || today()}" title="Fecha de la ruta (o inicio del rango)" />
      <label class="row" style="gap:4px" title="Reparte los pedidos en varios días, por zonas cercanas"><input type="checkbox" id="bkMulti" ${prev.multi ? 'checked' : ''} /> Varios días</label>
      <span id="bkRange" class="row" style="gap:6px" ${prev.multi ? '' : 'hidden'}><small>hasta</small><input type="date" id="bkTo" value="${prev.t || (() => { const d = new Date(); d.setDate(d.getDate() + 4); return d.toLocaleDateString('en-CA'); })()}" />
        <input type="number" id="bkPer" min="1" placeholder="Por día" title="Pedidos por día (vacío = repartir parejo)" value="${prev.pd || ''}" style="width:90px" />
        <label class="row" style="gap:4px"><input type="checkbox" id="bkSun" ${prev.sun ? 'checked' : ''} /> Sin domingos</label></span>
      <button class="btn primary" id="bkGo">${icon('truck')} Asignar</button>
      ${kind === 'customers' ? '' : `<select id="bkRoute" title="Agregar lo marcado a una ruta en curso"><option value="">Agregar a ruta en curso…</option></select>`}
      <button class="btn" id="bkSched" title="Cambia la fecha de entrega de lo marcado a la fecha elegida. Si ya tienen repartidor, pasan a su ruta de ese día">📅 Programar fecha</button>
      <span class="bulk-sep"></span>
      <select id="bkSt"><option value="">Cambiar estado…</option><option value="pendiente">Pendiente (quitar de ruta / reprogramar)</option><option value="fallido">Fallido (intento no exitoso)</option>${store.user.role === 'admin' ? '<option value="entregado">Entregado (registro manual)</option>' : ''}<option value="cancelado">Cancelado</option></select>
      <button class="btn" id="bkStGo">Aplicar</button>
      <button class="btn" id="bkPrio" title="Marca lo seleccionado como alta prioridad (entra a la ruta cercana aunque no se elija)">⭐ Alta prioridad</button>
      <button class="btn ghost" id="bkPrioOff" title="Quitar la alta prioridad de lo seleccionado">Quitar prioridad</button>
      ${kind === 'customers' && store.user.role === 'admin' ? '<span class="bulk-sep"></span><button class="btn bad" id="bkBaja" title="Dar de baja a los clientes marcados: sus pedidos abiertos se cancelan">⛔ Dar de baja</button><button class="btn" id="bkAlta" title="Reactivar a los clientes marcados que están de baja">↩ Reactivar</button>' : ''}
      <button class="btn ghost" id="bkClr">Quitar selección</button>`;
    for (const [bid, on] of [['#bkPrio', true], ['#bkPrioOff', false]]) $(bid, bar).onclick = async () => {
      try { const r = await POST('/api/orders/bulk-priority', kind === 'customers' ? { customer_ids: picked(), on } : { order_ids: picked(), on }); toast(`${r.changed} pedido(s) ${on ? 'en alta prioridad' : 'con prioridad normal'}`, 'ok'); render(); } catch (e) { toast(e.message, 'bad'); }
    };
    $('#bkStGo', bar).onclick = () => bulkStatus($('#bkSt', bar).value, kind, picked());
    if ($('#bkBaja', bar)) {
      $('#bkBaja', bar).onclick = async () => {
        const n = picked().length;
        const why = await bajaDlg(`Dar de baja a ${n} cliente${n === 1 ? '' : 's'}`, `<div class="info-bar">Sus pedidos abiertos se cancelan con este motivo (las piezas regresan al inventario y se libera el módem) y ya no se les podrán crear pedidos hasta reactivarlos. Lo ya entregado no cambia.</div>`);
        if (!why) return;
        try { const r = await POST('/api/customers/bulk-baja', { customer_ids: picked(), reason: why }); toast(`${r.changed} cliente(s) dados de baja${r.cancelled ? ` · ${r.cancelled} pedido(s) cancelados` : ''}`, 'ok'); render(); } catch (e) { toast(e.message, 'bad'); }
      };
      $('#bkAlta', bar).onclick = async () => {
        try { const r = await POST('/api/customers/bulk-baja', { customer_ids: picked(), on: false }); toast(`${r.changed} cliente(s) reactivados`, 'ok'); render(); } catch (e) { toast(e.message, 'bad'); }
      };
    }
    $('#bkPick', bar).onclick = async () => { const d = await driverPicker({ date: $('#bkDate', bar).value || today(), need: ids.length, title: `Asignar ${ids.length} pedido(s) a…` }); if (!d) return; const s2 = $('#bkDrv', bar); if (![...s2.options].some((o) => o.value === String(d.id))) s2.insertAdjacentHTML('beforeend', `<option value="${d.id}">${esc(d.name)}</option>`); s2.value = String(d.id); s2.dispatchEvent(new Event('change')); toast(`${d.name}: toca Asignar para confirmar`, ''); };
    // rutas abiertas de hoy (y futuras): agregar lo marcado a la ruta de ese repartidor
    if ($('#bkRoute', bar)) {
      const rsel = $('#bkRoute', bar);
      (bulkAssign.__routes ||= GET(`/api/routes?date=${today()}&date_to=${(() => { const d = new Date(); d.setDate(d.getDate() + 7); return d.toLocaleDateString('en-CA'); })()}`).then((rs) => rs.filter((r) => ['planificada', 'en_curso'].includes(r.status)).sort((a, b) => a.date.localeCompare(b.date) || (a.driver_name || '').localeCompare(b.driver_name || ''))).catch(() => []))
        .then((rs) => { if (!rsel.isConnected) return; rsel.insertAdjacentHTML('beforeend', rs.map((r) => `<option value="${r.driver_id}|${r.date}">${esc(r.driver_name || 'Ruta')} · ${esc(r.date)} · ${r.stops} paradas${r.status === 'en_curso' ? ' (en curso)' : ''}</option>`).join('')); });
      rsel.onchange = async () => {
        if (!rsel.value) return;
        const [did, d] = rsel.value.split('|');
        const n = picked().length;
        if (!(await confirmDlg(`¿Agregar ${n} pedido(s) a la ruta de ${rsel.selectedOptions[0].text.split(' · ')[0]} del ${d}? La ruta se reordena.`))) { rsel.value = ''; return; }
        try {
          const r = await POST('/api/routes/assign', { driver_id: did, date: d, order_ids: picked() });
          toast(`${r.assigned} pedido(s) agregados a la ruta de ${r.driver}${r.skipped.length ? ` · ${r.skipped.length} no se movieron` : ''}`, r.skipped.length ? '' : 'ok');
          if (r.over_workday) toast(`⚠️ La ruta de ${r.driver} ya suma ~${fmtN(r.est_minutes / 60, 1)} h: excede la jornada por ${r.over_workday} h`, 'bad');
          bulkAssign.__routes = null; render();
        } catch (er) { toast(er.message, 'bad'); rsel.value = ''; }
      };
    }
    $('#bkSched', bar).onclick = async (e) => {
      const btn = e.currentTarget;
      const d = $('#bkDate', bar).value;
      if (!d) return toast('Elige la fecha', 'bad');
      const n = picked().length;
      if (!(await confirmDlg(`¿Programar ${n} ${kind === 'customers' ? 'cliente(s) (sus pedidos abiertos)' : 'pedido(s)'} para el ${new Date(d + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}? Los que no tienen repartidor solo cambian de fecha; los que ya tienen pasan a su ruta de ese día.`))) return;
      btn.disabled = true;
      try {
        const r = await POST('/api/orders/bulk-schedule', { date: d, [kind === 'customers' ? 'customer_ids' : 'order_ids']: picked() });
        toast(`${r.moved} pedido(s) programados para el ${d}${r.skipped.length ? ` · ${r.skipped.length} no se movieron` : ''}`, r.skipped.length ? '' : 'ok');
        if (r.skipped.length) modal('Pedidos que no se movieron', `<div class="table-wrap"><table><tbody>${r.skipped.map((x) => `<tr><td class="mono">${esc(x.tracking_code)}</td><td>${esc(x.reason)}</td></tr>`).join('')}</tbody></table></div>`, { footer: '<button class="btn primary" data-close>Entendido</button>', onClose: () => render() });
        else render();
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    };
    if (prev.d) $('#bkDrv', bar).value = prev.d;
    $('#bkMulti', bar).onchange = (e) => { $('#bkRange', bar).hidden = !e.target.checked; };
    $('#bkClr', bar).onclick = () => { boxes().forEach((c) => (c.checked = false)); draw(); };
    $('#bkGo', bar).onclick = async (e) => {
      const btn = e.currentTarget; // después de un await, e.currentTarget ya es null
      const drv = $('#bkDrv', bar);
      if (!drv.value) return toast('Elige el repartidor', 'bad');
      const name = drv.selectedOptions[0].text.split(' · ')[0];
      const n = picked().length;
      if ($('#bkMulti', bar).checked) {
        const from = $('#bkDate', bar).value, to = $('#bkTo', bar).value, per = Number($('#bkPer', bar).value) || null;
        if (!(await confirmDlg(`¿Programar ${n} ${kind === 'customers' ? 'cliente(s) (sus pedidos abiertos)' : 'pedido(s)'} con ${name} del ${from} al ${to}${per ? `, ${per} por día` : ', repartidos parejo'}${$('#bkSun', bar).checked ? ', sin domingos' : ''}? Se agrupan por cercanía: cada día queda en una zona.`))) return;
        btn.disabled = true;
        try {
          const r = await POST('/api/routes/assign-range', { driver_id: drv.value, date_from: from, date_to: to, per_day: per, skip_sunday: $('#bkSun', bar).checked, [kind === 'customers' ? 'customer_ids' : 'order_ids']: picked() });
          if (Number(drv.value) === store.user.id && !store.user.can_deliver) { store.user = { ...store.user, can_deliver: 1 }; setTimeout(() => toast('Te asignaste pedidos: usa el botón "Modo repartidor" para verlos en tu ruta y entregarlos', ''), 1500); }
          modal(`Programación de ${esc(r.driver)}`, `<p style="margin-top:0">${r.assigned} pedido(s) programados · ${r.per_day} por día${r.not_scheduled ? ` · <b style="color:var(--warn)">${r.not_scheduled} no cupieron en el rango</b> (siguen pendientes)` : ''}</p>
            <div class="table-wrap"><table><thead><tr><th>Día</th><th class="r">Pedidos</th><th></th></tr></thead><tbody>${r.days.map((d) => `<tr><td>${new Date(d.date + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'short' })}</td><td class="r num"><b>${d.assigned}</b></td><td><small class="muted">${d.unlocated ? d.unlocated + ' sin ubicación' : ''}</small></td></tr>`).join('')}</tbody></table></div>
            ${r.skipped.length ? `<h3>No se movieron</h3><div class="table-wrap"><table><tbody>${r.skipped.map((x) => `<tr><td class="mono">${esc(x.tracking_code)}</td><td>${esc(x.reason)}</td></tr>`).join('')}</tbody></table></div>` : ''}`,
            { footer: '<button class="btn primary" data-close>Entendido</button>', onClose: () => render() });
        } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
        return;
      }
      if (!(await confirmDlg(`¿Asignar ${n} ${kind === 'customers' ? 'cliente(s) (sus pedidos abiertos)' : 'pedido(s)'} a ${name} para el ${$('#bkDate', bar).value}? Se agregan a su ruta y se reordenan las paradas.`))) return;
      btn.disabled = true;
      try {
        const body = { driver_id: drv.value, date: $('#bkDate', bar).value, [kind === 'customers' ? 'customer_ids' : 'order_ids']: picked() };
        const r = await POST('/api/routes/assign', body);
        if (Number(drv.value) === store.user.id && !store.user.can_deliver) { store.user = { ...store.user, can_deliver: 1 }; setTimeout(() => toast('Te asignaste pedidos: usa el botón "Modo repartidor" para verlos en tu ruta y entregarlos', ''), 1500); }
        toast(`${r.assigned} pedido(s) asignados a ${r.driver}${r.skipped.length ? ` · ${r.skipped.length} no se movieron` : ''}${r.unlocated ? ` · ${r.unlocated} sin ubicación en el mapa` : ''}`, r.skipped.length ? '' : 'ok');
        if (r.over_workday) toast(`⚠️ La ruta de ${r.driver} ya suma ~${fmtN(r.est_minutes / 60, 1)} h: pasa del tiempo de ruta sugerido por ${r.over_workday} h. Pasa pedidos a otro repartidor u otro día.`, 'bad');
        if (r.skipped.length) {
          const m = modal('Pedidos que no se movieron', `<div class="table-wrap"><table><tbody>${r.skipped.map((x) => `<tr><td class="mono">${esc(x.tracking_code)}</td><td>${esc(x.reason)}</td></tr>`).join('')}</tbody></table></div>`, { footer: '<button class="btn primary" data-close>Entendido</button>', onClose: () => render() });
          void m;
        } else render();
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    };
  };
  $$('[data-sel]', v).forEach((c) => { c.onclick = (e) => e.stopPropagation(); c.onchange = draw; });
  $('#selAll', v)?.addEventListener('change', (e) => { boxes().filter((c) => !c.closest('tr')?.hidden).forEach((c) => (c.checked = e.target.checked)); draw(); });
  v.bulkPicked = picked;
}

// ---------- Búsqueda rápida: una búsqueda abre el pedido ----------
if (!window.__qsKey) {
  window.__qsKey = true;
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') && $('#qsIn')) { e.preventDefault(); $('#qsIn').focus(); }
  });
}
const openOrder = (id) => (store.user.role === 'admin' && !driverMode() ? orderEditor(id) : orderDetail(id));
async function quickFind(q) {
  const r = await GET(`/api/orders?limit=20&date=&q=${encodeURIComponent(q)}`).catch(() => ({ rows: [] }));
  if (r.rows.length === 1) return openOrder(r.rows[0].id);
  if (!r.rows.length) {
    const c = await GET(`/api/customers?limit=10&q=${encodeURIComponent(q)}`).catch(() => ({ rows: [] }));
    if (!c.rows.length) return toast(`Sin resultados para "${q}"`, 'bad');
    const m = modal(`Clientes · "${esc(q)}"`, `<p class="muted" style="margin-top:0">No hay pedidos con esa búsqueda; estos clientes coinciden:</p>${c.rows.map((x) => `<button class="live-row" data-cu="${x.id}" style="width:100%;text-align:left"><span class="grow"><b>${esc(x.name)}</b><br><small class="muted">${esc(x.address || '')} · ${esc(x.city || '')}</small></span></button>`).join('')}`);
    $$('[data-cu]', m.el).forEach((b) => (b.onclick = async () => { m.close(); customerForm(await GET('/api/customers/' + b.dataset.cu), () => render()); }));
    return;
  }
  const m = modal(`${r.total} pedidos · "${esc(q)}"`, r.rows.map((o) => `<button class="live-row" data-oq="${o.id}" style="width:100%;text-align:left"><span class="grow"><b class="mono">${esc(o.tracking_code)}</b> ${badge(o.status)}<br><small>${esc(o.customer_name)}</small>${o.sn_list ? `<br><small class="mono muted">S/N ${esc(o.sn_list)}</small>` : ''}<br><small class="muted">${esc(o.address || '')} · ${esc(o.scheduled_date || '')}</small></span></button>`).join(''));
  $$('[data-oq]', m.el).forEach((b) => (b.onclick = () => { m.close(); openOrder(Number(b.dataset.oq)); }));
}
// ---------- Editor completo del pedido (administrador): cliente, pedido, productos con S/N y recepción ----------
async function orderEditor(id) {
  const [o, prods] = await Promise.all([GET('/api/orders/' + id), GET('/api/products?limit=500').then((r) => r.rows || r).catch(() => [])]);
  const c = await GET('/api/customers/' + o.customer_id);
  const ev = o.evidences?.[0];
  // quién entregó: cualquier empleado activo (repartidores primero)
  const staffAll = ev ? await GET('/api/users').then((r) => (Array.isArray(r) ? r : r.rows || [])).catch(() => []) : [];
  const drvOpts = staffAll.filter((u) => u.active || u.id === ev?.driver_id).sort((a, b) => (a.role === 'repartidor' || a.can_deliver ? 0 : 1) - (b.role === 'repartidor' || b.can_deliver ? 0 : 1) || a.name.localeCompare(b.name));
  const toLocal = (u) => { if (!u) return ''; const d = new Date(String(u).replace(' ', 'T') + 'Z'); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  const snOf = (pid) => o.serials.filter((x) => x.product_id === pid);
  const m = modal(`✎ Pedido ${o.tracking_code}`, `<form id="oeF" class="stack">
    <div class="row between"><div>${badge(o.status)} <b>${esc(o.customer_name)}</b>${o.driver_name ? ` <small class="muted">· ${esc(o.driver_name)}</small>` : ''}</div>
      <div class="row" style="gap:6px"><button type="button" class="btn sm" id="oeSt">Cambiar estado</button><button type="button" class="btn sm" id="oeDet">Ver detalle</button></div></div>
    <fieldset class="ch-line"><legend>Cliente</legend>
      <div class="grid g2"><label class="f">Nombre<input name="c_name" value="${esc(c.name)}" /></label><label class="f">Teléfono Telnor<input name="c_external_id" value="${esc(c.external_id || '')}" /></label>
      <label class="f">Móvil<input name="c_phone" value="${esc(c.phone || '')}" /></label><label class="f">Adicional<input name="c_phone_alt" value="${esc(c.phone_alt || '')}" /></label></div>
      <label class="f">Dirección<input name="c_address" value="${esc(c.address || '')}" /></label>
      <div class="grid g3"><label class="f">Colonia<input name="c_colonia" value="${esc(c.colonia || '')}" /></label><label class="f">Ciudad<input name="c_city" value="${esc(c.city || '')}" /></label><label class="f">Referencias<input name="c_reference" value="${esc(c.reference || '')}" /></label></div>
    </fieldset>
    <fieldset class="ch-line"><legend>Pedido</legend>
      <div class="grid g3"><label class="f">Fecha programada<input type="date" name="o_scheduled_date" value="${esc(o.scheduled_date || '')}" /></label>
      <label class="f">Prioridad<select name="o_priority"><option value="normal">Normal</option><option value="alta" ${o.priority === 'alta' ? 'selected' : ''}>⭐ Alta prioridad</option></select></label>
      <label class="f">Hora acordada<input type="time" name="o_appointment_time" value="${esc(o.appointment_time || '')}" /></label></div>
      <label class="f">Notas<input name="o_notes" value="${esc(o.notes || '')}" /></label>
    </fieldset>
    <fieldset class="ch-line"><legend>Productos${o.status === 'entregado' ? ' entregados' : ''}</legend>
      ${o.items.length ? o.items.map((it) => `<div class="row between" style="gap:8px;flex-wrap:wrap;padding:4px 0;border-bottom:1px solid var(--border)">
        <span class="grow"><b>${esc(it.name)}</b>${it.serialized ? `<br>${snOf(it.product_id).map((x) => `<span class="chip mono" style="gap:4px">${esc(x.serial)} <button type="button" class="btn ghost sm" data-sne="${esc(x.serial)}" title="Corregir este S/N" style="padding:0 4px">✎</button><button type="button" class="btn ghost sm" data-snx="${x.id}" data-sns="${esc(x.serial)}" title="Quitar este S/N" style="padding:0 4px;color:var(--bad)">✕</button></span>`).join(' ') || '<small class="muted">sin S/N</small>'}` : ''}</span>
        <label class="row" style="gap:4px">Cant.<input type="number" min="0" value="${it.qty}" data-iq="${it.product_id}" style="width:70px" /></label>
        ${it.serialized && snOf(it.product_id).length < it.qty ? `<button type="button" class="btn sm" data-isn="${it.product_id}">+ S/N</button>` : ''}</div>`).join('') : '<p class="muted" style="margin:0">Sin productos</p>'}
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><select id="oePr" class="grow">${prods.map((p) => `<option value="${p.id}" data-s="${p.serialized ? 1 : 0}">${esc(p.name)}${p.serialized ? ' (con S/N)' : ''}</option>`).join('')}</select>
        <input type="number" id="oeQty" min="1" value="1" style="width:70px" aria-label="Cantidad" />
        <input id="oeSn" class="mono" placeholder="S/N (si lleva)" autocomplete="off" style="text-transform:uppercase;max-width:200px" />
        <button type="button" class="btn primary" id="oeAdd">${icon('plus')} Agregar</button></div>
      <small class="muted">${o.status === 'entregado' ? 'El pedido ya está entregado: lo que agregues queda como entregado a este cliente y se actualiza la hoja de Google.' : 'Lo que agregues se suma al pedido.'}</small>
    </fieldset>
    ${ev ? `<fieldset class="ch-line"><legend>Recepción (${ev.result === 'entregado' ? 'entregado' : 'no entregado'})</legend>
      <div class="grid g3"><label class="f">${ev.result === 'entregado' ? 'Recibió' : 'Motivo'}<input name="e_${ev.result === 'entregado' ? 'receiver_name' : 'reason'}" value="${esc(ev.result === 'entregado' ? ev.receiver_name || '' : ev.reason || '')}" /></label>
      ${ev.result === 'entregado' ? `<label class="f">Parentesco<input name="e_receiver_relation" value="${esc(ev.receiver_relation || '')}" /></label><label class="f">Identificación<input name="e_receiver_id_doc" value="${esc(ev.receiver_id_doc || '')}" /></label>` : ''}
      <label class="f" title="${ev.result === 'entregado' ? 'La entrega se le cuenta y se le paga a esta persona' : 'Quién hizo la visita'}">${ev.result === 'entregado' ? 'Repartidor que entregó' : 'Repartidor que visitó'}<select name="e_driver_id"><option value="">— Sin repartidor —</option>${drvOpts.map((u) => `<option value="${u.id}" ${u.id === ev.driver_id ? 'selected' : ''}>${esc(u.name)}${u.role !== 'repartidor' ? ' · ' + esc(ROLE[u.role] || u.role) : ''}${u.active ? '' : ' (inactivo)'}</option>`).join('')}</select></label>
      <label class="f">Tipo de entrega<select name="e_kind"><option value="ruta" ${ev.kind !== 'mostrador' ? 'selected' : ''}>En ruta (domicilio)</option><option value="mostrador" ${ev.kind === 'mostrador' ? 'selected' : ''}>En mostrador (oficina)</option></select></label>
      <label class="f">Fecha y hora<input type="datetime-local" name="e_created_at" value="${toLocal(ev.created_at)}" /></label></div>
      <label class="f">Notas de la recepción<input name="e_notes" value="${esc(ev.notes || '')}" /></label>
      <b style="margin-top:6px">Evidencia</b>
      <div class="grid g3" style="gap:10px">${[['foto', 'photo_path', ev.result === 'entregado' ? '📸 Foto del paquete (con el Telmex S/N)' : '📸 Foto (fachada / lugar)'], ...(ev.result === 'entregado' ? [['fachada', 'facade_photo_path', '🏠 Foto de la fachada'], ['producto', 'product_photo_path', '📦 Foto del producto']] : [])].map(([k, col, l]) => `
        <div class="stack" style="gap:4px"><small><b>${l}</b></small>
          <a id="evA_${k}" href="${ev[col] ? '/uploads/' + esc(ev[col]) : '#'}" target="_blank" ${ev[col] ? '' : 'hidden'}><img id="evI_${k}" src="${ev[col] ? '/uploads/' + esc(ev[col]) : ''}" alt="${esc(l)}" style="width:100%;max-height:140px;object-fit:cover;border-radius:8px;border:1px solid var(--line,#e5e7eb)" /></a>
          <small class="muted" id="evN_${k}" ${ev[col] ? 'hidden' : ''}>Sin foto</small>
          <label class="btn sm block">${icon('camera')} ${ev[col] ? 'Cambiar' : 'Agregar'} foto<input type="file" accept="image/*" capture="environment" data-evk="${k}" hidden /></label></div>`).join('')}</div>
      ${ev.result === 'entregado' ? `<div class="stack" style="gap:4px"><small><b>✍️ Firma de quien recibe</b></small>
        <div class="row" style="gap:10px;align-items:flex-start;flex-wrap:wrap">
          <div style="min-width:200px"><img id="evI_firma" src="${ev.signature_path ? '/uploads/' + esc(ev.signature_path) : ''}" alt="Firma" ${ev.signature_path ? '' : 'hidden'} style="max-width:260px;max-height:110px;background:#fff;border:1px solid var(--line,#e5e7eb);border-radius:8px" /><small class="muted" id="evN_firma" ${ev.signature_path ? 'hidden' : ''}>Sin firma</small></div>
          <div class="grow stack" style="gap:4px;min-width:240px"><div class="sig-wrap"><canvas id="evSig"></canvas><button type="button" class="btn sm clear" id="evSigClr">Limpiar</button></div>
            <button type="button" class="btn sm" id="evSigOk">${ev.signature_path ? 'Reemplazar firma' : 'Guardar firma'}</button></div></div></div>` : ''}
      <small class="muted">Las fotos y la firma se guardan al momento y actualizan la hoja de Google.</small></fieldset>` : ''}
  </form>`, { wide: true, footer: '<button class="btn" data-close>Cerrar</button><button class="btn primary" id="oeSave">Guardar cambios</button>' });
  const f = $('#oeF', m.el);
  const reopen = () => { m.close(); orderEditor(id); };
  $('#oeDet', m.el).onclick = () => { m.close(); orderDetail(id); };
  // evidencia de la recepción (como en la pantalla de entrega): fotos y firma, se suben al momento
  const evShow = (k, p) => { const img = $('#evI_' + k, m.el), a = $('#evA_' + k, m.el), n = $('#evN_' + k, m.el); if (img) { img.src = '/uploads/' + p; img.hidden = false; } if (a) { a.href = '/uploads/' + p; a.hidden = false; } if (n) n.hidden = true; };
  $$('[data-evk]', m.el).forEach((inp) => (inp.onchange = async () => {
    const file = inp.files?.[0]; if (!file) return;
    try { const ph = await compressImage(file); const r = await POST(`/api/evidences/${ev.id}/photo`, { kind: inp.dataset.evk, photo: ph }); evShow(inp.dataset.evk, r.path); toast('Foto guardada', 'ok'); }
    catch (e) { toast(e.message, 'bad'); } finally { inp.value = ''; }
  }));
  if ($('#evSig', m.el)) {
    const pad = signaturePad($('#evSig', m.el));
    $('#evSigClr', m.el).onclick = () => pad.clear();
    $('#evSigOk', m.el).onclick = async () => {
      const d = pad.data(); if (!d) return toast('Pide al cliente que firme en el recuadro', 'bad');
      try { const r = await POST(`/api/evidences/${ev.id}/photo`, { kind: 'firma', photo: d }); evShow('firma', r.path); pad.clear(); toast('Firma guardada', 'ok'); } catch (e) { toast(e.message, 'bad'); }
    };
  }
  $('#oeSt', m.el).onclick = () => { m.close(); statusPicker(o, () => orderEditor(id)); };
  // productos: cambios inmediatos
  $$('[data-iq]', m.el).forEach((inp) => (inp.onchange = async () => {
    try { await api('PUT', `/api/orders/${id}/items/${inp.dataset.iq}`, { qty: Number(inp.value) }); toast('Cantidad actualizada', 'ok'); reopen(); } catch (e) { toast(e.message, 'bad'); }
  }));
  $$('[data-isn]', m.el).forEach((b) => (b.onclick = () => { m.close(); assignSerialManual(o); }));
  // quitar un S/N (también de un pedido entregado: si fue error de captura se borra; si existe, regresa al inventario)
  $$('[data-snx]', m.el).forEach((b) => (b.onclick = async () => {
    if (!(await confirmDlg(`¿Quitar el S/N ${b.dataset.sns} de este pedido?${o.status === 'entregado' ? ' Como el pedido está entregado, también baja una pieza de ese producto.' : ''}`))) return;
    try { const r = await api('DELETE', `/api/orders/${id}/serials/${b.dataset.snx}`); toast(r.how === 'borrado' ? `${b.dataset.sns} borrado (era error de captura)` : `${b.dataset.sns} regresó al inventario`, 'ok'); render(); reopen(); } catch (e) { toast(e.message, 'bad'); }
  }));
  // corregir un S/N (error de dedo o cambiarlo por otro del inventario)
  $$('[data-sne]', m.el).forEach((b) => (b.onclick = async () => {
    const nv = prompt(`Corregir el S/N ${b.dataset.sne} por:`, b.dataset.sne);
    if (!nv || nv.trim().toUpperCase() === b.dataset.sne) return;
    try { const r = await POST(`/api/orders/${id}/serials/fix`, { old_serial: b.dataset.sne, new_serial: nv.trim().toUpperCase() }); toast(`S/N corregido${r.how === 'intercambiado' ? ' (el anterior regresó al inventario)' : ''}`, 'ok'); render(); reopen(); } catch (e) { toast(e.message, 'bad'); }
  }));
  $('#oeAdd', m.el).onclick = async () => {
    const pid = Number($('#oePr', m.el).value), qty = Number($('#oeQty', m.el).value) || 1;
    const sn = $('#oeSn', m.el).value.trim().toUpperCase();
    const ser = $('#oePr', m.el).selectedOptions[0]?.dataset.s === '1';
    if (ser && !sn && !(await confirmDlg('Este producto lleva número de serie y no escribiste ninguno. ¿Agregarlo sin S/N?'))) return;
    try { await POST(`/api/orders/${id}/items`, { product_id: pid, qty, serials: sn ? sn.split(/[\s,]+/).filter(Boolean) : [] }); toast('Producto agregado', 'ok'); render(); reopen(); } catch (e) { toast(e.message, 'bad'); }
  };
  // guardar cliente, pedido y recepción (solo lo que cambió)
  $('#oeSave', m.el).onclick = async () => {
    const d = Object.fromEntries(new FormData(f));
    const pick = (pre) => Object.fromEntries(Object.entries(d).filter(([k]) => k.startsWith(pre)).map(([k, v]) => [k.slice(pre.length), v]));
    try {
      const cu = pick('c_'), cuCh = Object.fromEntries(Object.entries(cu).filter(([k, v]) => String(v) !== String(c[k] ?? '')));
      if (Object.keys(cuCh).length) await api('PUT', '/api/customers/' + o.customer_id, cuCh);
      await api('PUT', `/api/orders/${id}/edit`, pick('o_'));
      if (ev) {
        const e = pick('e_'); if (e.created_at) e.created_at = new Date(e.created_at).toISOString();
        // solo se manda el repartidor o el tipo si cambiaron (para no tocar lo que ya estaba)
        if (String(e.driver_id || '') === String(ev.driver_id || '')) delete e.driver_id;
        if ((e.kind || 'ruta') === (ev.kind === 'mostrador' ? 'mostrador' : 'ruta')) delete e.kind;
        await api('PUT', '/api/evidences/' + ev.id, e);
      }
      toast('Cambios guardados', 'ok'); m.close(); render();
    } catch (e) { toast(e.message, 'bad'); }
  };
  setTimeout(() => f.c_name?.focus(), 80);
}
// Cambiar el estado de un pedido desde cualquier pantalla: elegir el estado y luego sus datos (motivo, quién recibió…)
function statusPicker(order, onDone) {
  const admin = store.user.role === 'admin';
  // entregado o cancelado: solo el administrador, con motivo (anular la entrega o reabrir el pedido)
  const opts = order.status === 'entregado' ? (admin ? [['pendiente', 'Anular entrega → Pendiente', 'No se entregó: sale de entregados, el módem regresa al inventario y queda por volver a asignar'],
      ['fallido', 'Anular entrega → Fallido', 'Fue un intento no exitoso, con motivo'], ['cancelado', 'Anular entrega → Cancelado', 'No se entregó y ya no va']] : [])
    : order.status === 'cancelado' ? (admin ? [['pendiente', 'Reabrir pedido → Pendiente', 'Vuelve a quedar por asignar (el cliente debe estar activo)']] : [])
    : [['pendiente', 'Pendiente', 'Quitar de la ruta / reprogramar'], ['fallido', 'Fallido', 'Intento no exitoso, con motivo'],
      ...(admin ? [['entregado', 'Entregado', 'Registro manual (sin foto ni firma)']] : []), ['cancelado', 'Cancelado', 'Regresa la pieza al inventario']]
      .filter(([k]) => k !== order.status);
  if (!opts.length) return toast('Solo el administrador puede cambiar un pedido ' + order.status, 'bad');
  const m = modal(`Estado del pedido ${order.tracking_code}`, `<p style="margin-top:0">Estado actual: ${badge(order.status)}</p>
    <div class="stack">${opts.map(([k, l, d]) => `<button class="btn block" data-st="${k}" style="justify-content:flex-start;text-align:left"><span><b>${l}</b><br><small class="muted">${d}</small></span></button>`).join('')}</div>`,
    { footer: '<button class="btn" data-close>Cerrar</button>' });
  $$('[data-st]', m.el).forEach((b) => (b.onclick = () => { m.close(); bulkStatus(b.dataset.st, 'orders', [order.id], onDone, order.status); }));
}
function bulkStatus(status, kind, ids, onDone, from) {
  if (!status) return toast('Elige el nuevo estado', 'bad');
  if (!ids.length) return;
  const what = `${ids.length} ${kind === 'customers' ? `cliente${ids.length === 1 ? '' : 's'} (sus pedidos activos)` : `pedido${ids.length === 1 ? '' : 's'}`}`;
  const T = {
    pendiente: ['Regresar a pendiente', `Los pedidos de ${what} salen de su ruta y quedan pendientes para volver a asignarse.`],
    fallido: ['Registrar intento fallido', `Se registra un intento no exitoso para ${what}.`],
    entregado: ['Registrar entrega manual', `Se marcan como entregados ${what}. Úsalo cuando la entrega ocurrió y no se registró en la app (puedes adjuntar la foto que te mandó el repartidor); queda en la bitácora con tu nombre.`],
    cancelado: ['Cancelar pedidos', `Se cancelan los pedidos de ${what}. Las piezas regresan al inventario y se liberan los números de serie.`],
  }[status];
  const m = modal(T[0], `<form id="bsF" class="stack"><p style="margin:0">${T[1]}</p>
    ${['entregado', 'cancelado'].includes(from) ? `<div class="info-bar">${from === 'entregado' ? 'Se anula la entrega: deja de contar como entregado (también para el repartidor), el módem y la pieza regresan al inventario del almacén. La fila de la pestaña Entregas en Google Sheets no se borra sola.' : 'Se reabre el pedido cancelado.'} Queda en la bitácora con tu nombre.</div>` : ''}
    ${['pendiente', 'cancelado'].includes(status) && kind === 'orders' && store.user.role === 'admin' ? `<label class="f"><span>Motivo del cambio ${['entregado', 'cancelado'].includes(from) ? '*' : '<small class="muted">(obligatorio si hay pedidos entregados o cancelados)</small>'}</span><input name="note" maxlength="300" ${['entregado', 'cancelado'].includes(from) ? 'required' : ''} placeholder="Por qué se cambia" /></label>` : ''}
    ${status === 'pendiente' ? `<label class="f"><span>Nueva fecha de entrega <small class="muted">(opcional)</small></span><input type="date" name="date" /></label>` : ''}
    ${status === 'fallido' ? `<label class="f">Motivo *<select name="reason" required>${FAIL_REASONS.map((r) => `<option>${esc(r)}</option>`).join('')}</select></label>` : ''}
    ${status === 'entregado' ? `<label class="f">¿Quién recibió? *<input name="receiver_name" required placeholder="Nombre de quien recibió" /></label><div id="bsSn"></div>` : ''}
    ${['fallido', 'entregado'].includes(status) ? `<div><label class="btn block">${icon('camera')} Adjuntar foto de evidencia <small class="muted">(opcional)</small><input type="file" accept="image/*" id="bsPhoto" hidden /></label><img id="bsPrev" class="photo-prev" hidden alt="Foto" /></div>
      <label class="f">Nota<input name="note" maxlength="300" placeholder="Detalle para la bitácora" /></label>
      <label class="row"><input type="checkbox" name="notify" /> Avisar a los clientes (WhatsApp / SMS / correo según la configuración)</label>` : ''}</form>`,
    { footer: `<button class="btn" data-close>Volver</button><button class="btn ${status === 'cancelado' ? 'bad' : 'primary'}" id="bsGo">${T[0]}</button>` });
  // entrega manual: un campo de Telmex S/N por cada pieza que le falta a cada pedido
  if (status === 'entregado' && kind !== 'customers') {
    const box = $('#bsSn', m.el);
    box.innerHTML = '<small class="muted">Revisando números de serie…</small>';
    Promise.all(ids.slice(0, 60).map((id) => GET('/api/orders/' + id).catch(() => null))).then((os) => {
      const need = os.filter((o) => o && o.serials_missing > 0);
      box.innerHTML = need.length ? `<b>Telmex S/N *</b> <small class="muted">el de la etiqueta «Telmex S/N» (HWTC…), no el PROD ID</small>` + need.map((o) => Array.from({ length: o.serials_missing }, (_, i) => `<label class="f" style="margin-top:6px"><span class="mono">${esc(o.tracking_code)}</span> · ${esc(o.customer_name || '')}${o.serials_missing > 1 ? ` (pieza ${i + 1})` : ''}<input data-bssn="${o.id}" required autocomplete="off" placeholder="HWTC…" style="text-transform:uppercase" pattern="\\s*[Hh][Ww][Tt][Cc][0-9A-Fa-f]{8}\\s*" title="Telmex S/N: HWTC + 8 caracteres" /></label>`).join('')).join('') : '';
    });
  }
  let bsPhoto = null;
  $('#bsPhoto', m.el)?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    bsPhoto = await compressImage(file, 1600, 0.8);
    $('#bsPrev', m.el).src = bsPhoto; $('#bsPrev', m.el).hidden = false;
  });
  $('#bsGo', m.el).onclick = async (e) => {
    const f = $('#bsF', m.el);
    if (!f.reportValidity()) return;
    const btn = e.currentTarget;
    const fd = Object.fromEntries(new FormData(f));
    if (bsPhoto) fd.photo = bsPhoto;
    const sns = $$('[data-bssn]', m.el);
    if (sns.length) { fd.serials = {}; for (const x of sns) (fd.serials[x.dataset.bssn] ||= []).push(x.value.trim().toUpperCase()); }
    btn.disabled = true;
    try {
      const r = await POST('/api/orders/bulk-status', { status, ...fd, notify: !!f.notify?.checked, [kind === 'customers' ? 'customer_ids' : 'order_ids']: ids });
      toast(`${r.changed} pedido(s) ahora están ${STATUS[status].toLowerCase()}${r.skipped.length ? ` · ${r.skipped.length} no cambiaron` : ''}`, r.skipped.length ? '' : 'ok');
      m.close();
      const after = () => (onDone ? onDone(r) : render());
      if (r.skipped.length) modal('Pedidos que no cambiaron', `<div class="table-wrap"><table><tbody>${r.skipped.map((x) => `<tr><td class="mono">${esc(x.tracking_code)}</td><td>${esc(x.reason)}</td></tr>`).join('')}</tbody></table></div>`, { footer: '<button class="btn primary" data-close>Entendido</button>', onClose: after });
      else after();
    } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  };
}

// ================= Selección de entregas en el mapa (lazo o toque) =================
// Solo se pueden mover las que aún no salen: pendientes o asignadas (no cargadas, entregadas ni fallidas).
// Modo dibujo en el mapa: en el teléfono el dedo dibuja en lugar de mover el mapa o la página (Android y iPhone)
function lassoMode(map, on) {
  const c = map.getContainer();
  c.classList.toggle('lasso-on', on);
  c.style.touchAction = on ? 'none' : '';
  for (const h of ['dragging', 'touchZoom', 'doubleClickZoom', 'boxZoom', 'tap']) map[h] && (on ? map[h].disable() : map[h].enable());
  if (on) map.closePopup();
  if (!c.__lassoTouch) {
    // iPhone: hay que cancelar el gesto táctil (no pasivo) para que no desplace la página
    const stop = (e) => { if (c.classList.contains('lasso-on') && e.touches.length === 1) e.preventDefault(); };
    c.addEventListener('touchstart', stop, { passive: false });
    c.addEventListener('touchmove', stop, { passive: false });
    c.__lassoTouch = true;
  }
}
function mapSelection(v, map, pins, drivers, date, routes = []) {
  const movable = pins.filter((p) => ['pendiente', 'asignado'].includes(p.s.status) || (p.s.status === 'fallido' && !p.s.route_id));
  const sel = new Set();
  let mode = null;
  const bar = $('#mapSelBar', v);
  const box = map.getContainer();
  const mark = (p, on) => {
    if (p.mk.setStyle) p.mk.setStyle(on ? { ...p.mk._base, color: '#ef7d2d', fillColor: '#ef7d2d', weight: 3, radius: 8 } : p.mk._base);
    else if (p.mk._icon) p.mk._icon.classList.toggle('pin-sel', on);
  };
  // carga de cada repartidor en la fecha: paradas pendientes en su ruta y horas estimadas
  const work = Number(SETTINGS.workday_minutes) || 540;
  const load = (d) => { const rs = routes.filter((r) => r.driver_id === d.id); return { stops: rs.reduce((a, r) => a + Math.max(0, (r.stops || 0) - (r.delivered || 0) - (r.failed || 0)), 0), min: rs.reduce((a, r) => a + (r.est_minutes || 0), 0) }; };
  const loadTxt = (d) => { const l = load(d); const cap = d.capacity || 30; return `${l.stops}/${cap}${l.min ? ' · ' + fmtN(l.min / 60, 1) + ' h' : ''}`; };
  const draw = () => {
    movable.forEach((p) => mark(p, sel.has(p.s.id)));
    $('#selClear', v).hidden = !sel.size;
    bar.hidden = !sel.size;
    if (!sel.size) return;
    const act = drivers.filter((d) => d.active);
    const prev = { d: $('#msDrv', bar)?.value, f: $('#msDate', bar)?.value };
    const list = movable.filter((p) => sel.has(p.s.id));
    const from = [...new Set(list.map((p) => p.s.driver_name || 'sin ruta'))];
    bar.innerHTML = `<b>${sel.size} entrega${sel.size === 1 ? '' : 's'}</b><small class="muted">${esc(from.join(', '))}</small>
      <select id="msDrv"><option value="">Asignar a…</option>${act.map((d) => { const l = load(d); const over = l.stops + sel.size > (d.capacity || 30) || l.min > work; return `<option value="${d.id}">${over ? '⚠ ' : ''}${esc(d.name)} · ${loadTxt(d)}</option>`; }).join('')}</select>
      <button type="button" class="btn" id="msPick" title="Elegir por oficina, carga y productividad">${icon('users')} Elegir</button>
      <input type="date" id="msDate" value="${prev.f || date}" />
      <button class="btn primary" id="msGo">${icon('route')} Asignar y optimizar</button>
      <button class="btn" id="msSplit" title="Reparte lo marcado entre varios repartidores en zonas compactas y parejas">${icon('users')} Repartir entre varios</button>
      <small id="msWarn" class="muted"></small>`;
    if (prev.d) $('#msDrv', bar).value = prev.d;
    const warn = () => { const d = act.find((x) => String(x.id) === $('#msDrv', bar).value); if (!d) return ($('#msWarn', bar).textContent = ''); const l = load(d); const tot = l.stops + sel.size; $('#msWarn', bar).innerHTML = `${esc(d.name)} quedaría con <b>${tot}</b> de ${d.capacity || 30}${tot > (d.capacity || 30) ? ' <b style="color:var(--bad)">· pasa su capacidad</b>' : ''}`; };
    $('#msDrv', bar).onchange = warn; warn();
    $('#msPick', bar).onclick = async () => { const d = await driverPicker({ date: $('#msDate', bar).value || date, need: sel.size, title: `Asignar ${sel.size} entrega(s) a…` }); if (!d) return; const s2 = $('#msDrv', bar); if (![...s2.options].some((o) => o.value === String(d.id))) s2.insertAdjacentHTML('beforeend', `<option value="${d.id}">${esc(d.name)}</option>`); s2.value = String(d.id); warn(); };
    $('#msSplit', bar).onclick = async () => {
      // primero se eligen visualmente (oficina, carga, productividad); luego se confirma la fecha
      const chosen = await driverPicker({ date: $('#msDate', bar).value || date, need: Math.ceil(sel.size / 2), title: `Repartir ${sel.size} entregas: elige repartidores`, multi: true });
      if (!chosen) return;
      const pre = new Set(chosen.map((d) => d.id));
      const m2 = modal(`Repartir ${sel.size} entregas entre varios`, `<p class="muted" style="margin-top:0">Se forman zonas compactas (pedidos cercanos entre sí), una por repartidor, en proporción a lo que le queda de capacidad. Cada ruta se optimiza sola.</p>
        <div class="stack" style="max-height:50vh;overflow:auto">${act.map((d) => `<label class="row" style="gap:8px"><input type="checkbox" value="${d.id}" ${pre.has(d.id) ? 'checked' : ''} /> <span class="grow">${esc(d.name)}</span><small class="muted">${loadTxt(d)}</small></label>`).join('')}</div>
        <label class="f" style="margin-top:8px">Fecha<input type="date" id="spD" value="${$('#msDate', bar).value || date}" /></label>`,
        { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="spGo">Repartir y optimizar</button>' });
      $('#spGo', m2.el).onclick = async (e2) => {
        const ids = $$('input[type=checkbox]:checked', m2.el).map((x) => Number(x.value));
        if (ids.length < 2) return toast('Elige al menos dos repartidores', 'bad');
        e2.currentTarget.disabled = true;
        try {
          const r = await POST('/api/routes/auto', { date: $('#spD', m2.el).value, driver_ids: ids, order_ids: [...sel] });
          toast(`${r.created.reduce((a, x) => a + x.stops, 0)} entregas en ${r.created.length} rutas${r.overflow.length ? ` · ${r.overflow.length} sin lugar (capacidad o sin ubicación)` : ''}`, r.overflow.length ? '' : 'ok');
          m2.close(); render();
        } catch (er) { toast(er.message, 'bad'); e2.currentTarget.disabled = false; }
      };
    };
    $('#msGo', bar).onclick = async (e) => {
      const btn = e.currentTarget;
      const drv = $('#msDrv', bar);
      if (!drv.value) return toast('Elige el repartidor', 'bad');
      btn.disabled = true;
      try {
        const r = await POST('/api/routes/assign', { driver_id: drv.value, date: $('#msDate', bar).value, order_ids: [...sel] });
        toast(`${r.assigned} entrega(s) a ${r.driver}; ruta optimizada${r.skipped.length ? ` · ${r.skipped.length} no se movieron` : ''}`, r.skipped.length ? '' : 'ok');
        render();
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    };
  };
  const setMode = (m) => {
    mode = mode === m ? null : m;
    $('#selLasso', v).classList.toggle('primary', mode === 'lasso');
    $('#selTap', v).classList.toggle('primary', mode === 'tap');
    lassoMode(map, mode === 'lasso');
    $('#selHint', v).textContent = mode === 'lasso' ? 'Encierra con el dedo o el ratón las entregas que quieras (puedes dibujar varias zonas).'
      : mode === 'tap' ? 'Toca cada pin para agregarlo o quitarlo.' : 'Selecciona entregas en el mapa para asignarlas y optimizar su ruta.';
  };
  $('#selLasso', v).onclick = () => setMode('lasso');
  $('#selTap', v).onclick = () => setMode('tap');
  $('#selZip', v)?.addEventListener('change', (e) => { const z = e.target.value; e.target.value = ''; if (!z) return; let n = 0; for (const p of movable) if (!p.s.route_id && String(p.s.customer_zip || '').replace(/\D/g, '').slice(0, 5) === z && !sel.has(p.s.id)) { sel.add(p.s.id); n++; } toast(`CP ${z}: ${n} entrega(s) marcadas`, n ? 'ok' : ''); draw(); });
  $('#selClear', v).onclick = () => { sel.clear(); draw(); };
  // tocar pines
  for (const p of movable) p.mk.on('click', (e) => {
    if (mode !== 'tap') return;
    e.target.closePopup();
    sel.has(p.s.id) ? sel.delete(p.s.id) : sel.add(p.s.id);
    draw();
  });
  // lazo: se dibuja con el puntero y se toman los pines que quedan adentro
  const inside = (pt, poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = [poly[i].lng, poly[i].lat], [xj, yj] = [poly[j].lng, poly[j].lat];
      if (yi > pt.lat !== yj > pt.lat && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  let path = null, line = null;
  box.addEventListener('pointerdown', (e) => {
    if (mode !== 'lasso' || e.button > 0 || !e.isPrimary) return;
    e.preventDefault(); e.stopPropagation();
    try { box.setPointerCapture?.(e.pointerId); } catch {}
    path = [map.mouseEventToLatLng(e)];
    line = L.polyline(path, { color: '#ef7d2d', weight: 3, dashArray: '6 6' }).addTo(map);
  }, true);
  box.addEventListener('pointermove', (e) => {
    if (!path || !e.isPrimary) return;
    e.preventDefault();
    const ll = map.mouseEventToLatLng(e), last = path[path.length - 1];
    if (last && map.latLngToContainerPoint(last).distanceTo(map.latLngToContainerPoint(ll)) < 3) return;
    path.push(ll);
    line.setLatLngs(path);
  }, true);
  const finish = () => {
    if (!path) return;
    const poly = path; path = null;
    map.removeLayer(line); line = null;
    if (poly.length < 3) return;
    const shape = L.polygon(poly, { color: '#ef7d2d', weight: 2, fillOpacity: 0.08 }).addTo(map);
    setTimeout(() => map.removeLayer(shape), 1200);
    let n = 0;
    for (const p of movable) if (inside(p.mk.getLatLng(), poly) && !sel.has(p.s.id)) { sel.add(p.s.id); n++; }
    const skipped = pins.filter((p) => !movable.includes(p) && inside(p.mk.getLatLng(), poly)).length;
    toast(`${n} entrega(s) agregadas${skipped ? ` · ${skipped} ya cargadas o cerradas no se pueden mover` : ''}`, n ? 'ok' : '');
    draw();
  };
  box.addEventListener('pointerup', finish, true);
  box.addEventListener('pointercancel', finish, true);
}

// ================= Almacenes y existencias =================
async function fillWarehouseSelect(sel, { located = false } = {}) {
  try {
    const ws = (await GET('/api/warehouses')).filter((w) => w.active && (!located || w.lat != null));
    sel.innerHTML = ws.map((w) => `<option value="${w.id}" ${w.is_default ? 'selected' : ''}>${esc(w.name)}${w.is_default ? ' (principal)' : ''}</option>`).join('');
  } catch {}
}
function stockBreakdown(bd) {
  const whs = bd.warehouses.filter((w) => w.active);
  modal('Existencias: dónde está cada unidad', `<p class="muted" style="margin-top:0">Para equipos con número de serie se cuenta cada equipo por almacén. "Apartado" son unidades ya comprometidas en pedidos abiertos.</p>
    <div class="table-wrap"><table><thead><tr><th>Producto</th>${whs.map((w) => `<th class="r">${esc(w.name)}</th>`).join('')}<th class="r">Con repartidores</th><th class="r">🔓 Abierto</th><th class="r"><b>Total</b></th><th class="r">Apartado en pedidos</th></tr></thead><tbody>
    ${bd.products.map((p) => `<tr><td><b>${esc(p.name)}</b><br><small class="muted">${esc(p.sku)}${p.serialized ? ' · S/N' : ''}</small></td>
      ${whs.map((w, i) => `<td class="r num">${p.warehouses ? p.warehouses.find((x) => x.id === w.id)?.n || 0 : i === 0 ? `${p.in_warehouses}<br><small class="muted">sin desglose</small>` : '—'}</td>`).join('')}
      <td class="r num">${p.drivers}</td><td class="r num">${p.open}</td><td class="r num"><b>${p.total}</b></td><td class="r num">${p.reserved}</td></tr>`).join('')}
    </tbody></table></div>
    <small class="muted">Los productos sin número de serie se llevan como una sola existencia (se muestran en el almacén principal).</small>`, { wide: true, footer: '<button class="btn primary" data-close>Cerrar</button>' });
}
function warehouseForm(w) {
  w = w || {};
  const m = modal(w.id ? `Editar ${w.name}` : 'Nueva oficina / almacén', `<form id="whF" class="stack">
    <div class="grid g3"><label class="f">Nombre *<input name="name" required value="${esc(w.name)}" placeholder="Oficina Mexicali" /></label><label class="f">Ciudades que atiende<input name="city" value="${esc(w.city)}" placeholder="Mexicali, San Luis Río Colorado" /></label><label class="f">Encargado<input name="manager" value="${esc(w.manager)}" /></label></div>
    <small class="muted">Separa las ciudades con comas. Los clientes nuevos de esas ciudades quedan automáticamente en esta oficina.</small>
    <div class="grid g2"><label class="f">Domicilio de la oficina<div class="row"><input name="address" class="grow" value="${esc(w.address)}" placeholder="Calle, número, colonia" /><button type="button" class="btn" id="whGeo">${icon('live')} Ubicar</button></div></label><label class="f">Teléfono<input name="phone" type="tel" value="${esc(w.phone)}" /></label></div>
    <small class="muted">Escribe el domicilio y toca <b>Ubicar</b>, o toca el mapa para fijar el punto exacto. Es la referencia de los mapas de esta oficina y el punto de salida de las rutas de sus repartidores.</small>
    <div id="whMap" class="map sm"></div><small class="muted num" id="whCoords">${w.lat ? `${w.lat.toFixed(5)}, ${w.lng.toFixed(5)}` : 'Sin ubicación'}</small>
    <input type="hidden" name="lat" value="${w.lat ?? ''}" /><input type="hidden" name="lng" value="${w.lng ?? ''}" />
    ${w.id ? `<label class="row"><input type="checkbox" name="is_default" ${w.is_default ? 'checked disabled' : ''} /> Almacén principal (punto de salida por omisión)</label>
      ${w.is_default ? '' : `<label class="row"><input type="checkbox" name="active" ${w.active ? 'checked' : ''} /> Activo</label>`}` : ''}</form>`,
    { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="whSave">Guardar</button>' });
  const f = $('#whF', m.el);
  const map = makeMap($('#whMap', m.el), w.lat ? [w.lat, w.lng] : null, w.lat ? 15 : 12);
  let mk = w.lat ? L.marker([w.lat, w.lng]).addTo(map) : null;
  const setWh = (ll, zoom) => { f.lat.value = ll.lat.toFixed(6); f.lng.value = ll.lng.toFixed(6); $('#whCoords', m.el).textContent = `${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}`; if (mk) mk.setLatLng(ll); else mk = L.marker(ll).addTo(map); if (zoom) map.setView(ll, 16); };
  map.on('click', (e) => setWh(e.latlng));
  $('#whGeo', m.el).onclick = async () => {
    const q = [f.address.value, f.city.value, 'Baja California'].filter((x) => String(x).trim()).join(', ');
    if (!f.address.value.trim()) return toast('Escribe el domicilio', 'bad');
    try {
      void q;
      const g = await GET(`/api/geocode?address=${encodeURIComponent(f.address.value)}&city=${encodeURIComponent(f.city.value || '')}`);
      if (g.lat != null && g.quality !== 'ciudad') { setWh({ lat: g.lat, lng: g.lng }, true); toast('Ubicado: revisa el punto y ajústalo tocando el mapa si hace falta', 'ok'); }
      else toast('No se encontró el domicilio: toca el mapa para marcarlo', 'bad');
    } catch { toast('Geocodificador no disponible: toca el mapa para marcarlo', 'bad'); }
  };
  setTimeout(() => map.invalidateSize(), 200);
  $('#whSave', m.el).onclick = async () => {
    if (!f.reportValidity()) return;
    const b = Object.fromEntries(new FormData(f));
    if (w.id) { b.is_default = !!f.is_default?.checked && !w.is_default; if (!w.is_default) b.active = !!f.active?.checked; }
    try { if (w.id) await PUT('/api/warehouses/' + w.id, b); else await POST('/api/warehouses', b); toast('Almacén guardado', 'ok'); m.close(); render(); }
    catch (e) { toast(e.message, 'bad'); }
  };
}
// Aviso: parte de las series del almacén respaldan lo que sus repartidores ya traen por cantidad
const xferCap = (w, n) => (w && n > w.units ? `<div class="chip warn" style="white-space:normal;text-align:left">Se pueden traspasar <b>${fmtN(w.units)}</b> de estas ${fmtN(n)} series; las demás corresponden a equipos que ya traen sus repartidores por cantidad.</div>` : '');
// Traspaso entre almacenes: origen → destino, elegir equipos (lista, búsqueda, pegar o escanear) y referencia
async function transferDialog(whs, fromId) {
  const act = whs.filter((w) => w.active);
  const mine = store.user.role === 'admin' ? null : (await GET('/api/offices').catch(() => []))[0]?.id;
  if (mine) fromId = mine;
  if (act.length < 2) return toast('Da de alta otro almacén para poder hacer traspasos', 'bad');
  const opt = (sel) => act.map((w) => `<option value="${w.id}" ${w.id === sel ? 'selected' : ''}>${esc(w.name)}${w.is_default ? ' (principal)' : ''}</option>`).join('');
  const from0 = fromId || (act.find((w) => w.is_default) || act[0]).id;
  const to0 = (act.find((w) => w.id !== from0) || {}).id;
  const m = modal('Traspaso entre almacenes', `<div class="stack">
    <div class="grid g2"><label class="f">Sale de<select id="xFrom" ${mine ? 'disabled' : ''}>${opt(from0)}</select></label><label class="f">Entra a<select id="xTo">${opt(to0)}</select></label></div>
    <label class="f">Referencia<input id="xRef" maxlength="80" placeholder="Ej. Traspaso del ${today()}, vale, quién lo lleva…" /></label>
    <div class="row"><input id="xQ" class="grow" placeholder="Buscar S/N o producto" autocomplete="off" /><button class="btn sm primary" id="xAll">${icon('check')} Seleccionar todo</button><button class="btn sm" id="xNone">Quitar selección</button><button class="btn sm" id="xScan">${icon('scan')} Escanear</button></div>
    <div id="xCap"></div>
    <div class="table-wrap" style="max-height:300px" id="xList"><p class="muted">Cargando…</p></div>
    <label class="f">…o pega los números de serie (uno por línea)<textarea id="xPaste" rows="3" placeholder="HWTCDE658DM1003&#10;HWTCDE659AM1196"></textarea></label>
    <details><summary class="muted">Traspasos recientes</summary><div id="xHist" class="table-wrap" style="max-height:220px"></div></details>
  </div>`, { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="xGo">Traspasar</button>', onClose: () => render() });
  const $m = (s) => $(s, m.el);
  excelSerialsInto($m('#xPaste'));
  const picked = new Set();
  let rows = [];
  const count = () => {
    const extra = $m('#xPaste').value.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean).length;
    const n = picked.size + extra;
    $m('#xGo').textContent = n ? `Traspasar ${n} equipo${n === 1 ? '' : 's'}` : 'Traspasar';
  };
  const draw = () => {
    const q = $m('#xQ').value.trim().toLowerCase();
    const vis = rows.filter((s) => !q || (s.serial + ' ' + s.product_name).toLowerCase().includes(q));
    $m('#xList').innerHTML = rows.length ? `<table><thead><tr><th style="width:30px"></th><th>S/N</th><th>Producto</th><th>Pedido</th></tr></thead><tbody>${vis.map((s) => `<tr><td><input type="checkbox" data-x="${esc(s.serial)}" ${picked.has(s.serial) ? 'checked' : ''} /></td><td class="mono">${esc(s.serial)}</td><td><small>${esc(s.product_name)}</small></td><td><small class="muted">${s.tracking_code ? esc(s.tracking_code) : 'Libre'}</small></td></tr>`).join('') || '<tr><td colspan="4" class="muted">Nada coincide con la búsqueda</td></tr>'}</tbody></table><small class="muted" id="xSum">${rows.length} equipos en este almacén · ${picked.size} seleccionados</small>`
      : '<p class="muted">Este almacén no tiene equipos con S/N.</p>';
    $$('[data-x]', m.el).forEach((c) => (c.onchange = () => { c.checked ? picked.add(c.dataset.x) : picked.delete(c.dataset.x); const sm = $m('#xSum'); if (sm) sm.textContent = `${rows.length} equipos en este almacén · ${picked.size} seleccionados`; count(); }));
    count();
  };
  const load = async () => {
    picked.clear(); $m('#xList').innerHTML = '<p class="muted">Cargando…</p>';
    const [list, ws] = await Promise.all([GET(`/api/warehouses/${$m('#xFrom').value}/serials`), GET('/api/warehouses').catch(() => whs)]);
    rows = list;
    $m('#xCap').innerHTML = xferCap(ws.find((w) => String(w.id) === $m('#xFrom').value), rows.length);
    draw();
  };
  const hist = async () => {
    const h = await GET('/api/warehouse-transfers').catch(() => []);
    $m('#xHist').innerHTML = h.length ? `<table><tbody>${h.map((x) => `<tr><td><small>${fmtDT(x.created_at)}</small><br><small class="muted">${esc(x.user_name || '')}</small></td><td><b>${esc(x.detail)}</b><br><small class="mono muted">${esc(x.serials.length > 120 ? x.serials.slice(0, 120) + '…' : x.serials)}</small></td><td class="r num"><b>${x.n}</b></td></tr>`).join('')}</tbody></table>` : '<p class="muted">Aún no hay traspasos.</p>';
  };
  $m('#xFrom').onchange = () => { if ($m('#xFrom').value === $m('#xTo').value) $m('#xTo').value = String((act.find((w) => String(w.id) !== $m('#xFrom').value) || {}).id); load(); };
  $m('#xTo').onchange = () => { if ($m('#xFrom').value === $m('#xTo').value) toast('Elige un almacén de destino distinto al de origen', 'bad'); };
  $m('#xQ').oninput = draw;
  $m('#xPaste').oninput = count;
  $m('#xAll').onclick = () => { const q = $m('#xQ').value.trim().toLowerCase(); rows.filter((s) => !q || (s.serial + ' ' + s.product_name).toLowerCase().includes(q)).forEach((s) => picked.add(s.serial)); draw(); };
  $m('#xNone').onclick = () => { picked.clear(); draw(); };
  $m('#xScan').onclick = () => openScanner({ title: 'Escanear equipos a traspasar', continuous: true, onCode: async (c) => {
    const sn = c.trim().replace(/^S\/?N[:\s]*/i, '').toUpperCase();
    const hit = rows.find((s) => s.serial.toUpperCase() === sn);
    if (!hit) throw new Error(`${sn} no está en ${$m('#xFrom').selectedOptions[0].text}`);
    picked.add(hit.serial); draw(); return hit.product_name;
  } });
  $m('#xGo').onclick = async (e) => {
    const btn = e.currentTarget;
    const from = $m('#xFrom'), to = $m('#xTo');
    if (from.value === to.value) return toast('El almacén de origen y el de destino son el mismo', 'bad');
    const serials = [...picked, ...$m('#xPaste').value.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean)];
    if (!serials.length) return toast('Marca, escanea o pega los equipos a traspasar', 'bad');
    if (!(await confirmDlg(`¿Traspasar ${serials.length} equipo(s) de ${from.selectedOptions[0].text} a ${to.selectedOptions[0].text}?`))) return;
    btn.disabled = true;
    try {
      const r = await POST(`/api/warehouses/${to.value}/transfer`, { serials, from_id: Number(from.value), reference: $m('#xRef').value });
      toast(`${r.moved} equipo(s) traspasados a ${to.selectedOptions[0].text}`, r.moved ? 'ok' : 'bad');
      if (r.errors.length) modal('Equipos que no se traspasaron', `<div class="table-wrap"><table><tbody>${r.errors.map((x) => `<tr><td class="mono">${esc(x.serial)}</td><td>${esc(x.error)}</td></tr>`).join('')}</tbody></table></div>`, { footer: '<button class="btn primary" data-close>Entendido</button>' });
      $m('#xPaste').value = ''; btn.disabled = false; await load(); hist();
    } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  };
  load(); hist();
}
// ================= Oficinas foráneas por ciudad =================
async function viewOffices(v) {
  const offs = await GET('/api/offices');
  const admin = store.user.role === 'admin';
  v.innerHTML = topbar('Oficinas', `${offs.filter((o) => o.active).length > 1 ? `<button class="btn" id="ofXfer">${icon('truck')} Traspaso entre oficinas</button>` : ''}${admin ? `<button class="btn primary" id="ofNew">${icon('plus')} Nueva oficina</button>` : ''}`,
    'Cada oficina atiende una ciudad: tiene su inventario, sus clientes finales y su personal.') + `
  <div class="grid g3">${offs.map((o) => `<a class="card kpi-btn" href="#/offices/${o.id}" style="text-align:left;padding:14px;text-decoration:none;color:inherit;${o.active ? '' : 'opacity:.55'}">
      <div class="row between"><b style="font-size:17px">${esc(o.name)}</b>${o.is_default ? '<span class="chip ok">Principal</span>' : ''}${o.active ? '' : '<span class="chip off">Inactiva</span>'}</div>
      <small class="muted">${icon('live')} ${esc(o.city || 'Sin ciudad')}${o.manager ? ' · ' + esc(o.manager) : ''}</small>
      <br><small class="muted">${o.address ? esc(o.address) : ''}${o.lat ? '' : `${o.address ? ' · ' : ''}<span style="color:var(--warn)">sin ubicación en el mapa</span>`}</small>
      <div style="margin-top:6px">${o.supervisor_name ? `<span class="chip ok">${icon('shield')} Supervisor: ${esc(o.supervisor_name)}</span>` : '<span class="chip warn">Sin supervisor operativo</span>'}</div>
      <div class="grid g2" style="margin-top:10px;gap:8px">
        <div><small class="muted">Equipos</small><div class="num" style="font-size:20px;font-weight:700">${fmtN(o.units)}</div><small class="muted">${fmtN(o.assignable)} por asignar</small></div>
        <div><small class="muted">Clientes</small><div class="num" style="font-size:20px;font-weight:700">${fmtN(o.customers)}</div></div>
        <div><small class="muted">Pedidos abiertos</small><div class="num" style="font-size:20px;font-weight:700;color:${o.open_orders ? 'var(--warn)' : 'inherit'}">${fmtN(o.open_orders)}</div></div>
        <div><small class="muted">Entregados este mes</small><div class="num" style="font-size:20px;font-weight:700;color:var(--ok)">${fmtN(o.delivered_month)}</div></div>
      </div>
      <small class="muted">${icon('users')} ${o.staff} persona${o.staff === 1 ? '' : 's'} · ver oficina ›</small></a>`).join('')}</div>`;
  $('#ofNew')?.addEventListener('click', () => warehouseForm(null));
  $('#ofXfer')?.addEventListener('click', async () => transferDialog(await GET('/api/warehouses')));
}

async function viewOffice(v, id) {
  const tab = new URLSearchParams(location.hash.split('?')[1] || '').get('tab') || 'inv';
  const [o, whs] = await Promise.all([GET('/api/offices/' + id), GET('/api/warehouses')]);
  const admin = store.user.role === 'admin';
  const others = whs.filter((w) => w.active && w.id !== id);
  const tabs = [['inv', 'Inventario', 'inv'], ['map', 'Mapa', 'live'], ['cli', 'Clientes', 'person'], ['ped', 'Pedidos', 'box'], ['per', 'Personal', 'users']];
  v.innerHTML = topbar(esc(o.name), `<a class="btn" href="#/offices">‹ Oficinas</a>${others.length ? `<button class="btn" id="ofX">${icon('truck')} Traspaso</button>` : ''}${admin ? `<button class="btn" id="ofEd">${icon('cog')} Editar</button>` : ''}`,
    `${o.city ? 'Atiende ' + esc(o.city) : 'Sin ciudad asignada'}${o.address ? ' · ' + esc(o.address) : ''}${o.manager ? ' · Encargado: ' + esc(o.manager) : ''}${o.phone ? ' · ' + esc(o.phone) : ''}`) + `
  <div class="card row between" style="margin-bottom:12px;padding:10px 14px"><span>${icon('shield')} <b>Supervisor operativo:</b> ${o.supervisor_name ? esc(o.supervisor_name) : '<span style="color:var(--warn)">sin asignar</span>'}</span>${admin ? `<button class="btn sm" id="ofSup">${o.supervisor_name ? 'Cambiar' : 'Asignar supervisor'}</button>` : ''}</div>
  <div class="row" style="gap:6px;margin-bottom:12px;flex-wrap:wrap">${tabs.map(([k, l, i]) => `<a class="btn ${k === tab ? 'primary' : ''}" href="#/offices/${id}?tab=${k}">${icon(i)} ${l}</a>`).join('')}</div>
  <div id="ofBody"><div class="card">Cargando…</div></div>`;
  $('#ofEd')?.addEventListener('click', () => warehouseForm(whs.find((w) => w.id === id)));
  $('#ofX')?.addEventListener('click', () => transferDialog(whs, id));
  $('#ofSup')?.addEventListener('click', () => officeSupervisor(o));
  const body = $('#ofBody');

  if (tab === 'inv') {
    const list = await GET(`/api/warehouses/${id}/serials`);
    const tot = o.inventory.reduce((a, x) => a + x.n, 0);
    body.innerHTML = `<div class="grid g-main">
      <div class="card"><div class="row between"><h2>Existencias</h2><small class="muted">${fmtN(tot)} equipos con S/N</small></div>
        <div class="table-wrap"><table><thead><tr><th>Producto</th><th class="r">En oficina</th><th class="r">Apartados en pedido</th><th class="r">Se pueden asignar</th></tr></thead><tbody>
        ${o.inventory.map((p) => `<tr><td><b>${esc(p.name)}</b><br><small class="muted">${esc(p.sku || '')}</small></td><td class="r num"><b>${p.n}</b></td><td class="r num">${p.reserved}</td><td class="r num" style="color:var(--ok)">${fmtN(p.assignable)}</td></tr>`).join('')
          + o.plain.map((p) => `<tr><td><b>${esc(p.name)}</b><br><small class="muted">${esc(p.sku || '')} · sin S/N</small></td><td class="r num"><b>${p.n}</b></td><td class="r num">—</td><td class="r num">—</td></tr>`).join('')
          || '<tr><td colspan="4" class="muted">Esta oficina no tiene inventario. Usa <b>Traspaso</b> para enviarle equipos desde otra oficina.</td></tr>'}</tbody></table></div></div>
      <div class="card"><div class="row between"><h2>Números de serie</h2><small class="muted">${list.length}</small></div>
        <input id="ofSnQ" placeholder="Buscar S/N, producto o pedido" style="margin-bottom:8px" />
        <div class="table-wrap" style="max-height:520px"><table><tbody>${list.map((s) => `<tr data-r="${esc((s.serial + ' ' + s.product_name + ' ' + (s.tracking_code || '')).toLowerCase())}"><td class="mono">${esc(s.serial)}</td><td><small>${esc(s.product_name)}</small></td><td><small class="muted">${s.tracking_code ? 'Pedido ' + esc(s.tracking_code) : 'Libre'}</small></td></tr>`).join('') || '<tr><td class="muted">Sin equipos</td></tr>'}</tbody></table></div></div></div>`;
    $('#ofSnQ').oninput = (e) => { const q = e.target.value.toLowerCase().trim(); $$('tr[data-r]', body).forEach((r) => (r.hidden = !!q && !r.dataset.r.includes(q))); };
  }

  if (tab === 'map') {
    const r = await GET(`/api/customers?limit=200000&office_id=${id}`);
    const pts = r.rows.filter((c) => c.lat != null);
    const act = pts.filter((c) => c.active_orders).length;
    body.innerHTML = `<div class="card">
      ${o.lat ? '' : `<div class="offline-bar row between"><span>Esta oficina no tiene ubicación: el mapa usa la principal como referencia.</span>${admin ? '<button class="btn sm" id="ofLoc">Fijar domicilio</button>' : ''}</div>`}
      <div class="row between" style="margin-bottom:8px"><b>${icon('building')} ${esc(o.name)}${o.address ? ' · ' + esc(o.address) : ''}</b><small class="muted">${pts.length} clientes en el mapa · ${act} con pedido activo${r.total - pts.length ? ` · ${r.total - pts.length} sin ubicar` : ''}</small></div>
      <div id="ofMap" class="map tall"></div>
      <div class="legend" style="margin-top:8px"><span><i style="background:#1f2a44"></i>Oficina</span><span><i style="background:#e5612a"></i>Con pedido activo</span><span><i style="background:#1d5a96"></i>Sin pedido activo</span></div></div>`;
    $('#ofLoc')?.addEventListener('click', () => warehouseForm(whs.find((w) => w.id === id)));
    const ref = o.lat ? [o.lat, o.lng] : depotLatLng();
    const map = makeMap($('#ofMap'), ref, 13);
    if (o.lat) L.marker(ref, { icon: depotIcon() }).addTo(map).bindPopup(`<b>${esc(o.name)}</b><br>${esc(o.address || '')}`).openPopup();
    pts.forEach((c) => editableCustomerPin(map, L.circleMarker([c.lat, c.lng], { radius: 6, color: c.active_orders ? '#e5612a' : '#1d5a96', fillOpacity: 0.7 }).addTo(map),
      { id: c.id, name: c.name, address: c.address, extra: c.active_orders ? `<br>${c.active_orders} pedido(s) activo(s)` : '' }));
    if (r.total - pts.length) $('#ofMap').insertAdjacentHTML('beforebegin', `<div class="row" style="justify-content:flex-end;margin-bottom:6px"><button class="btn sm" id="ofUnl">${icon('live')} Ubicar ${r.total - pts.length} sin ubicación</button></div>`);
    $('#ofUnl')?.addEventListener('click', () => unlocatedCustomers(id));
    if (pts.length) map.fitBounds([ref, ...pts.map((c) => [c.lat, c.lng])], { padding: [24, 24], maxZoom: 15 });
  }

  if (tab === 'cli') {
    const q = new URLSearchParams(location.hash.split('?')[1] || '').get('q') || '';
    const r = await GET(`/api/customers?limit=200000&office_id=${id}&q=${encodeURIComponent(q)}`);
    body.innerHTML = `<div class="card">
      <form class="row" id="ofCq" style="margin-bottom:10px"><input name="q" value="${esc(q)}" class="grow" placeholder="Nombre, teléfono, Telnor, domicilio, colonia, S/N o guía" /><button class="btn">Buscar</button>
        <button type="button" class="btn" id="ofImpC">${icon('upload')} Importar Excel</button><button type="button" class="btn" id="ofAsgX">${icon('truck')} Asignar por Excel</button>${admin ? `<button type="button" class="btn" id="ofAddC">${icon('plus')} Pasar clientes a esta oficina</button><button type="button" class="btn" id="ofMovX">${icon('upload')} Pasar por Excel</button>` : ''}<button type="button" class="btn primary" id="ofNewC">${icon('plus')} Nuevo cliente</button></form>
      <small class="muted">${r.total} clientes finales${q ? ' coinciden' : ' en esta oficina'}</small>
      <div class="table-wrap"><table><thead><tr><th>Cliente</th><th>Teléfonos</th><th>Dirección</th><th class="r">Pedidos activos</th></tr></thead><tbody>
      ${r.rows.map((c) => `<tr class="click" data-c="${c.id}"><td><b>${esc(c.name)}</b>${c.match_txt ? `<br><small class="mono" style="color:var(--ok)">${esc(c.match_txt)}</small>` : ''}${c.driver_name ? `<br><small class="muted">${icon('truck')} ${esc(c.driver_name)}</small>` : ''}</td>
        <td><small>${esc(c.phone || '')}${c.phone_alt ? '<br>' + esc(c.phone_alt) : ''}${c.external_id ? '<br>Telnor ' + esc(c.external_id) : ''}</small></td><td><small>${esc(c.address || '')}${c.city ? ', ' + esc(c.city) : ''}</small></td><td class="r num">${c.active_orders || ''}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Sin clientes.</td></tr>'}
      </tbody></table></div></div>`;
    $('#ofCq').onsubmit = (e) => { e.preventDefault(); location.hash = `#/offices/${id}?tab=cli&q=${encodeURIComponent(e.target.q.value)}`; };
    $$('[data-c]', body).forEach((tr) => (tr.onclick = async () => customerForm(await GET('/api/customers/' + tr.dataset.c), () => render())));
    $('#ofNewC').onclick = () => customerForm({ office_id: id, city: o.city || '' }, () => render());
    $('#ofAddC')?.addEventListener('click', () => officeMoveCustomers(o));
    $('#ofMovX')?.addEventListener('click', () => excelAssign({ mode: 'office', office: o }));
    $('#ofImpC').onclick = () => importCustomers({ office_id: id, office_name: o.name });
    $('#ofAsgX').onclick = () => excelAssign({ mode: 'driver' });
  }

  if (tab === 'ped') {
    const r = await GET(`/api/orders?limit=200000&date=&office_id=${id}&status=pendiente,asignado,cargado,fallido`);
    body.innerHTML = `<div class="card"><div class="row between"><h2>Pedidos abiertos</h2><a class="btn sm" href="#/orders?date=&office_id=${id}">Ver todos en Pedidos ›</a></div>
      <div class="table-wrap"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Repartidor</th><th>Estado</th></tr></thead><tbody>
      ${r.rows.map((x) => `<tr class="click" data-o="${x.id}"><td><b>${esc(x.tracking_code)}</b>${x.sn_list ? `<br><small class="mono muted">S/N ${esc(x.sn_list)}</small>` : ''}</td><td>${esc(x.customer_name)}<br><small class="muted">${esc(x.address || '')}</small></td><td>${esc(x.scheduled_date || '')}${x.appointment_time ? ' ' + esc(x.appointment_time) : ''}</td><td>${esc(x.driver_name || '—')}</td><td>${badge(x.status)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No hay pedidos abiertos en esta oficina.</td></tr>'}
      </tbody></table></div></div>`;
    $$('[data-o]', body).forEach((tr) => (tr.onclick = () => orderDetail(tr.dataset.o)));
  }

  if (tab === 'per') {
    body.innerHTML = `<div class="card"><div class="row between"><h2>Personal de la oficina</h2>${admin ? `<span class="row" style="gap:6px">${others.length ? `<button class="btn" id="ofDelP" disabled>${icon('x')} Quitar seleccionados</button>` : ''}<button class="btn primary" id="ofAddP">${icon('plus')} Asignar personal</button></span>` : ''}</div>
      <div class="table-wrap"><table><thead><tr>${admin && others.length ? '<th style="width:30px"><input type="checkbox" id="ofPAll" /></th>' : ''}<th>Nombre</th><th>Puesto</th><th>Teléfono</th><th>Vehículo</th><th class="r">Trae (unidades)</th>${admin && others.length ? '<th></th>' : ''}</tr></thead><tbody>
      ${o.staff.map((u) => `<tr>${admin && others.length ? `<td><input type="checkbox" data-qp="${u.id}" /></td>` : ''}<td><b>${esc(u.name)}</b>${u.id === o.supervisor_id ? ' <span class="chip ok">Supervisor operativo</span>' : ''}${u.office_id ? '' : ' <small class="muted">(sin oficina: principal)</small>'}</td><td>${esc(ROLE[u.role] || u.role)}</td><td>${esc(u.phone || '')}</td><td>${esc(u.vehicle || '')}</td><td class="r num">${u.holding || ''}</td>${admin && others.length ? `<td class="r"><button class="btn sm" data-qp1="${u.id}">Quitar</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="7" class="muted">Sin personal asignado.</td></tr>'}
      </tbody></table></div></div>`;
    $('#ofAddP')?.addEventListener('click', () => officeAssignStaff(o));
    const qSel = () => $$('[data-qp]:checked', body).map((c) => Number(c.dataset.qp));
    const qUpd = () => { const n = qSel().length; const b = $('#ofDelP', body); if (b) { b.disabled = !n; b.innerHTML = `${icon('x')} Quitar ${n ? n + ' ' : ''}seleccionados`; } };
    $$('[data-qp]', body).forEach((c) => (c.onchange = qUpd));
    $('#ofPAll', body)?.addEventListener('change', (e) => { $$('[data-qp]', body).forEach((c) => (c.checked = e.target.checked)); qUpd(); });
    $('#ofDelP', body)?.addEventListener('click', () => officeRemoveStaff(o, others, qSel()));
    $$('[data-qp1]', body).forEach((b) => (b.onclick = () => officeRemoveStaff(o, others, [Number(b.dataset.qp1)])));
  }
}

async function officeSupervisor(o) {
  const ur = await GET('/api/users?limit=500');
  const users = (Array.isArray(ur) ? ur : ur.rows || []).filter((u) => u.active && u.role !== 'repartidor');
  const m = modal(`Supervisor operativo · ${o.name}`, `<div class="stack">
    <p class="muted" style="margin:0">El supervisor opera la oficina: ve y maneja solo su inventario, sus clientes, pedidos, rutas y repartidores. Debe ser despachador (o administrador). Al nombrarlo queda asignado a esta oficina.</p>
    <label class="f">Supervisor<select id="supU"><option value="">— Sin supervisor —</option>${users.map((u) => `<option value="${u.id}" ${u.id === o.supervisor_id ? 'selected' : ''}>${esc(u.name)} · ${esc(ROLE[u.role] || u.role)}</option>`).join('')}</select></label>
    ${users.length ? '' : '<small class="muted">No hay despachadores activos: créalo primero en Usuarios con el rol Despachador.</small>'}</div>`,
    { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="supGo">Guardar</button>' });
  $('#supGo', m.el).onclick = async (e) => {
    const btn = e.currentTarget; btn.disabled = true;
    try { await PUT(`/api/offices/${o.id}/supervisor`, { user_id: $('#supU', m.el).value || null }); toast('Supervisor guardado', 'ok'); m.close(); render(); }
    catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  };
}
function officeMoveCustomers(o) {
  const m = modal(`Pasar clientes a ${o.name}`, `<div class="stack">
    <div class="row"><input id="omQ" class="grow" placeholder="Buscar por S/N, pedido, nombre, teléfono o ciudad" autocomplete="off" /><button class="btn sm" id="omAll">Seleccionar todo</button></div>
    <div id="omList" class="table-wrap" style="max-height:380px"><p class="muted">Escribe para buscar.</p></div></div>`,
    { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="omGo">Pasar a esta oficina</button>' });
  const picked = new Set();
  let t;
  const search = async () => {
    const q = $('#omQ', m.el).value.trim();
    if (q.length < 2) return;
    const r = await GET('/api/customers?limit=200&q=' + encodeURIComponent(q));
    const rows = r.rows.filter((c) => c.office_name !== o.name);
    $('#omList', m.el).innerHTML = rows.length ? `<table><tbody>${rows.map((c) => `<tr><td style="width:30px"><input type="checkbox" data-mc="${c.id}" ${picked.has(c.id) ? 'checked' : ''} /></td><td><b>${esc(c.name)}</b><br><small class="muted">${esc(c.address || '')}${c.city ? ', ' + esc(c.city) : ''}</small></td><td><small class="muted">Hoy en: ${esc(c.office_name || '—')}</small></td></tr>`).join('')}</tbody></table>` : '<p class="muted">Nada que pasar con esa búsqueda.</p>';
    $$('[data-mc]', m.el).forEach((c) => (c.onchange = () => { c.checked ? picked.add(Number(c.dataset.mc)) : picked.delete(Number(c.dataset.mc)); $('#omGo', m.el).textContent = `Pasar ${picked.size} a esta oficina`; }));
  };
  $('#omQ', m.el).oninput = () => { clearTimeout(t); t = setTimeout(search, 350); };
  $('#omAll', m.el).onclick = () => { $$('[data-mc]', m.el).forEach((c) => { c.checked = true; picked.add(Number(c.dataset.mc)); }); $('#omGo', m.el).textContent = `Pasar ${picked.size} a esta oficina`; };
  $('#omGo', m.el).onclick = async (e) => {
    const btn = e.currentTarget;
    if (!picked.size) return toast('Marca los clientes', 'bad');
    if (!(await confirmDlg(`¿Pasar ${picked.size} cliente(s) a ${o.name}?`))) return;
    btn.disabled = true;
    try { const r = await POST(`/api/offices/${o.id}/customers`, { ids: [...picked] }); toast(`${r.moved} clientes pasados a ${o.name}`, 'ok'); m.close(); render(); }
    catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  };
}

// Quitar personal de la oficina: pasa a otra oficina (nadie queda sin oficina)
function officeRemoveStaff(o, others, ids) {
  if (!ids.length) return toast('Marca al personal', 'bad');
  const ppl = o.staff.filter((u) => ids.includes(u.id));
  const sup = ppl.find((u) => u.id === o.supervisor_id);
  const held = ppl.filter((u) => Number(u.holding) > 0);
  const def = others.find((w) => w.is_default) || others[0];
  const m = modal(ppl.length === 1 ? `Quitar a ${ppl[0].name} de ${o.name}` : `Quitar ${ppl.length} personas de ${o.name}`, `<div class="stack">
    ${ppl.length > 1 ? `<small class="muted">${ppl.map((u) => esc(u.name)).join(', ')}</small>` : ''}
    <label class="f">¿A qué oficina pasa${ppl.length > 1 ? 'n' : ''}?<select id="qpTo">${others.map((w) => `<option value="${w.id}" ${w.id === def.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></label>
    ${sup ? `<div class="offline-bar" style="margin:0">${esc(sup.name)} es el supervisor operativo de esta oficina: dejará de serlo.</div>` : ''}
    ${held.length ? `<div class="offline-bar" style="margin:0">${held.map((u) => `${esc(u.name)} trae ${u.holding} unidad(es)`).join('; ')}: el inventario que trae pasa con él/ella a la otra oficina. Si debe quedarse aquí, regrésalo al almacén antes.</div>` : ''}
    <small class="muted">Su usuario, su equipo (célula) y su historial no cambian.</small></div>`,
    { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="qpGo">Quitar de esta oficina</button>' });
  $('#qpGo', m.el).onclick = async (e) => {
    const btn = e.currentTarget; btn.disabled = true;
    const to = Number($('#qpTo', m.el).value);
    try {
      if (sup) await PUT(`/api/offices/${o.id}/supervisor`, { user_id: null });
      const r = await POST(`/api/offices/${to}/staff`, { ids, from: o.id });
      toast(`${r.moved} persona(s) pasaron a ${others.find((w) => w.id === to)?.name || 'otra oficina'}`, 'ok'); m.close(); render();
    } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  };
}

async function officeAssignStaff(o) {
  const ur = await GET('/api/users?limit=500'); const users = Array.isArray(ur) ? ur : ur.rows || [];
  const cur = new Set(o.staff.filter((u) => u.office_id === o.id).map((u) => u.id));
  const list = users.filter((u) => u.active && !cur.has(u.id));
  const m = modal(`Asignar personal a ${o.name}`, list.length ? `<div class="table-wrap" style="max-height:400px"><table><tbody>${list.map((u) => `<tr><td style="width:30px"><input type="checkbox" data-su="${u.id}" /></td><td><b>${esc(u.name)}</b><br><small class="muted">${esc(ROLE[u.role] || u.role)}${u.vehicle ? ' · ' + esc(u.vehicle) : ''}</small></td></tr>`).join('')}</tbody></table></div>`
    : '<p class="muted">Todo el personal activo ya está en esta oficina.</p>', { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="suGo">Asignar</button>' });
  $('#suGo', m.el).onclick = async (e) => {
    const btn = e.currentTarget;
    const ids = $$('[data-su]:checked', m.el).map((c) => Number(c.dataset.su));
    if (!ids.length) return toast('Marca al personal', 'bad');
    btn.disabled = true;
    try { const r = await POST(`/api/offices/${o.id}/staff`, { ids }); toast(`${r.moved} persona(s) asignadas a ${o.name}`, 'ok'); m.close(); render(); }
    catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  };
}

async function warehouseDetail(id, whs) {
  const w = whs.find((x) => x.id === id);
  const list = await GET(`/api/warehouses/${id}/serials`);
  const others = whs.filter((x) => x.id !== id && x.active);
  const m = modal(w.name, `<div class="stack">
    <div class="row between"><div>${w.is_default ? '<span class="chip ok">Principal</span> ' : ''}<small class="muted">${esc(w.address || '')}${w.manager ? ' · ' + esc(w.manager) : ''}${w.phone ? ' · ' + esc(w.phone) : ''}</small></div>
      <div class="row">${others.length ? `<button class="btn sm" id="whXf">${icon('truck')} Traspaso</button>` : ''}${store.user.role === 'admin' ? `<button class="btn sm" id="whEdit">${icon('cog')} Editar</button>` : ''}</div></div>
    <div class="row between"><b>${fmtN(w.units)} equipos en este almacén · ${fmtN(w.assignable)} se pueden asignar</b>${list.length ? `<label class="row"><input type="checkbox" id="whAll" /> Todos</label>` : ''}</div>
    ${xferCap(w, list.length)}
    <input id="whQ" placeholder="Buscar S/N o producto" />
    <div class="table-wrap" style="max-height:340px"><table><tbody>${list.map((s) => `<tr data-row="${esc(s.serial + ' ' + s.product_name).toLowerCase()}"><td style="width:30px"><input type="checkbox" data-ws="${esc(s.serial)}" /></td><td class="mono">${esc(s.serial)}</td><td><small>${esc(s.product_name)}</small></td><td><small class="muted">${s.tracking_code ? 'Pedido ' + esc(s.tracking_code) : 'Libre'}</small></td></tr>`).join('') || '<tr><td class="muted">Sin equipos</td></tr>'}</tbody></table></div>
    ${others.length && list.length ? `<div class="row"><select id="whTo">${others.map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select><button class="btn primary" id="whMove">${icon('truck')} Traspasar seleccionados</button><small class="muted" id="whN"></small></div>`
      : !others.length ? '<small class="muted">Da de alta otro almacén para poder hacer traspasos.</small>' : ''}</div>`, { wide: true, footer: '<button class="btn primary" data-close>Cerrar</button>', onClose: () => render() });
  const cnt = () => { const n = $$('[data-ws]:checked', m.el).length; const el = $('#whN', m.el); if (el) el.textContent = n ? `${n} seleccionados` : ''; };
  $$('[data-ws]', m.el).forEach((c) => (c.onchange = cnt));
  $('#whAll', m.el)?.addEventListener('change', (e) => { $$('tr[data-row]', m.el).filter((r) => !r.hidden).forEach((r) => (r.querySelector('input').checked = e.target.checked)); cnt(); });
  $('#whQ', m.el).oninput = (e) => { const q = e.target.value.toLowerCase(); $$('tr[data-row]', m.el).forEach((r) => (r.hidden = !r.dataset.row.includes(q))); };
  $('#whEdit', m.el)?.addEventListener('click', () => { m.close(); warehouseForm(w); });
  $('#whXf', m.el)?.addEventListener('click', () => { m.close(); transferDialog(whs, id); });
  $('#whMove', m.el)?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const serials = $$('[data-ws]:checked', m.el).map((c) => c.dataset.ws);
    if (!serials.length) return toast('Marca los equipos a traspasar', 'bad');
    const to = $('#whTo', m.el);
    if (!(await confirmDlg(`¿Traspasar ${serials.length} equipo(s) de ${w.name} a ${to.selectedOptions[0].text}?`))) return;
    btn.disabled = true;
    try { const r = await POST(`/api/warehouses/${to.value}/transfer`, { serials }); toast(`${r.moved} equipos traspasados${r.errors.length ? ` · ${r.errors.length} con error` : ''}`, 'ok'); m.close(); }
    catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  });
}

// ================= Documentos del expediente =================
const DOC_ST = { aprobado: ['Aprobado', 'ok'], pendiente: ['En revisión', 'warn'], rechazado: ['Rechazado', 'off'] };
// resultado de la revisión automática de la CSF (fecha, RFC, estatus, régimen y titular)
function csfCheckHtml(c) {
  if (!c) return '';
  if (c.manual) return `<div class="info-bar" style="margin:4px 0 0">${icon('info')} ${c.issues.map(esc).join(' · ')}</div>`;
  const okl = [c.fecha ? `emitida ${esc(c.fecha)} (${c.dias} días)` : '', c.rfc ? 'RFC ' + esc(c.rfc) : '', c.estatus ? esc(c.estatus) : '', ...(c.regimenes || []).map(esc), c.nombre ? esc(c.nombre) : ''].filter(Boolean).join(' · ');
  return c.ok ? `<small style="color:var(--ok)">✓ Revisión automática: ${okl}</small>`
    : `<div class="offline-bar" style="margin:4px 0 0"><b>Revisión automática de la CSF:</b><br>${c.issues.map((x) => '• ' + esc(x)).join('<br>')}${okl ? `<br><small class="muted">Leído: ${okl}</small>` : ''}</div>`;
}
function staffDocChip(d) {
  if (!d) return '';
  const venc = d.expires && d.expires < today();
  if (venc) return '<span class="chip off">Vencido</span>';
  const st = DOC_ST[d.status] || (d.ok ? DOC_ST.aprobado : null);
  return st ? `<span class="chip ${st[1]}">${st[0]}</span>` : '';
}
// Foto (reducida) o PDF como data URL
function fileToDataUrl(file) {
  if (file.size > 12 * 1024 * 1024) return Promise.reject(new Error('El archivo es muy grande (máx. 12 MB)'));
  if (file.type === 'application/pdf') return new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => fail(new Error('No se pudo leer el PDF')); r.readAsDataURL(file); });
  if (!file.type.startsWith('image/')) return Promise.reject(new Error('Sube una foto o un PDF'));
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => { const k = Math.min(1, 1800 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', 0.85)); };
    img.onerror = () => fail(new Error('No se pudo leer la imagen'));
    img.src = URL.createObjectURL(file);
  });
}
async function openDocFile(userId, doc) {
  const w = window.open('', '_blank');
  try {
    const r = await fetch(`/api/users/${userId}/documents/${doc}/file`, { headers: { Authorization: 'Bearer ' + store.token } });
    if (!r.ok) throw new Error('No se pudo abrir el documento');
    const url = URL.createObjectURL(await r.blob());
    if (w) w.location = url; else window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  } catch (e) { w?.close(); toast(e.message, 'bad'); }
}
// Colaborador: sube sus propios documentos desde Mi perfil
async function myDocuments(box, u) {
  const r = await GET('/api/me/documents');
  const need = r.doc_list.filter((d) => !d.optional);
  const done = need.filter((d) => r.docs[d.key]?.ok && !(r.docs[d.key]?.expires && r.docs[d.key].expires < today())).length;
  box.innerHTML = `<h2>Mis documentos</h2>
    <p class="muted" style="margin:0">Sube una foto clara o el PDF de cada documento. El administrador lo revisa y queda en tu expediente.</p>
    ${r.suspended ? `<div class="offline-bar" style="background:var(--bad-soft,#fde8e6);color:var(--bad)">⛔ ${esc(r.suspended)}. Sube el documento renovado para volver a recibir servicios.</div>` : r.blockers?.length ? `<div class="offline-bar">Para firmar tu contrato y recibir servicios falta: ${r.blockers.map(esc).join(', ')}</div>` : ''}
    <div class="row"><b>${done}/${need.length} aprobados</b><div class="progress grow"><i style="width:${need.length ? (done / need.length) * 100 : 0}%;background:var(--ok)"></i></div></div>
    ${r.doc_list.map((d) => { const x = r.docs[d.key] || {}; return `<div class="doc-row stack" style="gap:6px">
      <div class="row between"><span><b>${esc(d.label)}</b>${d.optional ? ' <small class="muted">(opcional)</small>' : ''}</span>${staffDocChip(x) || '<span class="chip">Falta</span>'}</div>
      ${x.status === 'rechazado' && x.note ? `<small style="color:var(--bad)">${esc(x.note)}</small>` : ''}
      ${d.key === 'csf' && x.check && !x.check.ok ? csfCheckHtml(x.check) : ''}
      ${d.expiring && !d.optional ? '<small class="muted">Indica la fecha de vencimiento: te avisamos 15 días antes.</small>' : ''}
      <div class="row" style="gap:6px;flex-wrap:wrap">
        <label class="btn sm ${x.has_file ? '' : 'primary'}">${icon('camera')} ${x.has_file ? 'Reemplazar' : 'Subir foto o PDF'}<input type="file" accept="image/*,application/pdf" data-mup="${d.key}" hidden /></label>
        ${x.has_file ? `<button type="button" class="btn sm" data-mview="${d.key}">${icon('ext')} Ver</button>` : ''}
        <label class="row"><small class="muted">Vence</small><input type="date" data-mexp="${d.key}" value="${esc(x.expires || '')}" style="width:auto" /></label></div></div>`; }).join('')}`;
  $$('[data-mview]', box).forEach((b) => (b.onclick = () => openDocFile(u.id, b.dataset.mview)));
  $$('[data-mup]', box).forEach((i) => (i.onchange = async () => {
    const f = i.files[0];
    if (!f) return;
    const k = i.dataset.mup;
    toast('Subiendo…', '');
    try {
      await POST('/api/me/documents/' + k, { file: await fileToDataUrl(f), expires: $(`[data-mexp="${k}"]`, box).value || undefined });
      toast('Documento enviado a revisión', 'ok');
      myDocuments(box, u);
    } catch (e) { toast(e.message, 'bad'); }
  }));
}

// ================= Expediente del personal (interno o externo) =================
// Contrato electrónico del colaborador: generar y enviar a firma, estado, PDF y constancia NOM-151
const CT_ST = { enviado: ['Enviado · por firmar', 'warn'], firmado: ['Firmado · constancia NOM-151 pendiente', 'ok'], sellado: ['Firmado y sellado NOM-151', 'ok'], anulado: ['Anulado', 'off'] };
async function openAuthFile(url) {
  const w = window.open('', '_blank');
  try { const r = await fetch(url, { headers: { Authorization: 'Bearer ' + store.token } }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'No disponible'); const b = URL.createObjectURL(await r.blob()); if (w) w.location = b; else location.href = b; }
  catch (e) { w?.close(); toast(e.message, 'bad'); }
}
async function contractBox(el, u) {
  const r = await GET(`/api/users/${u.id}/contract`).catch((e) => ({ error: e.message }));
  if (r.error) { el.innerHTML = `<legend>${icon('sign')} Contrato electrónico</legend><p class="muted">${esc(r.error)}</p>`; return; }
  const open = r.contracts.find((c) => c.status === 'enviado');
  el.innerHTML = `<legend>${icon('sign')} Contrato electrónico</legend>
    <p class="muted" style="margin-top:0">Contrato mercantil de prestación de servicios con sus datos. Se firma desde el celular con código por SMS o correo, selfie, INE, Constancia de Situación Fiscal y póliza, y queda registrada su IP, ubicación GPS, fecha, hora y dispositivo.${r.psc ? ' Al firmar se solicita la constancia NOM-151 al PSC configurado.' : ' <b>La constancia NOM-151 se emite cuando configures tu PSC en Configuración → Firma electrónica.</b>'}</p>
    ${r.missing.length ? `<div class="offline-bar">Para generar el contrato completa y guarda: ${r.missing.map(esc).join(', ')}.</div>` : ''}
    ${r.blockers?.length ? `<div class="offline-bar">Faltan documentos aprobados: ${r.blockers.map(esc).join(', ')}.</div>` : ''}
    <div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn primary" id="ctGo" ${r.missing.length || r.blockers?.length ? 'disabled' : ''}>${icon('send')} ${open ? 'Generar de nuevo y reenviar' : 'Generar y enviar para firma'}</button></div>
    ${r.contracts.length ? `<div class="table-wrap" style="margin-top:8px"><table><tbody>${r.contracts.map((c) => `<tr><td><b class="mono">${esc(c.folio)}</b><br><small class="muted">Emitido ${fmtDT(c.issued_at)}${c.signed_at ? ' · firmado ' + fmtDT(c.signed_at) : ''}</small>
        ${c.meta ? `<br><small class="muted">IP ${esc(c.meta.ip)} · GPS ${c.meta.gps.lat.toFixed(5)}, ${c.meta.gps.lng.toFixed(5)} · ${esc(c.meta.device || '')} · OTP por ${esc(c.otp_channel || '')}</small>` : ''}
        ${c.nom151_error ? `<br><small style="color:var(--warn,#b26d00)">NOM-151: ${esc(c.nom151_error)}</small>` : c.nom151_folio ? `<br><small>NOM-151 folio ${esc(c.nom151_folio)}</small>` : ''}</td>
      <td><span class="chip ${CT_ST[c.status][1]}">${CT_ST[c.status][0]}</span></td>
      <td class="r"><div class="row" style="gap:4px;justify-content:flex-end;flex-wrap:wrap">
        ${c.link ? `<button type="button" class="btn sm" data-ctcopy="${esc(c.link)}">${icon('copy')} Copiar enlace</button><button type="button" class="btn sm ghost" data-ctx="${c.id}" style="color:var(--bad)">Anular</button>` : ''}
        ${c.pdf ? `<button type="button" class="btn sm" data-ctpdf="${c.id}">${icon('ext')} PDF</button>` : ''}
        ${c.pdf ? (c.identity_ok_at ? `<span class="chip ok" title="Selfie verificada contra la INE">✓ identidad</span>` : `<button type="button" class="btn sm primary" data-ctid="${c.id}">Validar identidad</button>`) : ''}
        ${c.pdf && c.status !== 'sellado' ? `<button type="button" class="btn sm" data-ctnom="${c.id}">Solicitar NOM-151</button>` : ''}
        ${c.status === 'sellado' ? `<button type="button" class="btn sm" data-ctnomd="${c.id}">${icon('download')} Constancia</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : ''}`;
  const again = () => contractBox(el, u);
  $('#ctGo', el).onclick = async (e) => {
    if (open && !(await confirmDlg('El enlace anterior dejará de funcionar. ¿Generar y enviar uno nuevo?'))) return;
    e.currentTarget.disabled = true;
    try { const x = await POST(`/api/users/${u.id}/contract`, {}); toast(x.sent.length ? `Contrato ${x.folio} enviado por ${x.sent.join(' y ')}` : `Contrato ${x.folio} listo: copia el enlace y compártelo`, 'ok'); again(); }
    catch (er) { toast(er.message, 'bad'); e.currentTarget.disabled = false; }
  };
  $$('[data-ctcopy]', el).forEach((b) => (b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.ctcopy); toast('Enlace copiado', 'ok'); } catch { prompt('Copia el enlace', b.dataset.ctcopy); } }));
  $$('[data-ctx]', el).forEach((b) => (b.onclick = async () => { if (!(await confirmDlg('¿Anular este contrato? El enlace dejará de funcionar.'))) return; try { await POST(`/api/contracts/${b.dataset.ctx}/cancel`, {}); again(); } catch (er) { toast(er.message, 'bad'); } }));
  $$('[data-ctpdf]', el).forEach((b) => (b.onclick = () => openAuthFile(`/api/contracts/${b.dataset.ctpdf}/pdf`)));
  $$('[data-ctid]', el).forEach((b) => (b.onclick = async () => {
    const id = b.dataset.ctid;
    const img = async (k) => { const r2 = await fetch(`/api/contracts/${id}/kyc/${k}`, { headers: { Authorization: 'Bearer ' + store.token } }); return r2.ok ? URL.createObjectURL(await r2.blob()) : ''; };
    const [sf, fr, bk] = await Promise.all([img('selfie'), img('ine_front'), img('ine_back')]);
    const m = modal('Validar identidad', `<p class="muted" style="margin-top:0">Compara la selfie tomada al firmar con la fotografía de la INE: rostro, nombre y vigencia.</p>
      <div class="grid g3" style="align-items:start">${[['Selfie al firmar', sf], ['INE (frente)', fr], ['INE (reverso)', bk]].map(([l, u2]) => `<figure style="margin:0;text-align:center">${u2 ? `<img src="${u2}" alt="${l}" style="max-width:100%;max-height:300px;border-radius:8px" />` : '<p class="muted">Sin imagen</p>'}<figcaption class="muted">${l}</figcaption></figure>`).join('')}</div>`,
      { wide: true, footer: '<button class="btn" data-close>No coincide</button><button class="btn ok" id="idOk">✓ Es la misma persona</button>' });
    $('#idOk', m.el).onclick = async () => { try { await POST(`/api/contracts/${id}/identity`, {}); toast('Identidad verificada', 'ok'); m.close(); again(); } catch (er) { toast(er.message, 'bad'); } };
  }));
  $$('[data-ctnomd]', el).forEach((b) => (b.onclick = () => openAuthFile(`/api/contracts/${b.dataset.ctnomd}/nom151`)));
  $$('[data-ctnom]', el).forEach((b) => (b.onclick = async () => { b.disabled = true; try { const x = await POST(`/api/contracts/${b.dataset.ctnom}/nom151`, {}); toast(x.nom151_status === 'emitida' ? 'Constancia NOM-151 emitida' : `No se emitió: ${x.nom151_error || 'revisa el PSC'}`, x.nom151_status === 'emitida' ? 'ok' : 'bad'); again(); } catch (er) { toast(er.message, 'bad'); b.disabled = false; } }));
}
// Comisión por persona a su cargo: su célula y prestadores de cualquier ciudad (p. ej. un coordinador regional)
async function teamCommissions(box, u) {
  if (!box) return;
  let d;
  try { d = await GET(`/api/users/${u.id}/team-commissions`); } catch (e) { box.innerHTML = `<small class="muted">${esc(e.message)}</small>`; return; }
  const rows = d.rows.map((r) => ({ ...r }));
  const draw = () => {
    box.innerHTML = `<b>👥 Comisión por persona a su cargo</b>
      <small class="muted" style="display:block">Monto por cada entrega de esa persona (vacío = ${d.team_rate ? money(d.team_rate) + " general de arriba" : "sin comisión por entrega"}) y, si quieres, un fijo por periodo cuando trabaja. Puedes agregar prestadores de cualquier ciudad u oficina.</small>
      <div class="table-wrap" style="margin-top:6px"><table><thead><tr><th>Persona</th><th>Oficina</th><th class="r" title="Tarifa de la persona a cargo por cada entrega (de su expediente) y lo que lleva ganado en el periodo">Gana la persona</th><th class="r">Comisión: $ por entrega</th><th class="r">Comisión: $ fijo por periodo</th><th class="r" title="Lo que el coordinador lleva ganado por esta persona en el periodo">Comisión del periodo</th><th></th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr><td>${esc(r.name)}${r.in_cell ? ' <span class="chip">su célula</span>' : ''}${r.active ? '' : ' <span class="chip off">Inactivo</span>'}</td><td><small>${esc(r.office || '—')}</small></td>
        <td class="r num">${r.member_rate ? `<b>${money(r.member_rate)}</b> <small class="muted">por entrega</small>` : '<small class="muted">sin tarifa</small>'}${r.member_rate_failed ? `<br><small class="muted">${money(r.member_rate_failed)} por visita</small>` : ''}${r.delivered != null ? `<br><small class="muted">${fmtN(r.delivered)} entregas · ${money(r.earned || 0)}</small>` : ''}</td>
        <td class="r"><input type="number" min="0" step="0.01" data-tcd="${i}" value="${r.per_delivery ?? ''}" placeholder="${d.team_rate || 0}" style="width:100px" /></td>
        <td class="r"><input type="number" min="0" step="0.01" data-tcf="${i}" value="${r.per_period ?? ''}" placeholder="0" style="width:100px" /></td>
        <td class="r num">${r.commission != null ? money(r.commission) : '<small class="muted">al guardar</small>'}</td>
        <td class="r">${r.in_cell ? '' : `<button type="button" class="btn sm ghost" data-tcx="${i}" title="Quitar">✕</button>`}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Sin personas a cargo todavía.</td></tr>'}
      ${rows.length ? `<tr><td colspan="3"><b>Total</b> <small class="muted">· periodo ${esc(perLbl(d.period || {}))}</small></td><td></td><td></td><td class="r num"><b>${money(rows.reduce((a, r) => a + (r.commission || 0), 0))}</b></td><td></td></tr>` : ''}
      </tbody></table></div>
      <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><select id="tcAdd" style="max-width:340px"><option value="">+ Agregar persona de cualquier ciudad…</option>${d.candidates.filter((c) => !rows.some((r) => r.member_id === c.id)).map((c) => `<option value="${c.id}">${esc(c.name)} · ${esc(c.office || 'sin oficina')}${c.cell ? ' · célula ' + esc(c.cell) : ''}${c.member_rate ? ' · gana ' + money(c.member_rate) + ' por entrega' : ''}</option>`).join('')}</select>
        <button type="button" class="btn sm primary" id="tcSave">Guardar comisiones</button></div>`;
    $$('[data-tcd]', box).forEach((i) => (i.oninput = () => (rows[i.dataset.tcd].per_delivery = i.value)));
    $$('[data-tcf]', box).forEach((i) => (i.oninput = () => (rows[i.dataset.tcf].per_period = i.value)));
    $$('[data-tcx]', box).forEach((b) => (b.onclick = () => { rows.splice(Number(b.dataset.tcx), 1); draw(); }));
    $('#tcAdd', box).onchange = (e) => { const c = d.candidates.find((x) => x.id === Number(e.target.value)); if (c) { rows.push({ member_id: c.id, name: c.name, office: c.office, active: 1, in_cell: false, per_delivery: '', per_period: '', member_rate: c.member_rate }); draw(); } };
    $('#tcSave', box).onclick = async () => {
      try {
        await PUT(`/api/users/${u.id}/team-commissions`, { rows: rows.filter((r) => !r.in_cell || r.per_delivery !== '' && r.per_delivery != null || r.per_period !== '' && r.per_period != null).map((r) => ({ member_id: r.member_id, per_delivery: r.per_delivery, per_period: r.per_period })) });
        toast('Comisiones guardadas: se suman a su liquidación', 'ok'); teamCommissions(box, u);
      } catch (e) { toast(e.message, 'bad'); }
    };
  };
  draw();
}
async function staffProfile(box, u) {
  const p = await GET(`/api/users/${u.id}/profile`);
  const first = today().slice(0, 8) + '01';
  let photo;
  box.innerHTML = `<form id="pf2" class="stack">
    <div class="row" style="gap:14px;align-items:flex-start">
      <div class="staff-photo">${p.photo_path ? `<img src="/uploads/${esc(p.photo_path)}" alt="Fotografía de ${esc(u.name)}" />` : `<span class="muted">${icon('person')}</span>`}
        <label class="btn sm block" style="margin-top:6px">${icon('camera')} Fotografía<input type="file" accept="image/*" id="pfPhoto" hidden /></label></div>
      <div class="grow stack">
        <div class="row">${p.complete ? '<span class="chip ok">Expediente completo</span>' : `<span class="chip warn">Faltan ${p.missing.length} documento(s)</span>`}${p.expired.length ? ` <span class="chip off">${p.expired.length} vencido(s)</span>` : ''}</div>
        <div class="grid g3"><label class="f">Tipo de contratación<select name="hire_type"><option value="externo" ${p.hire_type !== 'interno' ? 'selected' : ''}>Externo (por servicio)</option><option value="interno" ${p.hire_type === 'interno' ? 'selected' : ''}>Interno (nómina)</option></select></label>
          <label class="f">Fecha de alta<input type="date" name="hire_date" value="${esc(p.hire_date)}" /></label><label class="f">Fecha de baja<input type="date" name="end_date" value="${esc(p.end_date)}" /></label></div></div></div>
    <fieldset><legend>${icon('person')} Datos personales</legend><div class="grid g3">
      <label class="f">Fecha de nacimiento<input type="date" name="birth_date" value="${esc(p.birth_date)}" /></label>
      <label class="f">RFC<input name="rfc" value="${esc(p.rfc)}" maxlength="13" style="text-transform:uppercase" placeholder="XAXX010101000" /></label>
      <label class="f">CURP<input name="curp" value="${esc(p.curp)}" maxlength="18" style="text-transform:uppercase" /></label></div>
      <div class="grid g3"><label class="f"><span>NSS <small class="muted">(si aplica)</small></span><input name="nss" value="${esc(p.nss)}" maxlength="11" /></label>
      <label class="f">Contacto de emergencia<input name="emergency_name" value="${esc(p.emergency_name)}" /></label>
      <label class="f">Teléfono de emergencia<input name="emergency_phone" type="tel" value="${esc(p.emergency_phone)}" /></label></div>
      <label class="f">Domicilio<input name="address" value="${esc(p.address)}" /></label></fieldset>
    <fieldset><legend>${icon('sign')} Datos para el contrato</legend><div class="grid g3">
      <label class="f">Tipo de persona<select name="persona_tipo"><option ${!/moral/i.test(p.persona_tipo || '') ? 'selected' : ''}>Física</option><option ${/moral/i.test(p.persona_tipo || '') ? 'selected' : ''}>Moral</option></select></label>
      <label class="f">Régimen fiscal<input name="regimen_fiscal" value="${esc(p.regimen_fiscal)}" placeholder="Régimen Simplificado de Confianza (RESICO)" /></label>
      <label class="f">Identificación<input name="id_tipo" value="${esc(p.id_tipo || 'Credencial para Votar (INE)')}" /></label></div>
      <div class="grid g3"><label class="f">Folio de la identificación<input name="id_numero" value="${esc(p.id_numero)}" /></label>
      <label class="f"><span>Representante legal <small class="muted">(persona moral)</small></span><input name="rep_legal_nombre" value="${esc(p.rep_legal_nombre)}" /></label>
      <label class="f"><span>Escritura constitutiva <small class="muted">(número y fecha)</small></span><input name="escritura_dato" value="${esc(p.escritura_dato)}" placeholder="número 1,234 de fecha 1 de enero de 2020" /></label></div>
      <div class="grid g3"><label class="f">Tipo de vehículo<input name="vehiculo_tipo" value="${esc(p.vehiculo_tipo)}" placeholder="Motocicleta" /></label>
      <label class="f">Marca y modelo<input name="vehiculo_marca_modelo" value="${esc(p.vehiculo_marca_modelo)}" /></label>
      <label class="f">Placas<input name="vehiculo_placas" value="${esc(p.vehiculo_placas)}" style="text-transform:uppercase" /></label></div>
      <div class="grid g3"><label class="f">Número de licencia<input name="licencia_numero" value="${esc(p.licencia_numero)}" /></label>
      <label class="f">Vigencia de la licencia<input type="date" name="licencia_vigencia" value="${esc(p.licencia_vigencia)}" /></label>
      <label class="f">Aseguradora<input name="seguro_aseguradora" value="${esc(p.seguro_aseguradora)}" /></label></div>
      <div class="grid g3"><label class="f">Número de póliza<input name="seguro_poliza" value="${esc(p.seguro_poliza)}" /></label>
      <label class="f"><span>¿Tiene empleados propios? <small class="muted">(pide REPSE)</small></span><select name="tiene_empleados"><option value="no" ${p.tiene_empleados !== 'si' ? 'selected' : ''}>No</option><option value="si" ${p.tiene_empleados === 'si' ? 'selected' : ''}>Sí</option></select></label></div></fieldset>
    <fieldset id="ctBox"><legend>${icon('sign')} Contrato electrónico</legend><p class="muted" style="margin:0">Cargando…</p></fieldset>
    <fieldset><legend>${icon('key')} Datos bancarios</legend><div class="grid g2">
      <label class="f">Banco<input name="bank_name" value="${esc(p.bank_name)}" /></label><label class="f">Titular de la cuenta<input name="account_holder" value="${esc(p.account_holder)}" /></label>
      <label class="f">CLABE (18 dígitos)<input name="clabe" value="${esc(p.clabe)}" inputmode="numeric" maxlength="18" /></label><label class="f">Número de cuenta / tarjeta<input name="account_number" value="${esc(p.account_number)}" inputmode="numeric" /></label></div></fieldset>
    <fieldset><legend>💲 Tarifas y liquidación</legend><div class="grid g3">
      <label class="f">Tarifa por entrega exitosa ($)<input type="number" name="pay_per_delivery" min="0" step="0.01" value="${p.pay_per_delivery || ''}" placeholder="0.00" /></label>
      <label class="f">Tarifa por visita sin entrega ($)<input type="number" name="pay_per_failed" min="0" step="0.01" value="${p.pay_per_failed || ''}" placeholder="0.00" /></label>
      <label class="f">Periodo de liquidación<select name="pay_period">${['semanal', 'quincenal', 'mensual'].map((x) => `<option ${p.pay_period === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
      <div class="grid g2" style="margin-top:6px"><label class="f"><span>Por cada entrega de los prestadores que coordina ($) <small class="muted">(coordinador)</small></span><input type="number" name="team_pay_per_delivery" min="0" step="0.01" value="${p.team_pay_per_delivery || ''}" placeholder="0.00" /></label>
      <label class="f"><span>% de la liquidación de los prestadores que coordina</span><input type="number" name="team_pay_pct" min="0" max="100" step="0.1" value="${p.team_pay_pct || ''}" placeholder="0" /></label></div>
      <small class="muted">Los prestadores que coordina se marcan en Usuarios → el coordinador → Prestadores que coordina. Lo que gana por ellos se suma a su liquidación.</small>
      <div id="tcBox" style="margin-top:10px"><small class="muted">Cargando comisión por persona…</small></div>
      <div class="row" style="margin-top:6px"><input type="date" id="payFrom" value="${first}" style="width:auto" /><input type="date" id="payTo" value="${today()}" style="width:auto" /><button type="button" class="btn sm" id="payGo">Calcular pago</button></div>
      <div id="payOut" class="muted" style="margin-top:6px"></div></fieldset>
    <fieldset><legend>${icon('shield')} Cumplimiento mínimo (documentos)</legend>
      ${p.pending_docs ? `<div class="info-bar">${icon('info')} ${p.pending_docs} documento(s) subido(s) por el colaborador esperan tu revisión.</div>` : ''}
      ${p.doc_list.map(([k, l]) => { const d = p.docs[k] || {}; return `<div class="row doc-row"><label class="row grow"><input type="checkbox" data-doc="${k}" ${d.ok ? 'checked' : ''} /> ${esc(l)}${(p.required || []).includes(k) ? '' : ' <small class="muted">(opcional)</small>'} ${staffDocChip(d)}${d.override ? ' <span class="chip warn" title="Aprobado a pesar de la revisión automática">aprobado manualmente</span>' : ''}</label>
        <div class="row" style="gap:6px">${d.has_file ? `<button type="button" class="btn sm" data-view="${k}">${icon('ext')} Ver</button>` : ''}
          ${d.status === 'pendiente' ? `<button type="button" class="btn sm ok" data-ok="${k}">Aprobar</button><button type="button" class="btn sm bad" data-no="${k}">Rechazar</button>` : ''}
          <label class="btn sm">${icon('upload')} Subir<input type="file" accept="image/*,application/pdf" data-up="${k}" hidden /></label>
          <label class="row"><small class="muted">Vence</small><input type="date" data-exp="${k}" value="${esc(d.expires || '')}" style="width:auto" /></label></div></div>`; }).join('')}
      ${p.missing.length ? `<small class="muted">Faltan: ${p.missing.map(esc).join(', ')}</small>` : ''}</fieldset>
    <label class="f">Notas<textarea name="notes">${esc(p.notes)}</textarea></label>
    <div class="row" style="justify-content:flex-end"><button type="button" class="btn primary" id="pfSave">Guardar expediente</button></div>
    <small class="muted">🔒 Estos datos solo los ve el administrador.</small></form>`;
  const f = $('#pf2', box);
  $('#pfPhoto', box).onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // reducir sin sello de fecha (es una foto de identificación)
    photo = await new Promise((ok, fail) => {
      const img = new Image();
      img.onload = () => { const k = Math.min(1, 800 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', 0.85)); };
      img.onerror = () => fail(new Error('No se pudo leer la imagen'));
      img.src = URL.createObjectURL(file);
    }).catch((er) => { toast(er.message, 'bad'); return null; });
    if (!photo) return;
    box.querySelector('.staff-photo').firstElementChild.outerHTML = `<img src="${photo}" alt="Fotografía nueva" />`;
  };
  const pay = async () => {
    try {
      const r = await GET(`/api/users/${u.id}/pay?from=${$('#payFrom', box).value}&to=${$('#payTo', box).value}`);
      $('#payOut', box).innerHTML = `${r.delivered} entregas × ${mxn(r.rate_delivery)}${r.failed ? ` + ${r.failed} fallidos × ${mxn(r.rate_failed)}` : ''} = <b style="color:var(--text);font-size:1.1rem">${mxn(r.amount)}</b>`;
    } catch (e) { $('#payOut', box).textContent = e.message; }
  };
  $('#payGo', box).onclick = pay;
  teamCommissions($('#tcBox', box), u);
  pay();
  // documentos: ver, subir (queda aprobado), aprobar o rechazar lo que subió el colaborador
  const docAct = async (k, body, msg) => { try { await POST(`/api/users/${u.id}/documents/${k}`, body); toast(msg, 'ok'); staffProfile(box, u); } catch (e) { toast(e.message, 'bad'); } };
  $$('[data-view]', box).forEach((b) => (b.onclick = () => openDocFile(u.id, b.dataset.view)));
  $$('[data-ok]', box).forEach((b) => (b.onclick = async () => { const d = p.docs[b.dataset.ok] || {}; if (d.check && !d.check.ok && !(await confirmDlg(`La revisión automática encontró: ${d.check.issues.join('; ')}. ¿Aprobar de todos modos?`))) return; docAct(b.dataset.ok, { status: 'aprobado', expires: $(`[data-exp="${b.dataset.ok}"]`, box).value || undefined }, 'Documento aprobado'); }));
  // revisión de la CSF bajo su renglón
  if (p.docs.csf?.check) $('[data-doc="csf"]', box)?.closest('.doc-row')?.insertAdjacentHTML('afterend', `<div style="margin:-4px 0 8px 26px">${csfCheckHtml(p.docs.csf.check)} <button type="button" class="btn sm ghost" id="csfRe">Revisar de nuevo</button></div>`);
  $('#csfRe', box)?.addEventListener('click', () => docAct('csf', { recheck: true }, 'CSF revisada de nuevo'));
  if (p.blockers?.length) $('[data-doc]', box)?.closest('fieldset')?.insertAdjacentHTML('afterbegin', `<div class="offline-bar" style="margin-bottom:8px"><b>Para firmar el contrato y recibir servicios falta:</b> ${p.blockers.map(esc).join(', ')}</div>`);
  $$('[data-no]', box).forEach((b) => (b.onclick = () => { const note = prompt('Motivo del rechazo (lo verá el prestador):', 'Ilegible, vuelve a subirlo'); if (note !== null) docAct(b.dataset.no, { status: 'rechazado', note }, 'Documento rechazado'); }));
  $$('[data-up]', box).forEach((i) => (i.onchange = async () => { const f = i.files[0]; if (!f) return; try { docAct(i.dataset.up, { file: await fileToDataUrl(f), expires: $(`[data-exp="${i.dataset.up}"]`, box).value || undefined }, 'Documento guardado'); } catch (e) { toast(e.message, 'bad'); } }));
  contractBox($('#ctBox', box), u);
  $('#pfSave', box).onclick = async (e) => {
    const btn = e.currentTarget;
    const b = Object.fromEntries(new FormData(f));
    b.docs = Object.fromEntries($$('[data-doc]', box).map((c) => [c.dataset.doc, { ok: c.checked, expires: $(`[data-exp="${c.dataset.doc}"]`, box).value || null }]));
    if (photo) b.photo = photo;
    btn.disabled = true;
    try { await PUT(`/api/users/${u.id}/profile`, b); toast('Expediente guardado', 'ok'); staffProfile(box, u); }
    catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
  };
}

// ================= Excel de lo asignado a cada repartidor =================
// columnas de contacto pedidas por la oficina (TELEFONO = línea Telnor, CELULAR = móvil); teléfonos y CP como texto corrido
const CONTACT_HEAD = ['TELEFONO', 'CODIGO POSTAL', 'CALLE', 'NUMERO EXTERIOR', 'CORREO MAIL', 'CELULAR', 'Teléfono adicional', 'Colonia', 'Ciudad', 'Dirección completa'];
const CONTACT_COLS = [{ wch: 13 }, { wch: 9 }, { wch: 28 }, { wch: 9 }, { wch: 26 }, { wch: 13 }, { wch: 13 }, { wch: 18 }, { wch: 14 }, { wch: 34 }];
const contactCells = (o) => [o.telnor || '', o.zip || '', o.street || '', o.ext_num || '', o.email || '', o.phone || '', o.phone_alt || '', o.colonia || '', o.city || '', o.address || ''];
async function exportAssignedExcel(date, driverId) {
  toast('Preparando Excel…', '');
  try {
    const [X, r] = await Promise.all([loadXLSX(), GET(`/api/assigned/export?date=${date}${driverId ? '&driver_id=' + driverId : ''}`)]);
    const list = r.drivers.filter((d) => driverId || d.orders.length || d.inventory.length);
    if (!list.length) return toast('No hay nada asignado a repartidores en esa fecha', 'bad');
    const wb = X.utils.book_new();
    const fecha = new Date(date + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const company = SETTINGS.company_name || 'Sovime Mensajería';
    const invUnits = (d) => d.inventory.reduce((a, x) => a + x.qty, 0);
    if (!driverId) {
      const rows = [[`${company} · Lo asignado a repartidores`], [`Fecha: ${fecha}`], [],
        ['Repartidor', 'Vehículo', 'Pedidos', 'Entregados', 'Fallidos', 'Por entregar', 'Unidades que trae']];
      for (const d of list) rows.push([d.name, d.vehicle || '', d.orders.length, d.orders.filter((o) => o.status === 'entregado').length, d.orders.filter((o) => o.status === 'fallido').length,
        d.orders.filter((o) => ['asignado', 'cargado', 'pendiente'].includes(o.status)).length, invUnits(d)]);
      rows.push(['Total', '', ...[2, 3, 4, 5, 6].map((i) => rows.slice(4).reduce((a, x) => a + (x[i] || 0), 0))]);
      const ws = X.utils.aoa_to_sheet(rows);
      ws['!cols'] = [{ wch: 26 }, { wch: 18 }, { wch: 10 }, { wch: 12 }, { wch: 10 }, { wch: 13 }, { wch: 18 }];
      X.utils.book_append_sheet(wb, ws, 'Resumen');
      // todas las paradas de todos los repartidores en una sola tabla (con filtros)
      const head = ['Repartidor', 'Vehículo', '#', 'Guía', 'Cliente', ...CONTACT_HEAD, 'Referencias', 'Horario', 'Llegada estimada', 'Productos', 'Números de serie', 'Cobrar', 'Estado', 'Notas'];
      const all = [head];
      for (const d of list) d.orders.forEach((o, i) => all.push([d.name, d.vehicle || '', o.stop_seq && o.stop_seq < 999 ? o.stop_seq : i + 1, o.tracking_code, o.customer, ...contactCells(o), o.reference || '',
        o.appointment_time ? `${o.appointment_time} (acordada)` : o.window_start ? `${o.window_start}–${o.window_end}` : '', o.eta || '', o.items || '', o.serials || '', o.cod_amount ? Number(o.cod_amount) : '', STATUS[o.status] || o.status, o.notes || '']));
      const wl = X.utils.aoa_to_sheet(all);
      wl['!cols'] = [{ wch: 26 }, { wch: 14 }, { wch: 5 }, { wch: 16 }, { wch: 30 }, ...CONTACT_COLS, { wch: 20 }, { wch: 11 }, { wch: 10 }, { wch: 24 }, { wch: 26 }, { wch: 9 }, { wch: 12 }, { wch: 24 }];
      wl['!autofilter'] = { ref: X.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: all.length - 1, c: head.length - 1 } }) };
      X.utils.book_append_sheet(wb, wl, 'Listado completo');
    }
    const used = new Set(['Resumen', 'Listado completo']);
    for (const d of list) {
      const rows = [[`${company} · Hoja de ruta y carga`], [`Repartidor: ${d.name}`, '', `Vehículo: ${d.vehicle || '—'}`], [`Fecha: ${fecha}`, '', `Pedidos: ${d.orders.length}`], [],
        ['#', 'Guía', 'Cliente', ...CONTACT_HEAD, 'Referencias', 'Horario', 'Llegada estimada', 'Productos', 'Números de serie', 'Cobrar', 'Estado', 'Notas', 'Nombre y firma de quien recibe']];
      d.orders.forEach((o, i) => rows.push([o.stop_seq && o.stop_seq < 999 ? o.stop_seq : i + 1, o.tracking_code, o.customer, ...contactCells(o), o.reference || '',
        o.appointment_time ? `${o.appointment_time} (acordada)` : o.window_start ? `${o.window_start}–${o.window_end}` : '', o.eta || '', o.items || '', o.serials || '', o.cod_amount ? Number(o.cod_amount) : '', STATUS[o.status] || o.status, o.notes || '', '']));
      if (!d.orders.length) rows.push(['', 'Sin pedidos asignados en esta fecha']);
      rows.push([], ['Inventario que trae'], ['Producto', 'Cantidad', 'Números de serie']);
      for (const it of d.inventory) rows.push([it.name, it.qty, it.serials.map((x) => x.serial + (x.order ? ` (${x.order})` : '')).join(', ')]);
      if (!d.inventory.length) rows.push(['Sin inventario asignado']);
      rows.push([], [], ['Entregó (almacén): ____________________', '', '', 'Recibió (repartidor): ____________________']);
      const ws = X.utils.aoa_to_sheet(rows);
      ws['!cols'] = [{ wch: 6 }, { wch: 16 }, { wch: 30 }, ...CONTACT_COLS, { wch: 20 }, { wch: 11 }, { wch: 10 }, { wch: 24 }, { wch: 26 }, { wch: 9 }, { wch: 12 }, { wch: 24 }, { wch: 30 }];
      let name = d.name.replace(/[\\/?*[\]:]/g, '').slice(0, 28) || 'Repartidor';
      while (used.has(name)) name = name.slice(0, 26) + '_' + used.size;
      used.add(name);
      X.utils.book_append_sheet(wb, ws, name);
    }
    const file = driverId ? `asignado-${list[0].name.replace(/\s+/g, '_')}-${date}.xlsx` : `asignado-repartidores-${date}.xlsx`;
    X.writeFile(wb, file);
    toast('Excel descargado', 'ok');
  } catch (e) { toast(e.message || 'No se pudo generar el Excel', 'bad'); }
}

// ================= Clientes mayoristas =================
const mxn = (n) => '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
async function viewAccounts(v) {
  const { rows, unassigned } = await GET('/api/accounts');
  const admin = store.user.role === 'admin';
  const pct = (a) => (a.delivered + a.failed ? Math.round((a.delivered / (a.delivered + a.failed)) * 100) + '%' : '—');
  v.innerHTML = topbar('Clientes mayoristas', admin ? `<button class="btn primary" id="accNew">${icon('plus')} Mayorista</button>` : '', 'Empresas a las que les damos el servicio de entrega: sus pedidos, resultados y estado de cuenta.') + `
    ${unassigned && rows.length ? `<div class="info-bar">${icon('info')} Hay <b>${unassigned}</b> pedidos sin mayorista. Abre un mayorista y usa <b>Ligar pedidos</b> para asignárselos.</div>` : ''}
    ${rows.length ? `<div class="grid g3" style="margin-top:10px">${rows.map((a) => `<button class="card kpi-btn acc-card" data-acc="${a.id}" style="text-align:left;${a.active ? '' : 'opacity:.6'}">
      <div class="row between"><b style="font-size:17px">${icon('building')} ${esc(a.name)}</b>${a.active ? '' : '<span class="chip off">Inactivo</span>'}</div>
      <small class="muted">${esc(a.contact_name || '')}${a.phone ? ' · ' + esc(a.phone) : ''}</small>
      <div class="grid g4" style="margin-top:10px;gap:6px">
        <div><small class="muted">Pedidos</small><br><b>${fmtN(a.orders_total)}</b></div>
        <div><small class="muted">Abiertos</small><br><b>${fmtN(a.open || 0)}</b></div>
        <div><small class="muted">Entregados</small><br><b style="color:var(--ok)">${fmtN(a.delivered || 0)}</b></div>
        <div><small class="muted">Éxito</small><br><b>${pct(a)}</b></div></div>
      <small class="muted">Tarifa: ${mxn(a.rate_delivery)} por entrega${a.rate_failed ? ` · ${mxn(a.rate_failed)} por intento fallido` : ''}</small></button>`).join('')}</div>`
      : `<div class="card empty">${icon('building')}<br>Aún no hay mayoristas.<br><small class="muted">Da de alta a las empresas que te envían entregas (p. ej. Telnor / Anderns) para separar sus pedidos y sacar su estado de cuenta.</small></div>`}`;
  $('#accNew')?.addEventListener('click', () => accountForm(null));
  $$('[data-acc]', v).forEach((b) => (b.onclick = () => accountDetail(Number(b.dataset.acc))));
}

function accountForm(a) {
  a = a || { active: 1 };
  const m = modal(a.id ? `Editar ${a.name}` : 'Nuevo mayorista', `<form id="accF" class="stack">
    <div class="grid g2"><label class="f">Nombre comercial *<input name="name" required value="${esc(a.name)}" placeholder="Telnor / Anderns" /></label>
      <label class="f">Razón social<input name="legal_name" value="${esc(a.legal_name)}" /></label></div>
    <div class="grid g3"><label class="f">RFC<input name="rfc" value="${esc(a.rfc)}" style="text-transform:uppercase" /></label>
      <label class="f">Contacto<input name="contact_name" value="${esc(a.contact_name)}" /></label>
      <label class="f">Teléfono<input name="phone" type="tel" value="${esc(a.phone)}" /></label></div>
    <div class="grid g2"><label class="f">Correo<input name="email" type="email" value="${esc(a.email)}" /></label>
      <label class="f">Condiciones de pago<input name="payment_terms" value="${esc(a.payment_terms)}" placeholder="Semanal, 15 días…" /></label></div>
    <label class="f">Domicilio<input name="address" value="${esc(a.address)}" /></label>
    <fieldset><legend>Tarifas del servicio</legend><div class="grid g2">
      <label class="f">Por entrega exitosa ($)<input name="rate_delivery" type="number" min="0" step="0.01" value="${a.rate_delivery ?? ''}" placeholder="0.00" /></label>
      <label class="f">Por intento fallido ($)<input name="rate_failed" type="number" min="0" step="0.01" value="${a.rate_failed ?? ''}" placeholder="0.00" /></label></div>
      <small class="muted">Se usan para calcular el estado de cuenta del periodo.</small></fieldset>
    <label class="f">Notas<textarea name="notes">${esc(a.notes)}</textarea></label>
    ${a.id ? `<label class="row"><input type="checkbox" name="active" ${a.active ? 'checked' : ''} /> Activo</label>` : ''}</form>`,
    { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="accSave">Guardar</button>' });
  $('#accSave', m.el).onclick = async () => {
    const f = $('#accF', m.el);
    if (!f.reportValidity()) return;
    const b = Object.fromEntries(new FormData(f));
    if (a.id) b.active = !!f.active?.checked;
    try {
      if (a.id) await PUT('/api/accounts/' + a.id, b); else await POST('/api/accounts', b);
      toast('Mayorista guardado', 'ok'); m.close(); render();
    } catch (e) { toast(e.message, 'bad'); }
  };
}

// Excel de un estado de cuenta (renglones + totales)
async function billingExcel(a, title, rows, t, file, extra = []) {
  const X = await loadXLSX();
  const head = ['Guía', 'Fecha de entrega', 'Resultado', 'Fecha programada', 'Cliente', 'Teléfono Telnor', 'Domicilio', 'Colonia', 'Repartidor', 'Recibió', 'Motivo', 'S/N', 'Importe'];
  const aoa = [[title], [a.legal_name || a.name, a.rfc ? 'RFC ' + a.rfc : ''], ...extra, [], head,
    ...rows.map((r) => [r.tracking_code, r.date, r.status === 'entregado' ? 'Entregado' : 'No entregado', r.scheduled_date || '', r.customer, r.telnor_phone || '', r.address || '', r.colonia || '', r.driver || '', r.receiver || '', r.reason || '', r.serials || '', Number(r.amount)]),
    [], ['Entregados', t.delivered, '', '', '', '', '', '', '', '', '', '', t.amount_delivered], ['No entregados (visita)', t.failed, '', '', '', '', '', '', '', '', '', '', t.amount_failed],
    ['Subtotal', '', '', '', '', '', '', '', '', '', '', '', t.total ?? t.subtotal], ['IVA 16%', '', '', '', '', '', '', '', '', '', '', '', t.iva], ['TOTAL a facturar', '', '', '', '', '', '', '', '', '', '', '', t.total_iva ?? t.total]];
  const ws = X.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [16, 12, 13, 12, 28, 14, 34, 18, 22, 22, 22, 18, 11].map((w) => ({ wch: w }));
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Estado de cuenta');
  X.writeFile(wb, file);
}
// Facturación al mayorista: marcar lo que se va a facturar y generar el estado de cuenta (folio); lo facturado ya no sale como pendiente
async function accountBilling(a, root, admin) {
  const out = $('#blOut', root), invBox = $('#blInv', root);
  let data, picked = new Set();
  const sum = () => {
    const rows = data.rows.filter((r) => picked.has(r.order_id));
    const sub = rows.reduce((x, r) => x + r.amount, 0), iva = Math.round(sub * 16) / 100;
    $('#blSel', root).innerHTML = `<b>${rows.length}</b> marcados (${rows.filter((r) => r.status === 'entregado').length} entregados, ${rows.filter((r) => r.status !== 'entregado').length} no entregados) · Subtotal ${mxn(sub)} + IVA ${mxn(iva)} = <b style="font-size:17px">${mxn(sub + iva)}</b>`;
    const g = $('#blGen', root); if (g) g.disabled = !rows.length;
  };
  const load = async () => {
    data = await GET(`/api/accounts/${a.id}/billing?to=${$('#blTo', root)?.value || today()}`);
    picked = new Set(data.rows.map((r) => r.order_id));
    const t = data.totals;
    out.innerHTML = `<div class="grid g3">
        <div class="card kpi" style="padding:10px"><div class="label">Por facturar al ${esc(data.to)}</div><div class="value" style="color:var(--warn)">${mxn(t.total_iva)}</div><div class="sub">${t.delivered} entregados + ${t.failed} no entregados (con IVA)</div></div>
        <div class="card kpi" style="padding:10px"><div class="label">Facturado (estados de cuenta)</div><div class="value">${mxn(data.billed.total)}</div><div class="sub">${fmtN(data.billed.n)} pedidos en ${data.invoices.length} estado(s)</div></div>
        <div class="card kpi" style="padding:10px"><div class="label">Cobrado</div><div class="value" style="color:var(--ok)">${mxn(data.billed.paid)}</div><div class="sub">por cobrar ${mxn(data.billed.total - data.billed.paid)}</div></div></div>
      <div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><label class="f" style="margin:0">Hasta el día<input type="date" id="blTo" value="${esc(data.to)}" max="${today()}" /></label>
        <input id="blQ" placeholder="Buscar guía, cliente, S/N…" autocomplete="off" class="grow" style="min-width:160px" />
        <select id="blRes" style="width:auto"><option value="">Todos</option><option value="entregado">Solo entregados</option><option value="fallido">Solo no entregados</option></select></div>
      <div class="row between" style="margin-top:8px;gap:8px;flex-wrap:wrap"><span id="blSel"></span>
        <span class="row" style="gap:6px"><button class="btn sm" id="blXls">${icon('download')} Excel de lo marcado</button>${admin ? '<button class="btn primary" id="blGen">Generar estado de cuenta</button>' : ''}</span></div>
      ${data.rows.length ? `<div class="table-wrap" style="max-height:340px;margin-top:8px"><table><thead><tr><th style="width:30px"><input type="checkbox" id="blAll" checked /></th><th>Guía</th><th>Fecha</th><th>Cliente</th><th>Teléfono Telnor</th><th>Resultado</th><th class="r">Importe</th></tr></thead><tbody>
        ${data.rows.map((x) => `<tr data-blr="${x.order_id}" data-res="${x.status}" data-q="${esc([x.tracking_code, x.customer, x.serials, x.telnor_phone, x.colonia].join(' ').toLowerCase())}"><td><input type="checkbox" data-bl="${x.order_id}" checked /></td><td class="mono">${esc(x.tracking_code)}</td><td class="num">${esc(x.date)}</td><td>${esc(x.customer)}${x.serials ? `<br><small class="muted mono">${esc(x.serials)}</small>` : ''}</td><td class="mono">${esc(x.telnor_phone || '')}</td><td>${badge(x.status)}${x.reason ? `<br><small class="muted">${esc(x.reason)}</small>` : ''}</td><td class="r num">${mxn(x.amount)}</td></tr>`).join('')}</tbody></table></div>`
        : '<p class="muted">Todo lo entregado ya está en un estado de cuenta. 🎉</p>'}`;
    $('#blTo', root).onchange = () => load().catch((e) => toast(e.message, 'bad'));
    const rowsEls = $$('[data-blr]', root);
    const filt = () => { const q = $('#blQ', root).value.trim().toLowerCase(), r = $('#blRes', root).value; rowsEls.forEach((tr) => (tr.hidden = (q && !tr.dataset.q.includes(q)) || (r && tr.dataset.res !== r))); };
    $('#blQ', root).oninput = filt; $('#blRes', root).onchange = filt;
    $$('[data-bl]', root).forEach((c) => (c.onchange = () => { c.checked ? picked.add(Number(c.dataset.bl)) : picked.delete(Number(c.dataset.bl)); sum(); }));
    // marcar/desmarcar todo lo que se ve (respeta búsqueda y filtro)
    $('#blAll', root)?.addEventListener('change', (e) => { rowsEls.filter((tr) => !tr.hidden).forEach((tr) => { const c = $('[data-bl]', tr); c.checked = e.target.checked; c.checked ? picked.add(Number(c.dataset.bl)) : picked.delete(Number(c.dataset.bl)); }); sum(); });
    $('#blXls', root).onclick = () => { const rows = data.rows.filter((r) => picked.has(r.order_id)); if (!rows.length) return toast('Marca lo que quieres en el Excel', 'bad');
      const sub = rows.reduce((x, r) => x + r.amount, 0), del = rows.filter((r) => r.status === 'entregado'), iva = Math.round(sub * 16) / 100;
      billingExcel(a, `Estado de cuenta (borrador) · ${a.name} · al ${data.to}`, rows, { delivered: del.length, failed: rows.length - del.length, amount_delivered: del.reduce((x, r) => x + r.amount, 0), amount_failed: sub - del.reduce((x, r) => x + r.amount, 0), total: sub, iva, total_iva: sub + iva }, `por-facturar-${a.name.replace(/\W+/g, '_')}-${data.to}.xlsx`); };
    $('#blGen', root)?.addEventListener('click', async (e) => {
      const btn = e.currentTarget; const ids = [...picked]; if (!ids.length) return toast('Marca lo que vas a facturar', 'bad');
      const note = await new Promise((ok) => { const md = modal('Generar estado de cuenta', `<p>Se genera con <b>${ids.length}</b> pedidos marcados. Ya no volverán a aparecer como pendientes de facturar.</p><label class="f">Nota (opcional)<input id="blNote" placeholder="Ej. Semana 47, factura A-123" /></label>`, { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="blOk">Generar</button>', onClose: () => ok(null) }); $('#blOk', md.el).onclick = () => { const v = $('#blNote', md.el).value; md.el.remove(); ok(v); }; });
      if (note === null) return;
      btn.disabled = true;
      try { const r = await POST(`/api/accounts/${a.id}/invoices`, { order_ids: ids, notes: note }); toast(`Estado de cuenta ${r.folio} generado: ${mxn(r.totals.total_iva)}`, 'ok'); await load(); await loadInv(); openInv(r.id); }
      catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    });
    sum();
  };
  const openInv = async (iid) => {
    const d = await GET(`/api/accounts/${a.id}/invoices/${iid}`);
    const i = d.invoice;
    billingExcel(a, `Estado de cuenta ${i.folio} · ${a.name}`, d.rows, { delivered: i.delivered, failed: i.failed, amount_delivered: i.delivered * (i.rate_delivery || 0), amount_failed: i.failed * (i.rate_failed || 0), total: i.subtotal, iva: i.iva, total_iva: i.total },
      `estado-de-cuenta-${i.folio}.xlsx`, [[`Folio ${i.folio}`, `Generado ${fmtDT(i.created_at)}`, `Periodo ${i.period_from || ''} a ${i.period_to || ''}`], ...(i.invoice_ref ? [[`Factura ${i.invoice_ref}`]] : [])]);
  };
  const loadInv = async () => {
    const list = data?.invoices || (await GET(`/api/accounts/${a.id}/billing`)).invoices;
    invBox.innerHTML = list.length ? `<div class="table-wrap"><table><thead><tr><th>Folio</th><th>Generado</th><th>Periodo</th><th class="r">Pedidos</th><th class="r">Total con IVA</th><th>Factura</th><th>Pagado</th><th></th></tr></thead><tbody>
      ${list.map((i) => `<tr><td class="mono"><b>${esc(i.folio)}</b>${i.notes ? `<br><small class="muted">${esc(i.notes)}</small>` : ''}</td><td>${fmtDT(i.created_at)}<br><small class="muted">${esc(i.created_by_name || '')}</small></td><td class="num">${esc(i.period_from || '')} – ${esc(i.period_to || '')}</td><td class="r num">${i.delivered + i.failed}<br><small class="muted">${i.delivered} ent. · ${i.failed} no ent.</small></td><td class="r num"><b>${mxn(i.total)}</b></td>
        <td>${admin ? `<input data-iref="${i.id}" value="${esc(i.invoice_ref || '')}" placeholder="Folio / UUID" style="width:130px" />` : esc(i.invoice_ref || '')}</td>
        <td>${admin ? `<label class="row" style="gap:4px"><input type="checkbox" data-ipaid="${i.id}" ${i.paid_at ? 'checked' : ''} /> ${i.paid_at ? esc(i.paid_at) : ''}</label>` : i.paid_at ? '✅ ' + esc(i.paid_at) : '—'}</td>
        <td class="r"><button class="btn sm" data-ixls="${i.id}">${icon('download')} Excel</button>${admin && !i.paid_at ? ` <button class="btn sm bad" data-icancel="${i.id}" title="Sus pedidos vuelven a quedar por facturar">Cancelar</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="muted">Aún no hay estados de cuenta generados. Márcalos en <b>Por facturar</b> y toca <b>Generar estado de cuenta</b>.</p>';
    $$('[data-ixls]', invBox).forEach((b) => (b.onclick = () => openInv(b.dataset.ixls).catch((e) => toast(e.message, 'bad'))));
    $$('[data-iref]', invBox).forEach((x) => (x.onchange = () => PUT(`/api/accounts/${a.id}/invoices/${x.dataset.iref}`, { invoice_ref: x.value }).then(() => toast('Factura guardada', 'ok')).catch((e) => toast(e.message, 'bad'))));
    $$('[data-ipaid]', invBox).forEach((x) => (x.onchange = async () => { try { await PUT(`/api/accounts/${a.id}/invoices/${x.dataset.ipaid}`, { paid: x.checked }); await load(); await loadInv(); } catch (e) { toast(e.message, 'bad'); } }));
    $$('[data-icancel]', invBox).forEach((b) => (b.onclick = async () => { if (!(await confirmDlg('¿Cancelar este estado de cuenta? Sus pedidos vuelven a quedar por facturar.'))) return; try { await api('DELETE', `/api/accounts/${a.id}/invoices/${b.dataset.icancel}`); toast('Estado de cuenta cancelado', 'ok'); await load(); await loadInv(); } catch (e) { toast(e.message, 'bad'); } }));
  };
  try { await load(); await loadInv(); } catch (e) { out.innerHTML = `<p class="muted">${esc(e.message)}</p>`; }
}

async function accountDetail(id) {
  const a = await GET('/api/accounts/' + id);
  const admin = store.user.role === 'admin';
  const first = today().slice(0, 8) + '01';
  const m = modal(a.name, `<div class="stack">
    <div class="row between"><div><small class="muted">${esc(a.legal_name || '')}${a.rfc ? ' · RFC ' + esc(a.rfc) : ''}</small><br>${esc(a.contact_name || '')} ${a.phone ? `· <a href="tel:${esc(a.phone)}">${esc(a.phone)}</a>` : ''} ${a.email ? `· <a href="mailto:${esc(a.email)}">${esc(a.email)}</a>` : ''}</div>
      <div class="row">${admin ? `<button class="btn sm" id="adEdit">${icon('cog')} Editar</button>` : ''}<a class="btn sm" href="#/orders?date=&account_id=${a.id}">${icon('box')} Ver pedidos</a><button class="btn sm" id="adLink">${icon('plus')} Ligar pedidos</button></div></div>
    <div class="grid g4">
      <div class="card kpi"><div class="label">Pedidos</div><div class="value">${fmtN(a.orders_total)}</div></div>
      <div class="card kpi"><div class="label">Abiertos</div><div class="value">${fmtN(a.open || 0)}</div></div>
      <div class="card kpi"><div class="label">Entregados</div><div class="value" style="color:var(--ok)">${fmtN(a.delivered || 0)}</div></div>
      <div class="card kpi"><div class="label">Fallidos</div><div class="value" style="color:var(--bad)">${fmtN(a.failed || 0)}</div></div></div>
    ${a.by_day.length ? `<div><h3>Por día</h3><div class="table-wrap" style="max-height:200px"><table><thead><tr><th>Fecha</th><th class="r">Pedidos</th><th class="r">Entregados</th><th class="r">Fallidos</th></tr></thead><tbody>
      ${a.by_day.map((d) => `<tr><td class="num">${esc(d.day)}</td><td class="r num">${d.total}</td><td class="r num">${d.delivered || 0}</td><td class="r num">${d.failed || 0}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
    <div class="card" style="padding:12px"><h3 style="margin-top:0">${icon('chart')} Estado de cuenta</h3>
      <div class="pill-tabs" id="blTabs"><button class="on" data-bt="pend">Por facturar</button><button data-bt="inv">Estados de cuenta generados</button><button data-bt="per">Por periodo</button></div>
      <div data-bp="pend" style="margin-top:10px"><div id="blOut"><p class="muted">Cargando…</p></div></div>
      <div data-bp="inv" hidden style="margin-top:10px"><div id="blInv"></div></div>
      <div data-bp="per" hidden style="margin-top:10px"><div class="row"><label class="f">Desde<input type="date" id="stFrom" value="${first}" /></label><label class="f">Hasta<input type="date" id="stTo" value="${today()}" /></label>
        <button class="btn" id="stGo">Calcular</button><button class="btn" id="stCsv">${icon('download')} Excel (CSV)</button></div>
      <div id="stOut" style="margin-top:8px"></div></div></div>
    ${a.notes ? `<p class="muted">${esc(a.notes)}</p>` : ''}</div>`, { wide: true, footer: '<button class="btn primary" data-close>Cerrar</button>' });
  $('#adEdit', m.el)?.addEventListener('click', () => { m.close(); accountForm(a); });
  const stmt = async () => {
    const r = await GET(`/api/accounts/${a.id}/statement?from=${$('#stFrom', m.el).value}&to=${$('#stTo', m.el).value}`);
    const t = r.totals;
    $('#stOut', m.el).innerHTML = `<div class="grid g3">
        <div><small class="muted">Entregas exitosas</small><br><b>${t.delivered}</b> × ${mxn(r.account.rate_delivery)} = <b>${mxn(t.amount_delivered)}</b></div>
        <div><small class="muted">Intentos fallidos</small><br><b>${t.failed}</b> × ${mxn(r.account.rate_failed)} = <b>${mxn(t.amount_failed)}</b></div>
        <div><small class="muted">Subtotal ${mxn(t.total)} + IVA 16% ${mxn(t.iva)}</small><br><b style="font-size:20px">${mxn(t.total_iva)}</b> <small class="muted">a facturar</small></div></div>
      <small class="muted">Cuenta por la fecha real de entrega.</small>
      ${r.rows.length ? `<div class="table-wrap" style="max-height:260px;margin-top:8px"><table><thead><tr><th>Guía</th><th>Entregado</th><th>Cliente</th><th>Teléfono Telnor</th><th>Resultado</th><th class="r">Importe</th></tr></thead><tbody>
        ${r.rows.map((x) => `<tr><td class="mono">${esc(x.tracking_code)}</td><td class="num">${esc(x.date)}</td><td>${esc(x.customer)}${x.serials ? `<br><small class="muted mono">${esc(x.serials)}</small>` : ''}</td><td class="mono">${esc(x.telnor_phone || '')}</td><td>${badge(x.status)}${x.reason ? `<br><small class="muted">${esc(x.reason)}</small>` : ''}</td><td class="r num">${mxn(x.amount)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Sin entregas ni intentos fallidos en este periodo.</p>'}`;
  };
  $('#stGo', m.el).onclick = () => stmt().catch((e) => toast(e.message, 'bad'));
  $('#stCsv', m.el).onclick = async () => {
    try {
      const res = await fetch(`/api/accounts/${a.id}/statement?format=csv&from=${$('#stFrom', m.el).value}&to=${$('#stTo', m.el).value}`, { headers: { Authorization: 'Bearer ' + store.token } });
      if (!res.ok) throw new Error('No se pudo generar el archivo');
      const blob = await res.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = (res.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/)?.[1] || 'estado-de-cuenta.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    } catch (e) { toast(e.message, 'bad'); }
  };
  $$('#blTabs button', m.el).forEach((b) => (b.onclick = () => { $$('#blTabs button', m.el).forEach((x) => x.classList.toggle('on', x === b)); $$('[data-bp]', m.el).forEach((p) => (p.hidden = p.dataset.bp !== b.dataset.bt)); if (b.dataset.bt === 'per') stmt().catch((e) => toast(e.message, 'bad')); }));
  accountBilling(a, m.el, admin);
  $('#adLink', m.el).onclick = async () => {
    const { unassigned } = await GET('/api/accounts');
    const m2 = modal(`Ligar pedidos a ${a.name}`, `<div class="stack">
      <label class="radio"><input type="radio" name="lk" value="date" checked /> <span>Los pedidos sin mayorista de la fecha <input type="date" id="lkDate" value="${today()}" style="width:auto" /></span></label>
      <label class="radio"><input type="radio" name="lk" value="all" /> <span>Todos los pedidos sin mayorista <small class="muted">(${unassigned})</small></span></label>
      <small class="muted">Los pedidos que ya tienen otro mayorista no se cambian. Para cambiar uno en particular, ábrelo en Pedidos.</small></div>`,
      { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="lkGo">Ligar</button>' });
    $('#lkGo', m2.el).onclick = async () => {
      const mode = $('input[name=lk]:checked', m2.el).value;
      try {
        const r = await POST(`/api/accounts/${a.id}/orders`, mode === 'all' ? { all_unassigned: true } : { date: $('#lkDate', m2.el).value });
        toast(`${r.updated} pedidos ligados a ${a.name}`, 'ok'); m2.close(); m.close(); accountDetail(a.id);
      } catch (e) { toast(e.message, 'bad'); }
    };
  };
}

// ================= Inventario asignado a repartidores =================
// Balance de inventario por repartidor: lo que tenía + lo asignado − entregado − devuelto = lo que debe traer, contra lo que trae hoy
async function custodyBalance() {
  const t = today();
  const m = modal('Balance de inventario por repartidor', `<div class="stack">
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">Desde<input type="date" id="cbF" value="${t.slice(0, 8)}01" /></label><label class="f">Hasta<input type="date" id="cbT" value="${t}" /></label>
      <label class="f grow">Buscar<input id="cbQ" placeholder="Repartidor o producto" /></label><button class="btn" id="cbX">${icon('download')} Excel</button></div>
    <small class="muted">Debe traer = lo que tenía al inicio + lo asignado − lo entregado a clientes − lo devuelto al almacén. La diferencia contra lo que trae hoy marca faltantes (rojo) o sobrantes.</small>
    <div id="cbBody"><p class="muted">Calculando…</p></div></div>`, { wide: true });
  let data = { rows: [] };
  const draw = () => {
    const q = normH($('#cbQ', m.el).value);
    const rows = data.rows.filter((r) => !q || normH(r.driver + ' ' + r.product).includes(q));
    const n = (x) => fmtN(x || 0);
    const diff = (r) => r.diferencia == null ? '<small class="muted">—</small>' : r.diferencia === 0 ? '<b style="color:var(--ok)">✓ 0</b>' : `<b style="color:${r.diferencia < 0 ? 'var(--bad)' : 'var(--warn,#b26d00)'}">${r.diferencia > 0 ? '+' : ''}${n(r.diferencia)}</b>`;
    $('#cbBody', m.el).innerHTML = rows.length ? `<div class="table-wrap" style="max-height:60vh"><table><thead><tr><th>Repartidor</th><th>Producto</th><th class="r">Tenía</th><th class="r">+ Asignado</th><th class="r">− Entregado</th><th class="r">− Devuelto</th><th class="r">Debe traer</th><th class="r">Trae hoy</th><th class="r">Diferencia</th><th class="r">Por entregar</th></tr></thead><tbody>
      ${rows.map((r) => `<tr><td><b>${esc(r.driver)}</b>${r.active ? '' : ' <small class="muted">(inactivo)</small>'}</td><td>${esc(r.product)}${r.serialized ? ' <small class="muted">S/N</small>' : ''}</td><td class="r num">${n(r.inicial)}</td><td class="r num">${n(r.asignado)}</td><td class="r num">${n(r.entregado)}</td><td class="r num">${n(r.devuelto)}</td><td class="r num"><b>${n(r.debe_traer)}</b></td><td class="r num">${n(r.trae)}</td><td class="r num">${diff(r)}</td><td class="r num">${n(r.por_entregar)}${r.faltan_para_ruta ? `<br><small style="color:var(--bad)">le faltan ${n(r.faltan_para_ruta)}</small>` : ''}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="muted">Sin movimientos de inventario de repartidores en esas fechas.</p>';
  };
  const load = async () => { $('#cbBody', m.el).innerHTML = '<p class="muted">Calculando…</p>'; data = await GET(`/api/custody/balance?from=${$('#cbF', m.el).value}&to=${$('#cbT', m.el).value}`); draw(); };
  $('#cbF', m.el).onchange = load; $('#cbT', m.el).onchange = load; $('#cbQ', m.el).oninput = draw;
  $('#cbX', m.el).onclick = async () => {
    const X = await loadXLSX(); const wb = X.utils.book_new();
    const rows = [['Repartidor', 'Producto', 'SKU', 'Tenía', 'Asignado', 'Entregado', 'Devuelto', 'Debe traer', 'Trae hoy', 'Diferencia', 'Por entregar']].concat(data.rows.map((r) => [r.driver, r.product, r.sku, r.inicial, r.asignado, r.entregado, r.devuelto, r.debe_traer, r.trae, r.diferencia ?? '', r.por_entregar]));
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(rows), 'Balance');
    X.writeFile(wb, `balance-repartidores-${data.from}-a-${data.to}.xlsx`);
  };
  load().catch((e) => toast(e.message, 'bad'));
}
function assignToDriver(drivers, products, preDriver) {
  const act = drivers.filter((d) => d.active);
  if (!act.length) return toast('Primero da de alta repartidores en Usuarios', 'bad');
  const m = modal('Asignar inventario a repartidor', `<div class="stack">
    <div class="grid g2"><label class="f">Repartidor<select id="adDrv">${act.filter((d) => !d.open).map((d) => `<option value="${d.id}" ${d.id === preDriver ? 'selected' : ''}>${esc(d.name)}${d.total ? ` (ya trae ${d.total})` : ''}</option>`).join('')}
        <option value="open" ${preDriver === 'open' ? 'selected' : ''}>🔓 Abierto · lo entrega cualquier repartidor${(drivers.find((d) => d.open)?.total) ? ` (ya hay ${drivers.find((d) => d.open).total})` : ''}</option></select></label>
      <label class="f">Referencia<input id="adRef" placeholder="Salida del ${today()}, zona…" maxlength="80" /></label></div>
    <div class="pill-tabs" id="adMode"><button class="on" data-m="pick">${icon('check')} Elegir del almacén</button><button data-m="sn">${icon('scan')} Escanear o pegar S/N</button></div>
    <div data-p="pick" class="stack">
      <div class="row"><input id="adQ" class="grow" placeholder="Buscar producto, S/N, pedido o cliente" /><button class="btn sm primary" id="adAll" title="Marca todos los equipos y productos que se ven en la lista (respeta la búsqueda)">${icon('check')} Seleccionar todo</button><button class="btn sm" id="adNone">Quitar selección</button></div>
      <div id="adAvail" class="stack" style="max-height:48vh;overflow:auto"><p class="muted">Cargando inventario disponible…</p></div>
      <div class="row between assign-bar" style="position:sticky;bottom:0;background:var(--surface);padding-top:8px;border-top:1px solid var(--border)">
        <small id="adSel" class="muted">Nada seleccionado</small><button class="btn primary" id="adPick" disabled>${icon('truck')} Asignar</button></div></div>
    <div data-p="sn" class="stack" hidden>
      <div class="row"><button class="btn primary grow" id="adScan">${icon('scan')} Escanear equipos</button></div>
      <label class="f">…o pega los números de serie (uno por línea, desde Excel)<textarea id="adList" rows="5" placeholder="HWTCDE3CE28A&#10;HWTCDE31818A"></textarea></label>
      <div class="row"><button class="btn" id="adPaste">Asignar lista</button><small class="muted" id="adCount"></small></div></div>
    <div class="scan-log" id="adLog"></div></div>`, { wide: true, footer: '<button class="btn primary" data-close>Listo</button>', onClose: () => render() });
  const drv = () => $('#adDrv', m.el).value;
  const drvName = () => ($('#adDrv', m.el).value === 'open' ? 'Abierto' : $('#adDrv', m.el).selectedOptions[0].text.replace(/ \(ya trae.*$/, ''));
  const ref = () => $('#adRef', m.el).value;
  const log = (ok, txt) => $('#adLog', m.el).insertAdjacentHTML('afterbegin', `<div style="${ok ? '' : 'color:var(--bad)'}">${ok ? '✅' : '⛔'} ${txt}</div>`);
  $$('#adMode button', m.el).forEach((b) => (b.onclick = () => { $$('#adMode button', m.el).forEach((x) => x.classList.toggle('on', x === b)); $$('[data-p]', m.el).forEach((p) => (p.hidden = p.dataset.p !== b.dataset.m)); }));

  // --- Elegir del almacén: varios productos y equipos a la vez ---
  let avail = { serialized: [], plain: [] };
  const box = $('#adAvail', m.el);
  const selSN = new Set();
  const selQty = new Map(); // product_id -> qty
  let vis = { ser: [], pl: [], q: '' }; // lo que se ve en la lista (según la búsqueda)
  const updateBar = () => {
    const nP = [...selQty.values()].reduce((a, q) => a + q, 0);
    const parts = [selSN.size ? `${selSN.size} equipo${selSN.size === 1 ? '' : 's'} con S/N` : '', nP ? `${nP} pieza${nP === 1 ? '' : 's'} de ${selQty.size} producto${selQty.size === 1 ? '' : 's'}` : ''].filter(Boolean);
    $('#adSel', m.el).innerHTML = parts.length ? `<b>${parts.join(' + ')}</b>` : 'Nada seleccionado';
    const btn = $('#adPick', m.el);
    btn.disabled = !parts.length;
    btn.innerHTML = `${icon('truck')} Asignar a ${esc(drvName())}`;
  };
  const draw = () => {
    const q = normH($('#adQ', m.el).value);
    const hit = (...t) => !q || t.some((x) => normH(x).includes(q));
    const ser = avail.serialized.map((p) => ({ ...p, list: hit(p.name, p.sku) ? p.serials : p.serials.filter((s) => hit(s.serial, s.tracking_code, s.customer)) })).filter((p) => p.list.length);
    const pl = avail.plain.filter((p) => hit(p.name, p.sku));
    vis = { ser, pl, q };
    box.innerHTML = (ser.map((p) => {
      const on = p.list.filter((s) => selSN.has(s.serial)).length;
      return `<div class="card" style="padding:10px 12px"><div class="row between"><label class="row"><input type="checkbox" data-allp="${p.id}" ${on === p.list.length ? 'checked' : ''} /> <b>${esc(p.name)}</b> <small class="muted">${esc(p.sku)}</small></label>
        <div class="row"><small class="muted">${on}/${p.list.length}</small><input type="number" min="1" max="${p.list.length}" placeholder="Cant." style="width:80px" data-firstn="${p.id}" title="Seleccionar los primeros N" /><button class="btn sm" data-firstgo="${p.id}">Elegir</button></div></div>
        <div style="max-height:220px;overflow:auto;margin-top:6px">${p.list.map((s) => `<label class="row" style="padding:5px 0;border-top:1px solid var(--border)"><input type="checkbox" data-sn="${esc(s.serial)}" ${selSN.has(s.serial) ? 'checked' : ''} /> <span class="mono grow">${esc(s.serial)}</span>
          <small class="muted">${s.status === 'asignado' ? `Pedido ${esc(s.tracking_code || '')}${s.customer ? ' · ' + esc(s.customer) : ''}` : 'Libre'}</small></label>`).join('')}</div></div>`;
    }).join('') + (pl.length ? `<div class="card" style="padding:10px 12px"><b>Productos por cantidad</b> <small class="muted">· los equipos con S/N también se pueden dar solo por cantidad: el repartidor registra el S/N al entregar</small><div class="table-wrap"><table><tbody>${pl.map((p) => `<tr><td><label class="row"><input type="checkbox" data-pp="${p.id}" ${selQty.has(p.id) ? 'checked' : ''} /> <span><b>${esc(p.name)}</b>${p.by_qty ? ' <span class="chip">sin detalle de S/N</span>' : ''}<br><small class="muted">${esc(p.sku)} · disponibles: ${p.available} ${esc(p.unit || 'pza')}</small></span></label></td>
        <td class="r"><input type="number" min="1" max="${p.available}" value="${selQty.get(p.id) || 1}" style="width:90px" data-pq="${p.id}" /></td></tr>`).join('')}</tbody></table></div></div>` : '')) ||
      `<p class="muted">${q ? 'Nada coincide con la búsqueda.' : 'No hay inventario disponible en el almacén para asignar.'}</p>`;
    $$('[data-sn]', box).forEach((c) => (c.onchange = () => { c.checked ? selSN.add(c.dataset.sn) : selSN.delete(c.dataset.sn); draw(); }));
    $$('[data-allp]', box).forEach((c) => (c.onchange = () => { const p = ser.find((x) => x.id === Number(c.dataset.allp)); p.list.forEach((s) => (c.checked ? selSN.add(s.serial) : selSN.delete(s.serial))); draw(); }));
    $$('[data-firstgo]', box).forEach((b) => (b.onclick = () => {
      const p = ser.find((x) => x.id === Number(b.dataset.firstgo));
      const n = Math.min(p.list.length, Number($(`[data-firstn="${p.id}"]`, box).value) || 0);
      if (!n) return toast('Escribe cuántos equipos', 'bad');
      p.list.forEach((s) => selSN.delete(s.serial));
      // primero los libres, luego los ya ligados a un pedido
      [...p.list].sort((a, z) => (a.status === 'disponible' ? 0 : 1) - (z.status === 'disponible' ? 0 : 1)).slice(0, n).forEach((s) => selSN.add(s.serial));
      draw();
    }));
    const setQ = (id) => { const pr = avail.plain.find((x) => x.id === id); const inp = $(`[data-pq="${id}"]`, box); let v = Math.trunc(Number(inp.value)) || 1; v = Math.max(1, Math.min(pr.available, v)); inp.value = v; return v; };
    $$('[data-pp]', box).forEach((c) => (c.onchange = () => { const id = Number(c.dataset.pp); c.checked ? selQty.set(id, setQ(id)) : selQty.delete(id); updateBar(); }));
    $$('[data-pq]', box).forEach((i) => (i.oninput = () => { const id = Number(i.dataset.pq); if (!selQty.has(id)) { selQty.set(id, 1); $(`[data-pp="${id}"]`, box).checked = true; } selQty.set(id, setQ(id)); updateBar(); }));
    updateBar();
  };
  const load = async () => { try { avail = await GET('/api/custody/available'); draw(); } catch (e) { box.innerHTML = `<p class="muted">⚠️ ${esc(e.message)}</p>`; } };
  $('#adQ', m.el).oninput = draw;
  $('#adNone', m.el).onclick = () => { selSN.clear(); selQty.clear(); draw(); };
  // todo lo visible: todos los S/N y cada producto por cantidad con todo lo disponible
  $('#adAll', m.el).onclick = () => {
    vis.ser.forEach((p) => p.list.forEach((x) => selSN.add(x.serial)));
    vis.pl.forEach((p) => selQty.set(p.id, p.available));
    draw();
    const n = selSN.size + [...selQty.values()].reduce((a, q) => a + q, 0);
    if (n) toast(`${n} unidades seleccionadas${vis.q ? ' (según la búsqueda)' : ''}`, 'ok');
  };
  $('#adDrv', m.el).onchange = updateBar;
  $('#adPick', m.el).onclick = async (e) => {
    const btn = e.currentTarget;
    const nTot = selSN.size + [...selQty.values()].reduce((a, q) => a + q, 0);
    if (!(await confirmDlg(`¿Asignar ${nTot} unidad${nTot === 1 ? '' : 'es'} a ${drvName()}?`))) return;
    btn.disabled = true;
    try {
      const r = await POST('/api/custody/assign', { driver_id: drv(), serials: [...selSN], items: [...selQty].map(([product_id, qty]) => ({ product_id, qty })), reference: ref() });
      for (const x of r.results) log(x.ok, x.serial ? `<b class="mono">${esc(x.serial)}</b>${x.ok ? ` → ${esc(r.driver)}${x.note ? ' · ' + esc(x.note) : ''}` : ' · ' + esc(x.error)}` : `${x.qty} × ${esc(x.product)} → ${esc(r.driver)}`);
      toast(`${r.assigned} unidades asignadas a ${r.driver}${r.errors.length ? `, ${r.errors.length} con error` : ''}`, r.errors.length ? '' : 'ok');
      selSN.clear(); selQty.clear();
      await load();
    } catch (er) { toast(er.message, 'bad'); updateBar(); }
  };
  load();

  // --- Escanear o pegar S/N ---
  const sendSN = async (list) => {
    const r = await POST('/api/custody/assign', { driver_id: drv(), serials: list, reference: ref() });
    for (const x of r.results) log(x.ok, `<b class="mono">${esc(x.serial)}</b>${x.ok ? ` → ${esc(r.driver)}${x.note ? ' · ' + esc(x.note) : ''}` : ' · ' + esc(x.error)}`);
    load();
    return r;
  };
  $('#adList', m.el).oninput = (e) => { const n = e.target.value.split(/[\r\n,;\t]+/).filter((x) => x.trim()).length; $('#adCount', m.el).textContent = n ? `${n} series en la lista` : ''; };
  excelSerialsInto($('#adList', m.el));
  $('#adPaste', m.el).onclick = async () => {
    const list = $('#adList', m.el).value.split(/[\r\n,;\t]+/).map((x) => x.trim()).filter(Boolean);
    if (!list.length) return toast('Pega al menos una serie', 'bad');
    try { const r = await sendSN(list); toast(`${r.assigned} equipos asignados a ${r.driver}${r.errors.length ? `, ${r.errors.length} con error` : ''}`, r.errors.length ? '' : 'ok'); $('#adList', m.el).value = ''; $('#adCount', m.el).textContent = ''; }
    catch (e) { toast(e.message, 'bad'); }
  };
  $('#adScan', m.el).onclick = () => openScanner({
    title: 'Asignar equipos', continuous: true,
    hint: `Repartidor: ${drvName()}. Cada lectura le asigna un equipo.`,
    onCode: async (code) => { const r = await sendSN([code]); if (!r.assigned) throw new Error(r.errors[0]?.error || 'No asignado'); return `asignado a ${r.driver}`; },
  });
}

function custodyDetail(d, after = null) {
  let chg = false; // desde otra ventana solo se refresca si hubo cambios
  const m = modal(`Inventario de ${d.name}`, `<div class="stack">
    <div class="row between"><b>${d.total} unidades</b><div class="row">${d.open ? '' : `<button class="btn sm" id="cdXls">${icon('download')} Excel</button>`}<button class="btn sm" id="cdAdd">${icon('plus')} Asignar más</button>${d.open ? '' : `<button class="btn sm" id="cdOpen" title="Lo podrá entregar cualquier repartidor">🔓 Pasar a abierto</button>`}<button class="btn sm bad" id="cdAll">Devolver todo al almacén</button></div></div>
    ${d.items.map((it) => `<div class="card" style="padding:12px"><div class="row between"><div><b>${esc(it.name)}</b> <small class="muted">${esc(it.sku)}</small></div><b>${it.qty}</b></div>
      ${it.serials.length ? `${d.open ? '' : `<div class="row" style="margin:8px 0;flex-wrap:wrap;gap:8px"><label class="row"><input type="checkbox" data-ret-all="${it.product_id}" /> Marcar los ${it.serials.length}</label><button class="btn sm" data-ret-scan>${icon('scan')} Escanear</button><button class="btn sm" data-ret-paste>Pegar lista de S/N</button><button class="btn sm primary" data-ret-sel="${it.product_id}" disabled>Devolver marcados</button></div>`}<div class="table-wrap" style="max-height:220px"><table><tbody>${it.serials.map((s) => `<tr><td class="mono"><label class="row">${d.open ? '' : `<input type="checkbox" data-ret-chk="${it.product_id}" value="${esc(s.serial)}" /> `}${esc(s.serial)}</label></td><td><small class="muted">${s.order ? 'Pedido ' + esc(s.order) : 'Sin pedido'} · desde ${fmtDT(s.since)}</small></td><td class="r"><button class="btn sm" data-ret-sn="${esc(s.serial)}">Devolver</button></td></tr>`).join('')}</tbody></table></div>` : ''}
      ${it.qty > it.serials.length ? `<div class="row" style="margin-top:8px">${it.serials.length ? `<small class="muted">Sin número de serie (${it.qty - it.serials.length}):</small>` : ''}<input type="number" min="1" max="${it.qty - it.serials.length}" value="${it.qty - it.serials.length}" style="width:90px" data-ret-qty="${it.product_id}" /><button class="btn sm" data-ret-p="${it.product_id}">Devolver al almacén</button></div>` : ''}</div>`).join('')}
    <div><h3>Movimientos</h3><div class="timeline" id="cdLog"><p class="muted">Cargando…</p></div></div></div>`, { wide: true, footer: '<button class="btn primary" data-close>Cerrar</button>', onClose: () => (after ? chg && after() : render()) });
  const ret = async (body, msg) => { try { const r = await POST('/api/custody/return', { driver_id: d.id, ...body }); if (r.returned) chg = true; const bad = r.errors?.length || 0; toast(`${r.returned} ${msg}${bad ? ` · ${bad} no se devolvieron: ${r.errors.slice(0, 3).map((x) => x.serial).join(', ')}${bad > 3 ? '…' : ''} (${r.errors[0].error})` : ''}`, bad ? 'bad' : 'ok'); if (r.returned) m.close(); } catch (e) { toast(e.message, 'bad'); } };
  // varios equipos con S/N a la vez: marcados, escaneados o pegados de una lista
  const chks = (pid) => $$('[data-ret-chk]', m.el).filter((c) => !pid || c.dataset.retChk === pid);
  const selBar = () => $$('[data-ret-sel]', m.el).forEach((b) => {
    const all = chks(b.dataset.retSel), n = all.filter((c) => c.checked).length;
    b.disabled = !n; b.textContent = n ? `Devolver ${n} marcado${n === 1 ? '' : 's'}` : 'Devolver marcados';
    const a = $(`[data-ret-all="${b.dataset.retSel}"]`, m.el); a.checked = n > 0 && n === all.length; a.indeterminate = n > 0 && n < all.length;
  });
  const mark = (list) => {
    const by = new Map(chks().map((c) => [c.value.toUpperCase(), c]));
    const miss = [];
    for (const x of list) { const c = by.get(x.toUpperCase()); if (c) c.checked = true; else miss.push(x); }
    selBar();
    return miss;
  };
  chks().forEach((c) => (c.onchange = selBar));
  $$('[data-ret-all]', m.el).forEach((a) => (a.onchange = () => { const on = a.checked; chks(a.dataset.retAll).forEach((c) => (c.checked = on)); selBar(); }));
  $$('[data-ret-sel]', m.el).forEach((b) => (b.onclick = async () => {
    const serials = chks(b.dataset.retSel).filter((c) => c.checked).map((c) => c.value);
    if (serials.length && (await confirmDlg(`¿${d.name} devolvió al almacén ${serials.length} equipo${serials.length === 1 ? '' : 's'}?`))) ret({ serials }, 'equipos devueltos al almacén');
  }));
  $$('[data-ret-scan]', m.el).forEach((b) => (b.onclick = () => openScanner({
    title: 'Equipos que devuelve', continuous: true, hint: `Cada lectura marca un equipo de ${d.name}. Al terminar toca "Devolver marcados".`,
    onCode: async (code) => { if (mark([String(code).trim()]).length) throw new Error(`${d.name} no trae ${code}`); return 'marcado'; },
  })));
  $$('[data-ret-paste]', m.el).forEach((b) => (b.onclick = () => {
    const pm = modal('Pegar S/N que devuelve', '<label>Números de serie (uno por renglón)<textarea id="rpList" rows="8" class="mono"></textarea></label>', { footer: '<button class="btn" data-close>Volver</button><button class="btn primary" id="rpGo">Marcar</button>' });
    const ta = $('#rpList', pm.el); excelSerialsInto(ta);
    $('#rpGo', pm.el).onclick = () => {
      const list = [...new Set(ta.value.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean))];
      if (!list.length) return toast('Pega al menos una serie', 'bad');
      const miss = mark(list); pm.close();
      toast(`${list.length - miss.length} marcados${miss.length ? ` · ${miss.length} no los trae: ${miss.slice(0, 3).join(', ')}${miss.length > 3 ? '…' : ''}` : ''}. Falta tocar "Devolver marcados"`, miss.length ? 'bad' : 'ok');
    };
  }));
  $('#cdOpen', m.el)?.addEventListener('click', async () => {
    if (!(await confirmDlg(`¿Pasar a "abierto" lo que trae ${d.name} y que aún no está ligado a un pedido? Lo podrá entregar cualquier repartidor.`))) return;
    try {
      const serials = d.items.flatMap((it) => it.serials.filter((x) => !x.order).map((x) => x.serial));
      const plain = d.items.filter((it) => !it.serialized && it.qty > 0);
      let n = 0;
      if (serials.length) n += (await POST('/api/custody/assign', { driver_id: 'open', serials, reference: `Liberado por ${d.name}` })).assigned;
      for (const it of plain) {
        await POST('/api/custody/return', { driver_id: d.id, product_id: it.product_id, qty: it.qty });
        n += (await POST('/api/custody/assign', { driver_id: 'open', items: [{ product_id: it.product_id, qty: it.qty }], reference: `Liberado por ${d.name}` })).assigned;
      }
      toast(`${n} unidades ahora están abiertas para cualquier repartidor`, 'ok'); chg = true; m.close();
    } catch (e) { toast(e.message, 'bad'); }
  });
  $('#cdXls', m.el)?.addEventListener('click', () => exportAssignedExcel(today(), d.id));
  $('#cdAll', m.el).onclick = async () => { if (await confirmDlg(`¿${d.name} devolvió al almacén todo lo que traía (${d.total} unidades)?`)) ret({ all: true }, 'unidades devueltas al almacén'); };
  $('#cdAdd', m.el).onclick = async () => { m.close(); const [c, p] = await Promise.all([GET('/api/custody'), GET('/api/products?limit=500')]); assignToDriver(c.drivers, p.rows, d.id); };
  $$('[data-ret-sn]', m.el).forEach((b) => (b.onclick = () => ret({ serials: [b.dataset.retSn] }, 'equipo devuelto al almacén')));
  $$('[data-ret-p]', m.el).forEach((b) => (b.onclick = () => ret({ product_id: b.dataset.retP, qty: $(`[data-ret-qty="${b.dataset.retP}"]`, m.el).value }, 'unidades devueltas al almacén')));
  GET(`/api/custody/${d.id}/log`).then((l) => { $('#cdLog', m.el).innerHTML = custodyLogHtml(l); }).catch(() => {});
}
const CUST_ACT = { asignado: ['Recibió', 'ok'], devuelto: ['Devolvió al almacén', ''], entregado: ['Entregó al cliente', 'warn'] };
const custodyLogHtml = (l) => l.map((x) => `<div><b>${CUST_ACT[x.action]?.[0] || esc(x.action)}</b> ${x.serial ? `<span class="mono">${esc(x.serial)}</span>` : `${x.qty} ×`} ${esc(x.product_name)}${x.tracking_code ? ` · pedido <span class="mono">${esc(x.tracking_code)}</span>` : ''}<br><small class="muted">${fmtDT(x.created_at)}${x.by_name ? ' · ' + esc(x.by_name) : ''}${x.reference ? ' · ' + esc(x.reference) : ''}</small></div>`).join('') || '<p class="muted">Sin movimientos</p>';

// Repartidor: lo que trae consigo
async function viewMyStock(v) {
  const r = await GET('/api/my/custody');
  v.innerHTML = topbar('Mi inventario', '', 'Equipos y productos que te entregó el almacén. Al entregar un pedido se descuentan solos.') + `
    <div class="card"><h2 style="margin-top:0">${icon('search')} Buscar producto</h2>
      <form class="row" id="msQ"><input name="q" class="grow" placeholder="Nombre, SKU, código de barras o S/N" autocomplete="off" /><button type="button" class="btn" id="msScan">${icon('scan')}</button><button class="btn primary">Buscar</button></form>
      <div id="msRes" style="margin-top:8px"></div></div>`;
  v.insertAdjacentHTML('beforeend', `
    <div class="grid g2"><div class="card kpi"><div class="label">Unidades que traes</div><div class="value">${r.total || 0}</div></div>
      <div class="card kpi"><div class="label">Productos</div><div class="value">${r.items?.length || 0}</div></div></div>
    ${(r.items || []).map((it) => `<div class="card" style="margin-top:12px"><div class="row between"><div><b>${esc(it.name)}</b><br><small class="muted">${esc(it.sku)}</small></div><b style="font-size:22px">${it.qty}</b></div>
      ${it.serialized && it.qty > it.serials.length ? `<div class="offline-bar" style="margin:8px 0 0">📦 ${it.qty - it.serials.length} de tu dotación sin S/N: al entregar elige o escanea el S/N del equipo que dejas.</div>` : ''}${it.serialized ? `<div class="sn-list" style="margin-top:8px">${it.serials.map((s) => `<div class="row between" style="padding:6px 0;border-top:1px solid var(--border)"><span class="mono">${esc(s.serial)}</span><small class="muted">${s.order ? 'Pedido ' + esc(s.order) : 'Libre'}</small></div>`).join('')}</div>` : ''}</div>`).join('') || '<div class="card empty" style="margin-top:12px">No traes inventario asignado. El almacén te lo asigna antes de salir.</div>'}
    ${(r.cell || []).length ? `<div class="card" style="margin-top:12px"><h2>${icon('users')} Inventario de tu célula</h2><p class="muted" style="margin-top:0">Lo comparten: cuando no te alcance lo tuyo, tus entregas se descuentan de aquí.</p>
      ${r.cell.map((c) => `<div class="row between" style="padding:6px 0;border-top:1px solid var(--border)"><span><b>${esc(c.name)}</b><br><small class="muted">${c.items.map((i) => `${esc(i.name)}: ${i.qty}`).join(' · ')}</small></span><b>${c.total}</b></div>`).join('')}</div>` : ''}
    ${(r.open_items || []).length ? `<div class="card" style="margin-top:12px"><h2>🔓 Abierto · cualquier repartidor</h2><p class="muted" style="margin-top:0">Inventario que puede entregar cualquiera. Al usarlo en una entrega pasa a ser tuyo.</p>
      ${r.open_items.map((it) => `<div class="row between" style="padding:6px 0;border-top:1px solid var(--border)"><span><b>${esc(it.name)}</b>${it.serialized ? `<br><small class="muted mono">${it.serials.map((x) => esc(x.serial)).join(' · ')}</small>` : ''}</span><b>${it.qty}</b></div>`).join('')}</div>` : ''}
    <div class="card" style="margin-top:12px"><h2>Movimientos</h2><div class="timeline">${custodyLogHtml(r.log || [])}</div></div>`);
  wireStockSearch(v);
}
// Repartidor: buscar producto o S/N y ver dónde está (contigo, abierto, almacén, otro repartidor o entregado)
const SN_WHERE = { tuyo: ['Lo traes tú', 'ok'], abierto: ['🔓 Abierto (puedes entregarlo)', 'ok'], almacen: ['📦 En almacén', ''], otro: ['Lo trae otro repartidor', 'warn'], entregado: ['Entregado', 'off'], baja: ['Dado de baja', 'off'] };
function wireStockSearch(v) {
  const out = $('#msRes', v);
  let t;
  const run = async (q) => {
    q = String(q || '').trim();
    if (q.length < 2) { out.innerHTML = ''; return; }
    out.innerHTML = '<small class="muted">Buscando…</small>';
    try {
      const r = await GET('/api/my/lookup?q=' + encodeURIComponent(q));
      out.innerHTML = (r.serials.map((s) => { const w = SN_WHERE[s.where] || [s.where, '']; return `<div class="row between" style="padding:8px 0;border-top:1px solid var(--border);gap:8px">
          <span><b class="mono">${esc(s.serial)}</b><br><small class="muted">${esc(s.product)}${s.order ? ' · pedido ' + esc(s.order) : ''}${s.customer ? ' · ' + esc(s.customer) : ''}${s.holder ? ' · ' + esc(s.holder) : ''}</small></span>
          <span class="chip ${w[1]}">${w[0]}</span></div>`; }).join('') +
        r.products.map((p) => `<div style="padding:8px 0;border-top:1px solid var(--border)"><div class="row between"><b>${esc(p.name)}</b><small class="muted">${esc(p.sku)}${p.serialized ? ' · con S/N' : ''}</small></div>
          <div class="row" style="gap:6px;margin-top:4px;flex-wrap:wrap"><span class="chip ${p.mine ? 'ok' : ''}">Traes ${p.mine}</span><span class="chip">🔓 Abiertos ${p.open}</span><span class="chip">📦 Almacén ${p.warehouse}</span></div></div>`).join(''))
        || '<p class="muted" style="margin:6px 0 0">No se encontró ningún producto ni número de serie con eso.</p>';
    } catch (e) { out.innerHTML = `<small style="color:var(--bad)">${esc(e.message)}</small>`; }
  };
  const f = $('#msQ', v);
  f.onsubmit = (e) => { e.preventDefault(); run(f.q.value); };
  f.q.oninput = () => { clearTimeout(t); t = setTimeout(() => run(f.q.value), 350); };
  $('#msScan', v).onclick = () => openScanner({ title: 'Buscar producto o S/N', onCode: async (c) => { f.q.value = c; run(c); return 'buscando'; } });
}

const snState = { q: '', status: '', product_id: '' };
async function viewSerials(v) {
  const r = await GET('/api/serials?' + new URLSearchParams({ ...snState, limit: 200 }));
  const st = Object.fromEntries(r.stats.map((x) => [x.status, x.n]));
  v.innerHTML = topbar('Números de serie', `<button class="btn" id="snFind">${icon('search')} Buscar S/N</button><button class="btn primary" id="snRecv">${icon('scan')} Recibir equipos</button>`,
    'Cada equipo por su número de serie: cuándo llegó, a qué pedido se asignó y a quién se entregó.') + `
  <div class="grid g4">${Object.entries(SN_STATUS).map(([k, [l]]) => `<button class="card kpi kpi-btn" data-st="${k}"><div class="label">${l}</div><div class="value">${st[k] || 0}</div></button>`).join('')}</div>
  ${r.products.length ? `<div class="card" style="margin-top:14px"><h2>Productos con control de serie</h2><div class="table-wrap"><table><thead><tr><th>Producto</th><th class="r">Existencia</th><th class="r">Con S/N en almacén</th><th class="r">Sin S/N registrado</th><th></th></tr></thead><tbody>
    ${r.products.map((p) => `<tr><td><b>${esc(p.name)}</b><br><small class="muted">${esc(p.sku)}</small></td><td class="r num">${p.stock}</td><td class="r num">${p.disponibles || 0}</td>
      <td class="r num">${Math.max(0, p.stock - (p.disponibles || 0)) ? `<span class="chip warn">${Math.max(0, p.stock - (p.disponibles || 0))}</span>` : '0'}</td><td class="r"><button class="btn sm" data-recv="${p.id}">Recibir</button></td></tr>`).join('')}
    </tbody></table></div><small class="muted">"Sin S/N registrado" es existencia anterior al control por serie: su número se registra al asignarlo a un pedido.</small></div>`
    : `<div class="info-bar" style="margin-top:14px">${icon('info')} Ningún producto usa número de serie todavía. En <a href="#/inventory">Inventario</a> abre el producto (p. ej. el módem) y activa <b>Controlar por número de serie</b>.</div>`}
  <div class="card" style="margin-top:14px">
    <form class="toolbar" id="snF"><label class="search">${icon('search')}<input name="q" type="search" placeholder="S/N, guía o cliente…" value="${esc(snState.q)}" /></label>
      <select name="product_id"><option value="">Todos los productos</option>${r.products.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
      <select name="status"><option value="">Todos los estados</option>${Object.entries(SN_STATUS).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join('')}</select></form>
    <div class="table-wrap"><table><thead><tr><th>S/N</th><th>Producto</th><th>Estado</th><th>Pedido / cliente</th><th>Último movimiento</th></tr></thead><tbody>
    ${r.rows.map((s) => `<tr class="click" data-sn="${esc(s.serial)}"><td><b class="mono">${esc(s.serial)}</b></td><td>${esc(s.product_name)}</td><td>${snChip(s.status)}${s.holder_name ? `<br><small class="muted">${icon('truck')} ${esc(s.holder_name)}</small>` : ''}</td>
      <td>${s.tracking_code ? `<span class="mono">${esc(s.tracking_code)}</span><br><small class="muted">${esc(s.customer_name || '')}</small>` : '—'}</td><td><small>${fmtDT(s.updated_at)}</small></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Sin equipos con estos filtros</td></tr>'}
    </tbody></table></div><div class="pager"><small class="muted">${r.rows.length} de ${r.total}</small></div></div>`;
  const f = $('#snF');
  f.product_id.value = snState.product_id; f.status.value = snState.status;
  let t;
  f.oninput = (e) => { clearTimeout(t); t = setTimeout(() => { Object.assign(snState, Object.fromEntries(new FormData(f))); render(); }, e.target.name === 'q' ? 350 : 0); };
  f.onsubmit = (e) => e.preventDefault();
  $$('[data-st]', v).forEach((b) => (b.onclick = () => { snState.status = snState.status === b.dataset.st ? '' : b.dataset.st; render(); }));
  $$('[data-sn]', v).forEach((tr) => (tr.onclick = () => serialDetail(tr.dataset.sn).catch((e) => toast(e.message, 'bad'))));
  $$('[data-recv]', v).forEach((b) => (b.onclick = () => receiveSerials(r.products, b.dataset.recv)));
  $('#snRecv').onclick = () => receiveSerials(r.products);
  $('#snFind').onclick = () => openScanner({ title: 'Buscar número de serie', onCode: async (c) => { await serialDetail(c); } });
  if (snState.q) { const i = f.q; i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
}

// ================= Importación de clientes (Excel / CSV / Sheets) =================
const CUST_FIELDS = [
  ['name', 'Nombre', ['nombre completo', 'nombre', 'cliente', 'razon social', 'titular linea', 'titular']],
  ['phone', 'Teléfono móvil (WhatsApp/SMS)', ['contacto sugerido', 'tel contacto', 'telefono contacto', 'celular', 'cel registro', 'movil', 'whatsapp', 'telefono celular']],
  ['phone2', 'Celular 2 (si falta el 1)', ['cel registro', 'cel ivr', 'cel queja']],
  ['phone_line', 'Teléfono fijo (se usa como adicional)', ['telefono', 'tel registro', 'linea', 'telefono fijo']],
  ['phone_alt', 'Teléfono adicional', ['contacto alterno', 'telefono alterno']],
  ['email', 'Correo', ['correo sugerido', 'correo', 'email', 'e mail']],
  ['street', 'Calle', ['calle', 'dom calle']],
  ['number', 'Número', ['numero', 'num', 'no exterior', 'numero exterior', 'dom numero']],
  ['colonia', 'Colonia', ['colonia', 'dom colonia', 'colonia bdci', 'colonia p c']],
  ['address', 'Domicilio completo (si viene en una sola columna)', ['domicilio', 'direccion', 'address']],
  ['city', 'Ciudad', ['ciudad nombre', 'ciudad', 'municipio']],
  ['zip', 'C.P.', ['cp', 'codigo postal', 'c p']],
  ['inegi', 'Clave INEGI del municipio (define Tecate, Rosarito, San Felipe…)', ['cve inegi', 'clave inegi', 'inegi', 'cve mun', 'clave municipio']],
  ['reference', 'Referencias', ['referencia', 'referencias', 'entre calles']],
  ['external_id', 'Teléfono Telnor (identifica al cliente)', ['telefono', 'linea', 'cuenta', 'id cliente', 'folio']],
  ['origin', 'Origen (CAT, Lista Telnor, Call center…)', ['origen', 'origen cliente', 'canal', 'fuente']],
  ['lat', 'Latitud', ['latitud', 'lat']],
  ['lng', 'Longitud', ['longitud', 'lng', 'lon']],
];
const NOTE_HINTS = ['modem serie', 'modem modelo', 'paquete', 'ont inc', 'telefono', 'wifi apagado', 'modelo actual', 'quejas'];
function guessCustMap(headers) {
  const n = headers.map(normH);
  const map = {};
  const used = new Set();
  for (const pass of ['exact', 'partial']) for (const [k, , syn] of CUST_FIELDS) {
    if (map[k] != null) continue;
    const i = n.findIndex((h, idx) => (!used.has(idx) || k === 'external_id' || k === 'phone_line') && h && syn.some((sy) => (pass === 'exact' ? h === sy : h.startsWith(sy) && sy.length > 3)));
    if (i >= 0) { map[k] = i; if (!['external_id', 'phone_line'].includes(k)) used.add(i); }
  }
  return map;
}

// Lee un Excel/CSV y regresa la primera hoja con datos como filas (arreglo de arreglos de texto)
async function readTableFile(file) {
  if (/\.(csv|txt)$/i.test(file.name)) return parseCSVFull(await file.text());
  const X = await loadXLSX();
  const wb = X.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
  for (const nm of wb.SheetNames) {
    const t = X.utils.sheet_to_json(wb.Sheets[nm], { header: 1, raw: true, defval: '', blankrows: false }).map((r) => r.map(cellStr));
    if (t.some((r) => r.some((x) => String(x).trim()))) return t;
  }
  return [];
}
const pickFile = (accept = '.xlsx,.xls,.xlsm,.ods,.csv,.txt') => new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => ok(i.files[0] || null); i.click(); });
// Botón "Subir Excel" junto a una lista de números de serie: toma la columna de S/N (o la primera) y la pega en el cuadro
function excelSerialsInto(textarea) {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'btn sm'; btn.innerHTML = `${icon('upload')} Subir Excel con S/N`;
  btn.onclick = async () => {
    const f = await pickFile(); if (!f) return;
    try {
      const t = (await readTableFile(f)).filter((r) => r.some((x) => String(x).trim()));
      if (!t.length) return toast('El archivo está vacío', 'bad');
      let col = t[0].findIndex((h) => /serie|s\/?n|serial/i.test(String(h)));
      let rows = t.slice(1);
      if (col < 0) { // sin encabezado: la columna con más valores tipo serie
        const score = (c) => t.filter((r) => /^[A-Z0-9-]{8,}$/i.test(String(r[c] || '').trim())).length;
        col = [...Array(Math.max(...t.map((r) => r.length))).keys()].sort((a, b) => score(b) - score(a))[0] || 0;
        rows = t;
      }
      const list = [...new Set(rows.map((r) => String(r[col] || '').trim()).filter((x) => /^[A-Z0-9-]{6,}$/i.test(x)))];
      if (!list.length) return toast('No encontré números de serie en el archivo', 'bad');
      textarea.value = (textarea.value.trim() ? textarea.value.trim() + '\n' : '') + list.join('\n');
      textarea.dispatchEvent(new Event('input'));
      toast(`${list.length} números de serie tomados de ${f.name}`, 'ok');
    } catch (e) { toast(e.message || 'No se pudo leer el archivo', 'bad'); }
  };
  textarea.closest('label').insertAdjacentElement('afterend', btn);
}

// Asignar (a repartidor) o pasar (a oficina) clientes desde un Excel
async function excelAssign({ mode = 'driver', office = null } = {}) {
  const dr = await GET('/api/users?role=repartidor&active=1&limit=500').catch(() => []);
  const drivers = (Array.isArray(dr) ? dr : dr.rows || []).filter((u) => (u.role === 'repartidor' || u.can_deliver) && u.active);
  const title = mode === 'office' ? `Pasar clientes por Excel a ${office.name}` : 'Asignar a repartidor por Excel';
  const m = modal(title, '<div class="stack" id="eaB"></div>', { wide: true, onClose: () => render() });
  const B = $('#eaB', m.el);
  B.innerHTML = `<label class="drop" id="eaDrop">${icon('upload')}<b>Arrastra el Excel o toca para elegirlo</b>
      <small class="muted">Una fila por cliente. Columna con <b>número de pedido, S/N, teléfono Telnor/móvil o nombre</b>${mode === 'driver' ? ' y, opcional, columna <b>Repartidor</b>' : ''}.</small>
      <input type="file" id="eaF" accept=".xlsx,.xls,.xlsm,.ods,.csv,.txt" hidden /></label>`;
  const drop = $('#eaDrop', B);
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };
  $('#eaF', B).onchange = (e) => e.target.files[0] && load(e.target.files[0]);
  let table = [], hr = 0;
  async function load(f) {
    try { table = (await readTableFile(f)).filter((r) => r.some((x) => String(x).trim())); } catch (e) { return toast(e.message || 'No se pudo leer el archivo', 'bad'); }
    if (!table.length) return toast('El archivo está vacío', 'bad');
    const H = table[hr].map((h) => String(h));
    const find = (re) => H.findIndex((h) => re.test(h));
    const refGuess = [/pedido|gu[ií]a|rastreo|tracking/i, /serie|s\/?n|serial/i, /telnor|l[ií]nea|servicio/i, /tel|cel|m[oó]vil/i, /cliente|nombre/i].map(find).find((i) => i >= 0) ?? 0;
    const drvGuess = find(/repartidor|chofer|driver|mensajero/i);
    const opts = (sel) => H.map((h, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${esc(h || 'Columna ' + (i + 1))}</option>`).join('');
    B.innerHTML = `<p style="margin:0"><b>${esc(f.name)}</b> · ${table.length - 1} filas</p>
      <div class="grid g2"><label class="f">Columna para identificar al cliente<select id="eaRef">${opts(refGuess)}</select></label>
      ${mode === 'driver' ? `<label class="f">Columna del repartidor<select id="eaDrv"><option value="-1">— No viene en el archivo —</option>${opts(drvGuess)}</select></label>` : ''}</div>
      ${mode === 'driver' ? `<div class="grid g2"><label class="f">Repartidor para filas sin repartidor<select id="eaDef"><option value="">— Ninguno —</option>${drivers.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
        <label class="f">Fecha de entrega<input type="date" id="eaDate" value="${today()}" /></label></div>` : ''}
      <label class="row"><input type="checkbox" id="eaHdr" checked /> La primera fila son encabezados</label>
      <div class="row"><button class="btn primary" id="eaChk">Revisar</button></div><div id="eaRes"></div>`;
    $('#eaHdr', B).onchange = () => { hr = $('#eaHdr', B).checked ? 0 : -1; };
    $('#eaChk', B).onclick = check;
  }
  async function check() {
    const rc = Number($('#eaRef', B).value), dc = mode === 'driver' ? Number($('#eaDrv', B).value) : -1;
    const first = $('#eaHdr', B).checked ? 1 : 0;
    const rows = table.slice(first).map((r, i) => ({ line: i + 1 + first, ref: r[rc], driver: dc >= 0 ? r[dc] : '' }));
    let res;
    try { res = await POST('/api/assign/resolve', { rows }); } catch (e) { return toast(e.message, 'bad'); }
    const defId = mode === 'driver' ? Number($('#eaDef', B).value) || null : null;
    const defName = defId ? drivers.find((d) => d.id === defId)?.name : '';
    const R = res.rows.map((r) => (mode === 'driver' && !r.driver_id && !r.driver_error && defId ? { ...r, driver_id: defId, driver_name: defName } : r));
    const ok = R.filter((r) => !r.error && (mode === 'office' || (r.driver_id && r.order_ids.length)));
    const why = (r) => r.error || r.driver_error || (mode === 'driver' && !r.driver_id ? 'Sin repartidor' : mode === 'driver' && !r.order_ids.length ? 'Sin pedidos abiertos' : '');
    $('#eaRes', B).innerHTML = `<div class="row" style="gap:8px;margin:6px 0"><span class="chip ok">${ok.length} listos</span>${R.length - ok.length ? `<span class="chip off">${R.length - ok.length} con problema</span>` : ''}</div>
      <div class="table-wrap" style="max-height:340px"><table><thead><tr><th>Fila</th><th>Referencia</th><th>Cliente</th>${mode === 'driver' ? '<th>Pedidos</th><th>Repartidor</th>' : ''}<th></th></tr></thead><tbody>
      ${R.map((r) => `<tr><td class="num">${r.line}</td><td class="mono">${esc(r.ref)}${r.match ? `<br><small class="muted">por ${esc(r.match)}</small>` : ''}</td><td>${esc(r.customer_name || '')}</td>${mode === 'driver' ? `<td><small>${esc(r.tracking || '')}</small></td><td>${esc(r.driver_name || '')}</td>` : ''}<td>${why(r) ? `<small style="color:var(--bad)">${esc(why(r))}</small>` : '✅'}</td></tr>`).join('')}</tbody></table></div>
      ${ok.length ? `<div class="row" style="margin-top:8px"><button class="btn primary" id="eaGo">${mode === 'driver' ? `Asignar ${ok.length} cliente(s)` : `Pasar ${ok.length} cliente(s) a ${esc(office.name)}`}</button></div>` : ''}`;
    $('#eaGo', B)?.addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        if (mode === 'office') {
          const r = await POST(`/api/offices/${office.id}/customers`, { ids: [...new Set(ok.map((x) => x.customer_id))] });
          toast(`${r.moved} clientes pasados a ${office.name}`, 'ok');
        } else {
          const by = new Map();
          for (const r of ok) { if (!by.has(r.driver_id)) by.set(r.driver_id, []); by.get(r.driver_id).push(...r.order_ids); }
          const msgs = [];
          for (const [did, ids] of by) {
            try { const r = await POST('/api/routes/assign', { driver_id: did, order_ids: [...new Set(ids)], date: $('#eaDate', B).value }); msgs.push(`${drivers.find((d) => d.id === did)?.name || 'Repartidor'}: ${r.assigned ?? ids.length}`); }
            catch (er) { msgs.push(`${drivers.find((d) => d.id === did)?.name || 'Repartidor'}: ${er.message}`); }
          }
          modal('Asignación por Excel', `<ul>${msgs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`, { footer: '<button class="btn primary" data-close>Entendido</button>' });
        }
        m.close();
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    });
  }
}

function importCustomers(opts) {
  const office = opts && opts.office_id ? opts : null;
  let table = null;
  let sourceName = '';
  const m = modal(office ? `Importar clientes a ${office.office_name}` : 'Importar clientes', '<div class="stack" id="ciBody"></div>', { wide: true });
  const body = $('#ciBody', m.el);
  const filled = (r) => r && r.some((x) => String(x ?? '').trim() !== '');
  const step1 = () => {
    body.innerHTML = `<label class="drop" id="ciDrop">${icon('upload')}<b>Arrastra aquí el Excel de clientes o toca para elegirlo</b><small class="muted">Excel (.xlsx, .xls), CSV o la base que te envían · hasta 3,000 clientes</small>
      <input type="file" id="ciFile" accept=".xlsx,.xls,.xlsm,.ods,.csv,.txt" hidden /></label><div id="ciSheet"></div>
      <small class="muted">Los clientes se identifican por la columna que elijas como identificador (p. ej. el teléfono de la línea) para no duplicarlos si vuelves a cargar la base.</small>`;
    const drop = $('#ciDrop', body);
    drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) read(e.dataTransfer.files[0]); };
    $('#ciFile', body).onchange = (e) => e.target.files[0] && read(e.target.files[0]);
  };
  async function read(file) {
    sourceName = file.name;
    try {
      if (/\.(csv|txt)$/i.test(file.name)) { table = parseCSVFull(await file.text()); return step2(); }
      const X = await loadXLSX();
      const wb = X.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const pick = (nm) => { table = X.utils.sheet_to_json(wb.Sheets[nm], { header: 1, raw: true, defval: '', blankrows: true }).map((r) => r.map(cellStr)); sourceName = `${file.name} · ${nm}`; step2(); };
      if (wb.SheetNames.length === 1) return pick(wb.SheetNames[0]);
      $('#ciSheet', body).innerHTML = `<label class="f">¿Qué hoja tiene los clientes?<select id="ciSel">${wb.SheetNames.map((s) => `<option>${esc(s)}</option>`).join('')}</select></label><div><button class="btn primary" id="ciGo">Continuar</button></div>`;
      $('#ciGo', body).onclick = () => pick($('#ciSel', body).value);
    } catch (e) { toast(e.message || 'No se pudo leer el archivo', 'bad'); }
  }
  const step2 = async () => {
    if (!table || table.filter(filled).length < 2) return toast('No se encontraron datos', 'bad');
    let hr = table.findIndex(filled);
    for (let i = 0; i < Math.min(12, table.length); i++) if (filled(table[i]) && Object.keys(guessCustMap(table[i])).length >= 3) { hr = i; break; }
    const headers = table[hr];
    const map = guessCustMap(headers);
    const data = table.slice(hr + 1);
    const nh = headers.map(normH);
    const noteCols = nh.map((h, i) => (NOTE_HINTS.includes(h) ? i : -1)).filter((i) => i >= 0);
    const products = (await GET('/api/products?limit=500')).rows;
    const accounts = (await GET('/api/accounts').catch(() => ({ rows: [] }))).rows.filter((a) => a.active);
    const tomorrow = new Date(Date.now() + 864e5).toLocaleDateString('en-CA');
    const opt = (k) => `<option value="">— No usar —</option>${headers.map((h, i) => `<option value="${i}" ${map[k] === i ? 'selected' : ''}>${esc(h || 'Columna ' + (i + 1))}</option>`).join('')}`;
    body.innerHTML = `<div class="row between"><div><b>${esc(sourceName)}</b><br><small class="muted">${data.filter(filled).length} clientes · encabezados en la fila ${hr + 1}</small></div><button class="btn sm" id="ciBack">Cambiar archivo</button></div>
      <h3 style="margin:4px 0 0">¿Qué columna corresponde a cada dato?</h3>
      <div class="map-grid">${CUST_FIELDS.map(([k, l]) => `<label class="f">${l}<select data-cm="${k}">${opt(k)}</select></label>`).join('')}</div>
      <details class="card" style="padding:10px 12px"><summary><b>Columnas que se guardan en notas del cliente</b> <small class="muted">(${noteCols.length} elegidas)</small></summary>
        <div class="note-cols">${headers.map((h, i) => (h ? `<label class="check-pill"><input type="checkbox" data-note="${i}" ${noteCols.includes(i) ? 'checked' : ''} /> ${esc(h)}</label>` : '')).join('')}</div></details>
      <fieldset><legend>${icon('box')} Pedido de entrega para cada cliente</legend>
        <label class="row"><input type="checkbox" id="ciOrd" checked /> Crear un pedido por cliente</label>
        <div class="grid g3" id="ciOrdBox">
          <label class="f">Producto a entregar<select id="ciProd"><option value="">— Sin producto —</option>${products.map((p) => `<option value="${p.id}">${esc(p.name)}${p.serialized ? ' (con S/N)' : ''} · existencia ${p.stock}</option>`).join('')}</select></label>
          <label class="f">Cantidad por cliente<input id="ciQty" type="number" min="1" value="1" /></label>
          <label class="f">Fecha de entrega<input id="ciDate" type="date" value="${tomorrow}" /></label></div>
        <label class="f">Mayorista (empresa que nos envía estas entregas)<select id="ciAcc"><option value="">— Sin mayorista —</option>${accounts.map((a) => `<option value="${a.id}" ${accounts.length === 1 ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
        <label class="f">Nota para el repartidor<input id="ciNote" placeholder="Ej. Cambio de módem: recoger el equipo anterior" /></label>
        <label class="switch"><input type="checkbox" id="ciNotify" /><span></span><div><b>Avisar a los clientes ahora</b><br><small class="muted">Apagado: no se envía nada al crear; reciben sus avisos cuando el repartidor cargue y salga a entregar. Recomendado para cargas grandes o fuera de horario.</small></div></label></fieldset>
      <div class="row" style="justify-content:flex-end"><button class="btn primary" id="ciPrev">${icon('search')} Revisar antes de importar</button></div>`;
    $('#ciBack', body).onclick = step1;
    $('#ciOrd', body).onchange = (e) => ($('#ciOrdBox', body).hidden = !e.target.checked);
    $('#ciPrev', body).onclick = async (e) => {
      const mp = Object.fromEntries($$('[data-cm]', body).filter((s) => s.value !== '').map((s) => [s.dataset.cm, Number(s.value)]));
      if (mp.name == null) return toast('Elige la columna del nombre', 'bad');
      if (mp.street == null && mp.address == null) return toast('Elige la columna de calle o de domicilio', 'bad');
      const notesIdx = $$('[data-note]:checked', body).map((x) => Number(x.dataset.note));
      const rows = data.map((r, i) => {
        if (!filled(r)) return null;
        const o = { __line: hr + i + 2 };
        for (const [k, idx] of Object.entries(mp)) o[k] = r[idx] ?? '';
        const extra = notesIdx.map((idx) => (String(r[idx] ?? '').trim() ? `${headers[idx]}: ${String(r[idx]).trim()}` : '')).filter(Boolean);
        if (extra.length) o.notes = extra.join(' · ');
        return o;
      }).filter(Boolean);
      const orders = $('#ciOrd', body).checked ? { create: true, account_id: $('#ciAcc', body).value || null, product_id: $('#ciProd', body).value || null, qty: $('#ciQty', body).value, scheduled_date: $('#ciDate', body).value, notes: $('#ciNote', body).value, notify: $('#ciNotify', body).checked } : { create: false };
      const btn = e.currentTarget;
      btn.disabled = true;
      try { step3(rows, orders, await POST('/api/customers/import', { rows, orders, dry_run: true, office_id: office?.office_id })); }
      catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    };
  };
  const ACT = { nuevo: ['Nuevo', 'ok'], actualizado: ['Actualizar', 'warn'], existente: ['Ya existe', ''], error: ['Error', 'off'] };
  const step3 = (rows, orders, r, done = false) => {
    const s = r.summary;
    const shortStock = false;
    body.innerHTML = `${done ? `<div class="info-bar" style="background:var(--ok-soft);color:var(--ok)">${icon('check')} <b>Importación terminada.</b> ${s.sin_ubicacion ? `Se están ubicando en el mapa ${s.sin_ubicacion} domicilio(s) en segundo plano (≈1 por segundo).` : ''}</div>` : `<div class="info-bar">${icon('info')} Vista previa: todavía no se ha guardado nada.</div>`}
      <div class="imp-sum"><div class="kpi card"><div class="label">Filas</div><div class="value">${s.total}</div></div><div class="kpi card"><div class="label">Nuevos</div><div class="value" style="color:var(--ok)">${s.nuevos}</div></div>
        <div class="kpi card"><div class="label">Actualizar</div><div class="value" style="color:var(--warn)">${s.actualizados}</div></div><div class="kpi card"><div class="label">Pedidos</div><div class="value">${s.pedidos}</div></div>
        <div class="kpi card"><div class="label">Errores</div><div class="value" style="color:${s.errores ? 'var(--bad)' : 'inherit'}">${s.errores}</div></div></div>
      ${orders.create && orders.product_id ? `<small class="muted">Existencia del producto después de importar: <b>${s.stock_disponible}</b> (se usan ${s.stock_necesario - (s.sin_inventario || 0)}).</small>${s.sin_inventario ? `<div class="info-bar" style="margin-top:6px">📦 ${s.sin_inventario} pedido(s) se crean <b>sin inventario</b> (por surtir): el repartidor elige el equipo al entregar.</div>` : ''}` : ''}
      ${orders.create && !orders.notify ? '<small class="muted">🔕 No se avisará a los clientes al crear los pedidos.</small>' : ''}
      ${s.total > 300 ? `<small class="muted">Detalle: ${s.errores ? 'primero los errores, luego ' : ''}las primeras ${Math.min(300, r.results.length)} filas de ${s.total}.</small>` : ''}
      <div class="table-wrap" style="max-height:320px"><table><thead><tr><th>Fila</th><th>Cliente</th><th>Domicilio</th><th>Resultado</th><th>Pedido</th></tr></thead><tbody>
        ${r.results.slice(0, 300).map((x) => `<tr><td class="num">${x.line}</td><td><b>${esc(x.name || '')}</b><br><small class="muted">${esc(x.phone || '')}</small></td><td><small>${esc(x.address || '')}</small></td>
          <td><span class="chip ${ACT[x.action][1]}">${ACT[x.action][0]}</span>${x.error ? `<br><small style="color:var(--bad)">${esc(x.error)}</small>` : ''}</td><td><small class="mono">${esc(x.order || '')}</small></td></tr>`).join('')}
      </tbody></table></div>
      <div class="row" style="justify-content:flex-end">${done ? '<button class="btn primary" data-close>Listo</button>' : `<button class="btn" id="ciBack2">Volver</button><button class="btn primary" id="ciDo" ${s.nuevos + s.actualizados + s.pedidos ? '' : 'disabled'}>${icon('upload')} Importar</button>`}</div>`;
    $('#ciBack2', body)?.addEventListener('click', step2);
    $('#ciDo', body)?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true; btn.textContent = 'Importando…';
      try { const res = await POST('/api/customers/import', { rows, orders, dry_run: false, office_id: office?.office_id }); toast(`${res.summary.nuevos} clientes nuevos, ${res.summary.pedidos} pedidos`, 'ok'); step3(rows, orders, res, true); m.el.dataset.done = '1'; }
      catch (er) { toast(er.message, 'bad'); btn.disabled = false; btn.textContent = 'Importar'; }
    });
    if (shortStock) toast('La existencia del producto no alcanza', 'bad');
  };
  m.el.addEventListener('click', (e) => { if (m.el.dataset.done && (e.target === m.el || e.target.closest('[data-close]'))) setTimeout(render, 50); });
  step1();
}
const GEO_Q = { exacta: ['Ubicación exacta', 'ok'], calle: ['Aprox. por calle', 'warn'], colonia: ['Aprox. por colonia', 'warn'], cp: ['Aprox. por código postal', 'warn'], repartidor: ['Confirmada por el repartidor', 'ok'], ciudad: ['Aprox. centro de la ciudad (corrígela)', 'warn'], gps_entrega: ['GPS de la entrega', 'ok'], no_encontrada: ['No encontrada', 'off'], archivo: ['Del archivo', 'ok'], manual: ['Manual', 'ok'], pendiente: ['Buscando…', ''] };

// ================= Importación masiva de inventario =================
const IMP_FIELDS = [
  ['serial', 'Número de serie (S/N)', ['numero de serie', 'num serie', 'no serie', 'no de serie', 'n serie', 'serie', 's n', 'sn', 'serial', 'serial number', 'serie equipo', 'ns']],
  ['sku', 'SKU / clave', ['sku', 'clave', 'codigo interno', 'cve', 'clave producto', 'id producto', 'codigo producto', 'numero de parte', 'no parte', 'codigo', 'material']],
  ['barcode', 'Código de barras', ['codigo de barras', 'cod barras', 'codigobarras', 'barcode', 'ean', 'upc', 'ean13', 'gtin']],
  ['name', 'Nombre', ['nombre', 'producto', 'nombre producto', 'articulo', 'name', 'descripcion corta', 'modelo', 'texto breve', 'equipo']],
  ['description', 'Descripción', ['descripcion', 'detalle', 'description', 'descripcion larga']],
  ['unit', 'Unidad', ['unidad', 'um', 'u m', 'unidad de medida', 'unit']],
  ['stock', 'Existencia', ['existencia', 'existencias', 'stock', 'cantidad', 'inventario', 'qty', 'piezas', 'disponible', 'stock actual']],
  ['min_stock', 'Mínimo', ['minimo', 'stock minimo', 'min', 'punto de reorden', 'reorden', 'existencia minima']],
  ['location', 'Ubicación', ['ubicacion', 'almacen', 'rack', 'pasillo', 'location', 'anaquel']],
  ['weight_kg', 'Peso (kg)', ['peso', 'peso kg', 'kg', 'weight', 'peso unitario']],
];
// prefijos de fabricante de ONT/módems (Huawei, ZTE, Nokia/Alcatel, FiberHome, TP-Link, Sercomm…)
const ONT_SN = /^(S\/?N[:\s]*)?(HWTC|ZTEG|ZTE|ALCL|NOKG|FHTT|TPLG|SCOM|GPON|ZNTS|MSTC|CIOT|DSNW|ITBS|UBNT|VSOL|HALN)[A-Z0-9-]{4,}$/i;
const SN_LIKE =/^(S\/?N[:\s]*)?[A-Z0-9]{2,}[A-Z0-9._/-]{4,62}$/i;
const normH = (h) => String(h ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function guessMap(headers) {
  const n = headers.map(normH);
  const map = {};
  const used = new Set();
  // primero coincidencias exactas, luego parciales (y "código de barras" antes que "código")
  for (const pass of ['exact', 'partial']) {
    for (const [k, , syn] of [...IMP_FIELDS].sort((a, b) => ({ serial: 0, barcode: 1 }[a[0]] ?? 2) - ({ serial: 0, barcode: 1 }[b[0]] ?? 2))) {
      if (map[k] != null) continue;
      const i = n.findIndex((h, idx) => !used.has(idx) && h && syn.some((sy) => (pass === 'exact' ? h === sy : sy.length > 2 && (' ' + h + ' ').includes(' ' + sy + ' '))));
      if (i >= 0) { map[k] = i; used.add(i); }
    }
  }
  return map;
}
// CSV con comillas, comas o tabuladores (lo que exporta Excel y Google Sheets)
function parseCSVFull(text) {
  text = String(text).replace(/^﻿/, '');
  const first = text.split(/\r?\n/, 1)[0] || '';
  const sep = first.includes('\t') ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
let xlsxLib = null;
function loadXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (xlsxLib) return xlsxLib;
  xlsxLib = new Promise((ok, fail) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    sc.onload = () => ok(window.XLSX);
    sc.onerror = () => { xlsxLib = null; fail(new Error('No se pudo cargar el lector de Excel. Revisa tu conexión o guarda el archivo como CSV.')); };
    document.head.appendChild(sc);
  });
  return xlsxLib;
}
const cellStr = (v) => (v == null ? '' : typeof v === 'number' && Number.isInteger(v) ? String(v) : v instanceof Date ? v.toISOString().slice(0, 10) : String(v));
function downloadTemplate() {
  const rows = [['SKU', 'Código de barras', 'Nombre', 'Descripción', 'Unidad', 'Existencia', 'Mínimo', 'Ubicación', 'Peso (kg)'],
    ['MOD-ONT-01', '7501234567890', 'Módem ONT fibra', 'Equipo para instalación', 'pza', '25', '5', 'A1-01', '0.6'],
    ['CAB-UTP-5', '7501234567891', 'Cable UTP 5 m', '', 'pza', '120', '30', 'B2-03', '0.2']];
  const csv = '﻿' + rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'plantilla_inventario.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function importInventory() {
  let table = null; // array de filas (arrays)
  let workbook = null;
  let sourceName = '';
  const m = modal('Importar inventario', `<div class="stack" id="impBody"></div>`, { wide: true });
  const body = $('#impBody', m.el);

  const step1 = () => {
    body.innerHTML = `
      <div class="pill-tabs" id="impSrc"><button class="on" data-s="file">${icon('upload')} Excel o CSV</button><button data-s="gs">${icon('sheet')} Google Sheets</button><button data-s="paste">${icon('copy')} Pegar</button></div>
      <div data-p="file" class="stack">
        <label class="drop" id="drop">${icon('upload')}<b>Arrastra aquí tu archivo o toca para elegirlo</b><small class="muted">Excel (.xlsx, .xls), OpenDocument (.ods) o CSV · hasta 5,000 productos</small>
          <input type="file" id="impFile" accept=".xlsx,.xls,.xlsm,.ods,.csv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" hidden /></label>
        <div id="sheetPick"></div></div>
      <div data-p="gs" class="stack" hidden>
        <label class="f">Enlace de la hoja de Google Sheets<input id="gsUrl" value="${esc(SETTINGS.inventory_sheet_url || '')}" placeholder="https://docs.google.com/spreadsheets/d/…/edit#gid=0" /></label>
        <small class="muted">Abre la pestaña con tu inventario y copia el enlace (incluye <code>#gid=</code> de esa pestaña). La hoja debe estar en <b>Compartir → Cualquier persona con el enlace → Lector</b>. El enlace se recuerda para que puedas volver a sincronizar.</small>
        <div><button class="btn primary" id="gsGo">${icon('sheet')} Leer hoja</button></div></div>
      <div data-p="paste" class="stack" hidden>
        <textarea id="impPaste" rows="8" placeholder="Copia las celdas en Excel o Sheets (con la fila de encabezados) y pégalas aquí"></textarea>
        <div><button class="btn primary" id="pasteGo">Continuar</button></div></div>
      <div class="row between"><small class="muted">Columnas reconocidas: SKU, código de barras, nombre, descripción, unidad, existencia, mínimo, ubicación, peso.</small><button class="btn sm" id="tpl">${icon('download')} Plantilla</button></div>`;
    $$('#impSrc button', body).forEach((b) => (b.onclick = () => {
      $$('#impSrc button', body).forEach((x) => x.classList.toggle('on', x === b));
      $$('[data-p]', body).forEach((p) => (p.hidden = p.dataset.p !== b.dataset.s));
    }));
    $('#tpl', body).onclick = downloadTemplate;
    const fileIn = $('#impFile', body);
    const drop = $('#drop', body);
    drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); };
    fileIn.onchange = () => fileIn.files[0] && readFile(fileIn.files[0]);
    $('#gsGo', body).onclick = async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true; btn.textContent = 'Leyendo…';
      try {
        const r = await POST('/api/products/import/gsheet', { url: $('#gsUrl', body).value });
        SETTINGS.inventory_sheet_url = $('#gsUrl', body).value;
        table = parseCSVFull(r.csv);
        sourceName = 'Google Sheets';
        step2();
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; btn.innerHTML = `${icon('sheet')} Leer hoja`; }
    };
    $('#pasteGo', body).onclick = () => {
      table = parseCSVFull($('#impPaste', body).value);
      sourceName = 'Pegado';
      if (table.filter((r) => r.some((x) => String(x).trim() !== '')).length < 2) return toast('Pega al menos la fila de encabezados y una fila de datos', 'bad');
      step2();
    };
  };

  async function readFile(file) {
    if (file.size > 15 * 1024 * 1024) return toast('El archivo es muy grande (máx. 15 MB)', 'bad');
    sourceName = file.name;
    try {
      if (/\.(csv|txt)$/i.test(file.name)) { table = parseCSVFull(await file.text()); return step2(); }
      const X = await loadXLSX();
      workbook = X.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const names = workbook.SheetNames;
      const pick = (name) => {
        table = X.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: true, defval: '', blankrows: true }).map((r) => r.map(cellStr));
        sourceName = `${file.name} · ${name}`;
        step2();
      };
      if (names.length === 1) return pick(names[0]);
      $('#sheetPick', body).innerHTML = `<label class="f">Este archivo tiene ${names.length} hojas. ¿Cuál tiene el inventario?<select id="shSel">${names.map((n) => `<option>${esc(n)}</option>`).join('')}</select></label><div><button class="btn primary" id="shGo">Continuar</button></div>`;
      const guess = names.find((n) => /invent|product|existenc|stock|articul/i.test(n));
      if (guess) $('#shSel', body).value = guess;
      $('#shGo', body).onclick = () => pick($('#shSel', body).value);
    } catch (e) { toast(e.message || 'No se pudo leer el archivo', 'bad'); }
  }

  // Paso 2: encabezados y columnas
  const step2 = () => {
    const filled = (r) => r && r.some((x) => String(x).trim() !== '');
    if (!table || table.filter(filled).length < 2) return toast('No se encontraron datos (se necesita encabezado + al menos una fila)', 'bad');
    // fila de encabezados: la primera con al menos 2 columnas reconocidas, dentro de las primeras 10
    let hr = 0;
    hr = table.findIndex(filled);
    for (let i = 0; i < Math.min(12, table.length); i++) if (filled(table[i]) && Object.keys(guessMap(table[i])).length >= 2) { hr = i; break; }
    let headers = table[hr];
    const map = guessMap(headers);
    let data = table.slice(hr + 1);
    // lista de S/N sin encabezado (p. ej. HWTCDE411BBA en la primera fila): todo son datos
    const only = headers.filter((x) => String(x).trim());
    if (!Object.keys(map).length && only.length === 1 && SN_LIKE.test(String(only[0]).trim())) {
      map.serial = headers.findIndex((x) => String(x).trim());
      data = table.slice(hr);
      headers = headers.map((_, i) => 'Columna ' + (i + 1));
      hr = -1;
    }
    // columna de S/N reconocida por su contenido (HWTC…, ZTEG…): valores únicos con prefijo de fabricante de ONT
    if (map.serial == null) {
      const rowsF = data.filter(filled);
      for (let i = 0; i < headers.length && rowsF.length >= 2; i++) {
        const vals = rowsF.map((r) => String(r[i] ?? '').trim()).filter(Boolean);
        if (vals.length < Math.max(2, rowsF.length * 0.8)) continue;
        const sn = vals.filter((x) => ONT_SN.test(x)).length;
        if (sn >= vals.length * 0.8 && new Set(vals).size >= vals.length * 0.9) {
          map.serial = i;
          for (const k of Object.keys(map)) if (k !== 'serial' && map[k] === i) delete map[k];
          break;
        }
      }
    }
    // producto al que pertenecen las series: el valor más común de "Categoría" / "Producto" / nombre
    const catIdx = headers.findIndex((h) => /\b(categoria|producto|tipo de equipo)\b/.test(normH(h)));
    const catCol = catIdx >= 0 ? catIdx : map.name;
    const catGuess = catCol == null ? '' : Object.entries(data.filter(filled).reduce((a, r) => { const v = normH(r[catCol]); if (v) a[v] = (a[v] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
    const colOpts = (k) => `<option value="">— No importar —</option>${headers.map((h, i) => `<option value="${i}" ${map[k] === i ? 'selected' : ''}>${esc(h || 'Columna ' + (i + 1))}</option>`).join('')}`;
    body.innerHTML = `
      <div class="row between"><div><b>${esc(sourceName)}</b><br><small class="muted">${data.filter(filled).length} filas de datos · ${hr < 0 ? 'lista sin encabezados' : `encabezados en la fila ${hr + 1}`}</small></div><button class="btn sm" id="back">Cambiar archivo</button></div>
      <h3 style="margin:4px 0 0">¿Qué columna corresponde a cada dato?</h3>
      <div class="map-grid">${IMP_FIELDS.map(([k, l]) => `<label class="f"><span>${l}${k === 'name' ? ' <small class="muted">(obligatorio en nuevos)</small>' : k === 'sku' ? ' <small class="muted">(o código de barras)</small>' : ''}</span><select data-map="${k}">${colOpts(k)}</select></label>`).join('')}</div>
      <fieldset id="snBox" hidden><legend>${icon('tag')} Números de serie</legend>
        <p class="muted" style="margin:0">Cada S/N se registra como un equipo en el almacén y suma 1 a la existencia del producto.</p>
        <label class="f">¿A qué producto pertenecen estas series?<select id="snProd"></select></label>
        <label class="f">Referencia<input id="snRef" value="Importación ${esc(sourceName.split(' · ')[0]).slice(0, 40)} ${today()}" maxlength="80" /></label>
        <div class="grid g2"><label class="f">Almacén<select id="snWh"></select></label>
        <label class="f"><span>${icon('truck')} Entregar de inmediato a repartidor <small class="muted">(opcional)</small></span><select id="snDrv"><option value="">— Dejar en almacén —</option></select></label></div></fieldset>
      <fieldset id="stBox"><legend>${icon('inv')} Existencias</legend>
        <label class="radio"><input type="radio" name="sm" value="reemplazar" checked /> <span><b>Reemplazar</b> por la cantidad del archivo <small class="muted">(conteo físico; se registra un ajuste por la diferencia)</small></span></label>
        <label class="radio"><input type="radio" name="sm" value="sumar" /> <span><b>Sumar</b> la cantidad del archivo <small class="muted">(llegada de mercancía; se registra una entrada)</small></span></label>
        <label class="radio"><input type="radio" name="sm" value="ignorar" /> <span><b>No tocar</b> existencias <small class="muted">(solo catálogo: nombres, ubicaciones, mínimos…)</small></span></label>
        <label class="row" style="margin-top:4px"><input type="checkbox" id="updEx" checked /> Actualizar los productos que ya existen (se buscan por SKU o código de barras)</label>
        <label class="f">Referencia del movimiento<input id="impRef" value="Importación ${esc(sourceName.split(' · ')[0]).slice(0, 40)} ${today()}" maxlength="80" /></label></fieldset>
      <div class="row" style="justify-content:flex-end"><button class="btn primary" id="prev">${icon('search')} Revisar antes de importar</button></div>`;
    $('#back', body).onclick = step1;
    // modo series: si hay columna de S/N, se reciben equipos en vez de crear productos
    const snSel = $('[data-map=serial]', body);
    const syncMode = async () => {
      const on = snSel.value !== '';
      $('#snBox', body).hidden = !on; $('#stBox', body).hidden = on;
      $('#prev', body).innerHTML = on ? `${icon('search')} Revisar series` : `${icon('search')} Revisar antes de importar`;
      if (on && $('#snDrv', body).options.length === 1) fillDriverSelect($('#snDrv', body));
      if (on && !$('#snWh', body).options.length) fillWarehouseSelect($('#snWh', body));
      if (on && !$('#snProd', body).options.length) {
        const ps = (await GET('/api/products?limit=500')).rows;
        const list = [...ps.filter((p) => p.serialized), ...ps.filter((p) => !p.serialized && !p.stock)];
        $('#snProd', body).innerHTML = list.map((p) => `<option value="${p.id}">${esc(p.name)} (${esc(p.sku)})${p.serialized ? '' : ' · se activará el control por S/N'}</option>`).join('');
        const hit = catGuess && list.find((p) => normH(p.name) === catGuess || normH(p.sku) === catGuess);
        if (hit) $('#snProd', body).value = hit.id;
      }
    };
    snSel.onchange = syncMode;
    syncMode();
    $('#prev', body).onclick = async (e) => {
      const mp = Object.fromEntries($$('[data-map]', body).filter((s) => s.value !== '').map((s) => [s.dataset.map, Number(s.value)]));
      if (mp.serial != null) {
        const serials = data.map((r) => String(r[mp.serial] ?? '').trim()).filter(Boolean);
        if (!serials.length) return toast('La columna de S/N está vacía', 'bad');
        const opts = { product_id: $('#snProd', body).value, reference: $('#snRef', body).value, enable_serial: true, driver_id: $('#snDrv', body).value || null, warehouse_id: $('#snWh', body).value || null };
        const btn = e.currentTarget;
        btn.disabled = true;
        try { stepSerials(serials, opts, await POST('/api/serials/receive', { serials, ...opts, dry_run: true })); }
        catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
        return;
      }
      if (mp.sku == null && mp.barcode == null) return toast('Elige la columna de SKU o la de código de barras (o la de número de serie si es una lista de equipos)', 'bad');
      const rows = data.map((r, i) => {
        const o = { __line: hr + i + 2 };
        for (const [k, idx] of Object.entries(mp)) o[k] = r[idx] ?? '';
        return o;
      }).filter((o) => Object.entries(o).some(([k, v]) => k !== '__line' && String(v).trim() !== ''));
      const opts = { stock_mode: $('input[name=sm]:checked', body).value, update_existing: $('#updEx', body).checked, reference: $('#impRef', body).value };
      const btn = e.currentTarget;
      btn.disabled = true;
      try { step3(rows, opts, await POST('/api/products/import', { rows, ...opts, dry_run: true })); }
      catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    };
  };

  // Paso 3 (series): vista previa y recepción de equipos
  const stepSerials = (serials, opts, r, done = false) => {
    const bad = r.results.filter((x) => !x.ok);
    const okN = r.results.length - bad.length;
    body.innerHTML = `
      ${done ? `<div class="info-bar" style="background:var(--ok-soft);color:var(--ok)">${icon('check')} <b>Listo: ${r.received} equipos recibidos${r.driver ? ` y entregados a ${esc(r.driver)}` : ''}.</b> Existencia actual de ${esc(r.product)}: <b>${r.stock}</b>.</div>` : `<div class="info-bar">${icon('info')} Vista previa: todavía no se ha guardado nada.</div>`}
      <div class="imp-sum"><div class="kpi card"><div class="label">Series en el archivo</div><div class="value">${r.results.length}</div></div>
        <div class="kpi card"><div class="label">${done ? 'Recibidas' : 'Se recibirán'}</div><div class="value" style="color:var(--ok)">${done ? r.received : okN}</div></div>
        <div class="kpi card"><div class="label">Con error</div><div class="value" style="color:${bad.length ? 'var(--bad)' : 'inherit'}">${bad.length}</div></div></div>
      <p class="muted" style="margin:0">Producto: <b>${esc(r.product)}</b>${r.will_enable ? ' · se activará el control por número de serie' : ''}${r.driver ? ` · ${icon('truck')} se entregarán a <b>${esc(r.driver)}</b>` : ' · quedan en el almacén'}</p>
      ${bad.length ? `<div class="table-wrap" style="max-height:260px"><table><thead><tr><th>S/N</th><th>Motivo</th></tr></thead><tbody>${bad.slice(0, 300).map((x) => `<tr><td class="mono">${esc(x.serial)}</td><td style="color:var(--bad)">${esc(x.error)}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <div class="row" style="justify-content:flex-end">${done ? `${r.driver ? '' : `<button class="btn" id="toDrvNow">${icon('truck')} Asignar a repartidor</button>`}<button class="btn primary" data-close>Listo</button>` : `<button class="btn" id="back3">Volver</button><button class="btn primary" id="doSn" ${okN ? '' : 'disabled'}>${icon('upload')} Recibir ${okN} equipo${okN === 1 ? '' : 's'}</button>`}</div>`;
    $('#back3', body)?.addEventListener('click', step2);
    $('#toDrvNow', body)?.addEventListener('click', async () => { m.close(); const [c, ps] = await Promise.all([GET('/api/custody'), GET('/api/products?limit=500')]); assignToDriver(c.drivers, ps.rows); });
    $('#doSn', body)?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true; btn.textContent = 'Registrando…';
      try {
        const res = await POST('/api/serials/receive', { serials, ...opts });
        toast(`${res.received} equipos recibidos`, 'ok');
        stepSerials(serials, opts, res, true);
        m.onDone = true;
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    });
  };

  // Paso 3: vista previa calculada por el servidor (sin guardar) y confirmación
  const ACT = { nuevo: ['Nuevo', 'ok'], actualizado: ['Actualizar', 'warn'], 'sin cambios': ['Sin cambios', ''], error: ['Error', 'off'] };
  const step3 = (rows, opts, r, done = false) => {
    const s = r.summary;
    let filter = s.errores ? 'error' : '';
    const draw = () => {
      const list = r.results.filter((x) => !filter || x.action === filter);
      $('#impRows', body).innerHTML = list.slice(0, 300).map((x) => `<tr><td class="num">${x.line}</td><td><b class="mono">${esc(x.sku || '')}</b></td><td>${esc(x.name || '')}</td>
        <td><span class="chip ${ACT[x.action][1]}">${ACT[x.action][0]}</span>${x.error ? `<br><small style="color:var(--bad)">${esc(x.error)}</small>` : x.note ? `<br><small class="muted">${esc(x.note)}</small>` : ''}</td>
        <td class="r num">${x.action === 'error' ? '—' : x.stock_before === x.stock_after ? x.stock_after ?? '—' : `${x.stock_before} → <b>${x.stock_after}</b>`}</td></tr>`).join('') +
        (list.length > 300 ? `<tr><td colspan="5" class="muted center">… y ${list.length - 300} filas más</td></tr>` : '') ||
        '<tr><td colspan="5" class="muted center">Sin filas en este filtro</td></tr>';
      $$('[data-f]', body).forEach((b) => b.classList.toggle('on', b.dataset.f === filter));
    };
    body.innerHTML = `
      ${done ? `<div class="info-bar" style="background:var(--ok-soft);color:var(--ok)">${icon('check')} <b>Importación terminada.</b> Los movimientos quedaron registrados con la referencia "${esc(opts.reference)}".</div>` : `<div class="info-bar">${icon('info')} Vista previa: todavía no se ha guardado nada.</div>`}
      <div class="imp-sum">
        <button class="kpi card" data-f=""><div class="label">Filas</div><div class="value">${s.total}</div></button>
        <button class="kpi card" data-f="nuevo"><div class="label">Nuevos</div><div class="value" style="color:var(--ok)">${s.nuevos}</div></button>
        <button class="kpi card" data-f="actualizado"><div class="label">${done ? 'Actualizados' : 'A actualizar'}</div><div class="value" style="color:var(--warn)">${s.actualizados}</div></button>
        <button class="kpi card" data-f="sin cambios"><div class="label">Sin cambios</div><div class="value">${s.sin_cambios}</div></button>
        <button class="kpi card" data-f="error"><div class="label">Con error</div><div class="value" style="color:${s.errores ? 'var(--bad)' : 'inherit'}">${s.errores}</div></button>
      </div>
      <div class="table-wrap" style="max-height:340px"><table><thead><tr><th>Fila</th><th>SKU</th><th>Producto</th><th>Resultado</th><th class="r">Existencia</th></tr></thead><tbody id="impRows"></tbody></table></div>
      ${s.errores && !done ? '<small class="muted">Las filas con error no se importan; el resto sí. Corrige el archivo y vuelve a cargarlo si las necesitas.</small>' : ''}
      <div class="row" style="justify-content:flex-end">${done ? `<button class="btn" id="toDrvNow2">${icon('truck')} Asignar a repartidor</button><button class="btn primary" data-close>Listo</button>` : `<button class="btn" id="back2">Volver</button><button class="btn primary" id="doImp" ${s.nuevos + s.actualizados ? '' : 'disabled'}>${icon('upload')} Importar ${s.nuevos + s.actualizados} producto${s.nuevos + s.actualizados === 1 ? '' : 's'}</button>`}</div>`;
    $$('[data-f]', body).forEach((b) => (b.onclick = () => { filter = b.dataset.f; draw(); }));
    draw();
    $('#back2', body)?.addEventListener('click', step2);
    $('#toDrvNow2', body)?.addEventListener('click', async () => { m.close(); const [c, ps] = await Promise.all([GET('/api/custody'), GET('/api/products?limit=500')]); assignToDriver(c.drivers, ps.rows); });
    $('#doImp', body)?.addEventListener('click', async (e) => {
      const btn = e.currentTarget; // después de confirmar (await), e.currentTarget ya es null
      if (opts.stock_mode === 'reemplazar' && !(await confirmDlg('Las existencias de los productos del archivo se reemplazarán por las cantidades del archivo. ¿Continuar?'))) return;
      btn.disabled = true;
      btn.textContent = 'Importando…';
      try {
        const res = await POST('/api/products/import', { rows, ...opts, dry_run: false });
        toast(`Inventario actualizado: ${res.summary.nuevos} nuevos, ${res.summary.actualizados} actualizados`, 'ok');
        step3(rows, opts, res, true);
        m.onDone = true;
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; btn.textContent = 'Importar'; }
    });
  };
  const close0 = m.close;
  m.el.addEventListener('click', (e) => { if (m.onDone && (e.target === m.el || e.target.closest('[data-close]'))) setTimeout(render, 50); });
  step1();
  return close0;
}

// Inventario en listado: una fila por equipo, con filtros y descarga a Excel
const LOC_TYPES = { almacen: ['Almacén', 'ok'], repartidor: ['Con repartidor', 'warn'], abierto: ['Abierto', 'warn'], entregado: ['Entregado', ''], baja: ['Baja', 'off'] };
async function viewInventoryList(v) {
  const { rows } = await GET('/api/inventory/list');
  const st = { q: '', prod: '', loc: '', place: '', status: '' };
  const prods = [...new Map(rows.map((r) => [r.product_id, r.product])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const places = [...new Set(rows.filter((r) => r.loc_type !== 'entregado').map((r) => r.location))].sort();
  v.innerHTML = topbar('Inventario', `<a class="btn" href="#/inventory">${icon('inv')} Vista resumen</a><button class="btn primary" id="ilXls">${icon('upload')} Descargar Excel</button>`, 'Listado de todo el inventario: un renglón por equipo con número de serie.') + `
  <div class="card">
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">
      <input id="ilQ" class="grow" placeholder="Número de serie, producto, pedido o cliente" style="min-width:220px" autocomplete="off" />
      <select id="ilP" style="max-width:220px"><option value="">Todos los productos</option>${prods.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select>
      <select id="ilL" style="max-width:180px"><option value="">Todas las ubicaciones</option>${Object.entries(LOC_TYPES).map(([k, [l]]) => `<option value="${k}" ${k === 'entregado' ? '' : ''}>${l}</option>`).join('')}</select>
      <select id="ilW" style="max-width:220px"><option value="">Cualquier lugar</option>${places.map((x) => `<option>${esc(x)}</option>`).join('')}</select>
      <label class="row"><input type="checkbox" id="ilDone" /> Incluir entregados</label>
    </div>
    <div class="row" id="ilSum" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"></div>
    <div class="table-wrap" style="max-height:70vh"><table><thead><tr><th>#</th><th>Número de serie</th><th>Producto</th><th>Ubicación</th><th>Estado</th><th>Pedido / cliente</th><th class="r">Cant.</th><th>Actualizado</th></tr></thead><tbody id="ilBody"></tbody></table></div>
    <small class="muted" id="ilMore"></small>
  </div>`;
  const filt = () => {
    const q = st.q.toLowerCase();
    return rows.filter((r) => (!st.prod || String(r.product_id) === st.prod) && (!st.loc || r.loc_type === st.loc) && (!st.place || r.location === st.place)
      && (st.done || st.loc === 'entregado' || r.loc_type !== 'entregado')
      && (!q || `${r.serial} ${r.product} ${r.sku || ''} ${r.order || ''} ${r.customer || ''} ${r.location}`.toLowerCase().includes(q)));
  };
  const draw = () => {
    const list = filt();
    const by = {}; list.forEach((r) => (by[r.loc_type] = (by[r.loc_type] || 0) + r.qty));
    $('#ilSum').innerHTML = `<span class="chip"><b>${fmtN(list.reduce((a, r) => a + r.qty, 0))}</b>&nbsp;unidades</span>` + Object.entries(by).map(([k, n]) => `<span class="chip ${LOC_TYPES[k]?.[1] || ''}">${LOC_TYPES[k]?.[0] || k}: <b>${fmtN(n)}</b></span>`).join('');
    const MAX = 1500;
    $('#ilBody').innerHTML = list.slice(0, MAX).map((r, i) => `<tr><td class="num muted">${i + 1}</td><td class="mono">${esc(r.serial || '—')}</td><td>${esc(r.product)}${r.sku ? `<br><small class="muted">${esc(r.sku)}</small>` : ''}</td>
      <td><span class="chip ${LOC_TYPES[r.loc_type]?.[1] || ''}">${LOC_TYPES[r.loc_type]?.[0] || ''}</span><br><small>${esc(r.location)}</small></td>
      <td>${r.serial ? snChip(r.status) : '<small class="muted">sin S/N</small>'}</td><td>${r.order ? `<b>${esc(r.order)}</b><br><small class="muted">${esc(r.customer || '')}</small>` : '<small class="muted">Libre</small>'}</td>
      <td class="r num">${r.qty}</td><td><small class="muted">${r.updated_at ? fmtDT(r.updated_at) : ''}</small></td></tr>`).join('') || '<tr><td colspan="8" class="muted">Nada coincide con los filtros.</td></tr>';
    $('#ilMore').textContent = list.length > MAX ? `Se muestran los primeros ${MAX} de ${list.length}; usa los filtros o descarga el Excel para verlos todos.` : `${list.length} renglones`;
  };
  let t;
  $('#ilQ').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value.trim(); draw(); }, 200); };
  $('#ilP').onchange = (e) => { st.prod = e.target.value; draw(); };
  $('#ilL').onchange = (e) => { st.loc = e.target.value; draw(); };
  $('#ilW').onchange = (e) => { st.place = e.target.value; draw(); };
  $('#ilDone').onchange = (e) => { st.done = e.target.checked; draw(); };
  $('#ilXls').onclick = async () => {
    try {
      const X = await loadXLSX();
      const list = filt();
      const aoa = [['Número de serie', 'Producto', 'SKU', 'Ubicación', 'Lugar', 'Estado', 'Pedido', 'Cliente', 'Cantidad', 'Actualizado'],
        ...list.map((r) => [r.serial, r.product, r.sku || '', LOC_TYPES[r.loc_type]?.[0] || r.loc_type, r.location, r.serial ? SN_STATUS[r.status]?.[0] || r.status : 'Sin S/N', r.order || '', r.customer || '', r.qty, r.updated_at ? fmtDT(r.updated_at) : ''])];
      const ws = X.utils.aoa_to_sheet(aoa);
      ws['!cols'] = [18, 30, 14, 16, 28, 18, 16, 30, 9, 16].map((w) => ({ wch: w }));
      const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Inventario');
      X.writeFile(wb, `inventario-${today()}.xlsx`);
      toast(`${list.length} renglones descargados`, 'ok');
    } catch (e) { toast(e.message || 'No se pudo generar el Excel', 'bad'); }
  };
  draw();
}

async function viewInventory(v) {
  const p = new URLSearchParams(location.hash.split('?')[1] || '');
  if (p.get('view') === 'list') return viewInventoryList(v);
  const q = p.get('q') || '';
  const low = p.get('low') === '1';
  const [r, movs, cust, bd, whs, bo] = await Promise.all([GET(`/api/products?limit=500&q=${encodeURIComponent(q)}&low=${low ? 1 : ''}`), GET('/api/inventory/movements?limit=25&custody=1'), GET('/api/custody'), GET('/api/inventory/breakdown'), GET('/api/warehouses'), GET('/api/stock/by-office').catch(() => ({ offices: [] }))]);
  const totalUnits = bd.products.reduce((a, x) => a + x.in_warehouses, 0);
  const outUnits = bd.products.reduce((a, x) => a + x.drivers + x.open, 0);
  const withDrv = cust.drivers.filter((d) => d.total);
  v.innerHTML = topbar('Inventario', `<a class="btn primary" href="#/inventory?view=list">${icon('inv')} Ver en listado</a><button class="btn" id="toDrv">${icon('truck')} Asignar a repartidor</button><button class="btn" id="custBal">${icon('chart')} Balance de repartidores</button><button class="btn" id="whXfer">${icon('building')} Traspaso entre almacenes</button><button class="btn" id="scanIn">${icon('scan')} Entrada por escaneo</button><button class="btn" id="scanOut">${icon('scan')} Salida / ajuste</button><a class="btn" href="#/serials">${icon('tag')} Números de serie</a><button class="btn" id="impInv">${icon('upload')} Importar Excel / Sheets</button><button class="btn primary" id="newP">${icon('plus')} Producto</button>`) + `
  <div class="grid g3"><div class="card kpi"><div class="label">Productos</div><div class="value">${r.total}</div></div>
    <button class="card kpi kpi-btn" id="kpiWh" title="Ver dónde está cada unidad"><div class="label">Unidades en almacén</div><div class="value">${fmtN(totalUnits)}</div><div class="sub">${fmtN(bd.products.reduce((a, x) => a + (x.assignable || 0), 0))} con S/N por asignar · ${fmtN(outUnits)} fuera · ver detalle ›</div></button>
    <div class="card kpi"><div class="label">Bajo mínimo</div><div class="value" style="color:var(--bad)">${r.rows.filter((x) => x.stock <= x.min_stock).length}</div></div></div>
  ${bo.offices.some((w) => w.rows.length) ? `<div class="card" id="boCard" style="margin-top:14px"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h2 style="margin:0">${icon('building')} Inventario por ciudad</h2>
      <small class="muted">El inventario es abierto en cada ciudad: cualquier equipo de la oficina sirve para cualquier pedido de sus ciudades y sale del inventario al entregarse. "Faltan" = pedidos abiertos − equipos disponibles.</small></div></div>
    ${bo.offices.filter((w) => w.rows.length).map((w) => `<h3 style="margin:12px 0 4px">${esc(w.name)} <small class="muted">${esc(w.cities || '')}</small></h3>
    <div class="table-wrap"><table><thead><tr><th>Producto</th><th class="r">Pedidos abiertos</th><th class="r">En ruta</th><th class="r">En almacén</th><th class="r">Con repartidores</th><th class="r">Abierto</th><th class="r">Faltan</th><th></th></tr></thead><tbody>
      ${w.rows.map((x) => `<tr><td><b>${esc(x.name)}</b><br><small class="muted">${esc(x.sku)}</small></td><td class="r num">${fmtN(x.necesita)}</td><td class="r num">${fmtN(x.en_ruta)}</td>
        ${x.serialized ? `<td class="r num">${fmtN(x.almacen)}</td><td class="r num">${fmtN(x.repartidores)}</td><td class="r num">${fmtN(x.abierto)}</td><td class="r num"><b style="color:${x.faltan ? 'var(--bad)' : 'var(--ok)'}">${x.faltan ? fmtN(x.faltan) : '✓'}</b></td>` : '<td class="r muted" colspan="4"><small>sin control por S/N</small></td>'}
        <td class="r"><button class="btn sm" data-boin="${x.product_id}" data-bos="${x.serialized ? 1 : 0}">${icon('plus')} Agregar inventario</button></td></tr>`).join('')}</tbody></table></div>`).join('')}</div>` : ''}
  <div class="card" style="margin-top:14px"><div class="row between"><h2>${icon('building')} Almacenes</h2><div class="row"><button class="btn sm" id="whStock">${icon('inv')} Existencias por almacén</button><button class="btn sm" id="whXfer2">${icon('truck')} Traspaso</button>${store.user.role === 'admin' ? `<button class="btn sm primary" id="whNew">${icon('plus')} Almacén</button>` : ''}</div></div>
    <div class="grid g3" style="margin-top:8px">${whs.map((w) => `<button class="card kpi-btn" data-wh="${w.id}" style="text-align:left;padding:12px;${w.active ? '' : 'opacity:.55'}"><b>${esc(w.name)}</b>${w.is_default ? ' <span class="chip ok">Principal</span>' : ''}${w.active ? '' : ' <span class="chip off">Inactivo</span>'}
      <br><small class="muted">${esc(w.address || (w.lat ? 'Ubicado en el mapa' : 'Sin ubicación'))}</small><div style="font-size:22px;font-weight:700;margin-top:4px">${fmtN(w.units)} <small class="muted" style="font-size:12px">equipos</small></div><small class="muted">${fmtN(w.assignable)} se pueden asignar</small></button>`).join('')}</div>
    <p class="muted" style="margin:8px 0 0"><small>"Se pueden asignar" ya descuenta lo apartado en pedidos y los equipos que los repartidores traen por cantidad, también los de otras oficinas. En total quedan <b>${fmtN(bd.products.reduce((a, x) => a + (x.assignable || 0), 0))}</b>.</small></p></div>
  <div class="card" style="margin-top:14px"><div class="row between"><h2>${icon('truck')} Con repartidores</h2><small class="muted">${fmtN(withDrv.reduce((a, d) => a + d.total, 0))} unidades fuera del almacén</small></div>
    ${withDrv.length ? `<div class="table-wrap"><table><thead><tr><th>Repartidor</th><th>Trae</th><th class="r">Unidades</th><th></th></tr></thead><tbody>
      ${withDrv.map((d) => `<tr class="click" data-cust="${d.id}"><td><b>${esc(d.name)}</b>${d.vehicle ? `<br><small class="muted">${esc(d.vehicle)}</small>` : ''}</td><td><small>${d.items.map((it) => `${esc(it.name)}: <b>${it.qty}</b>`).join(' · ')}</small></td><td class="r num"><b>${d.total}</b></td><td class="r"><button class="btn sm">Ver / devolver</button></td></tr>`).join('')}
    </tbody></table></div>` : '<p class="muted" style="margin:0">Ningún repartidor trae inventario. Usa <b>Asignar a repartidor</b> para entregarle equipos antes de salir.</p>'}</div>
  <div class="grid g-main" style="margin-top:14px">
    <div class="card"><form class="row" id="iq" style="margin-bottom:10px"><input name="q" value="${esc(q)}" placeholder="Número de serie (o nombre, SKU, código de barras)" class="grow" /><label class="row"><input type="checkbox" name="low" value="1" ${low ? 'checked' : ''} /> Solo stock bajo</label><button class="btn">Buscar</button></form>
      <div class="table-wrap"><table><thead><tr><th>Producto</th><th>SKU / Código</th><th>Ubicación</th><th class="r">Stock</th><th class="r">Mín.</th></tr></thead><tbody>
      ${r.rows.map((x) => `<tr class="click" data-p='${esc(JSON.stringify(x))}'><td><b>${esc(x.name)}</b>${x.serialized ? ` <span class="chip" title="Control por número de serie">${icon('tag')} S/N · ${x.serials_available}</span>` : ''}</td><td><small>${esc(x.sku)}<br>${esc(x.barcode || '')}</small></td><td>${esc(x.location || '—')}</td><td class="r num" style="font-weight:700;color:${x.stock <= x.min_stock ? 'var(--bad)' : 'inherit'}">${x.stock}</td><td class="r num">${x.min_stock}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="card"><h2>Últimos movimientos</h2><div class="table-wrap" style="max-height:600px"><table><tbody>${movs.map((mv) => `<tr><td><b>${esc(mv.product_name)}</b><br><small class="muted">${esc(mv.type)} · ${esc(mv.reference || '')} · ${fmtDT(mv.created_at)}</small></td><td class="r num" style="color:${mv.qty < 0 ? 'var(--bad)' : 'var(--ok)'};font-weight:700">${mv.qty > 0 ? '+' : ''}${mv.qty}</td></tr>`).join('')}</tbody></table></div></div>
  </div>`;
  $('#iq').onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); location.hash = `#/inventory?q=${encodeURIComponent(f.get('q'))}&low=${f.get('low') || ''}`; };
  // agregar inventario: equipos con S/N se reciben por número de serie (en el almacén de la oficina) o se traspasan; lo demás, entrada por escaneo
  $$('[data-boin]', v).forEach((b) => (b.onclick = () => {
    if (b.dataset.bos === '1') { toast('Recibe los S/N en el almacén de la oficina (Números de serie → Recibir) o pásalos con Traspaso entre almacenes', 'ok'); location.hash = '#/serials'; }
    else $('#scanIn').click();
  }));
  $('#newP').onclick = () => productForm(null);
  $('#impInv').onclick = importInventory;
  $('#kpiWh').onclick = $('#whStock').onclick = () => stockBreakdown(bd);
  $('#whNew')?.addEventListener('click', () => warehouseForm(null));
  $('#whXfer').onclick = $('#whXfer2').onclick = () => transferDialog(whs);
  $$('[data-wh]', v).forEach((b) => (b.onclick = () => warehouseDetail(Number(b.dataset.wh), whs)));
  $('#toDrv').onclick = () => assignToDriver(cust.drivers, r.rows);
  $('#custBal').onclick = () => custodyBalance();
  $$('[data-cust]', v).forEach((tr) => (tr.onclick = () => custodyDetail(cust.drivers.find((d) => String(d.id) === tr.dataset.cust))));
  $$('tr[data-p]', v).forEach((tr) => (tr.onclick = () => productForm(JSON.parse(tr.dataset.p))));
  const snProducts = r.rows.filter((x) => x.serialized);
  const scanMove = (type) => {
    let qtyEl;
    const m = openScanner({
      title: type === 'entrada' ? 'Entrada de mercancía' : 'Salida / ajuste de inventario', continuous: true,
      hint: 'Cada lectura registra el movimiento con la cantidad indicada. Códigos no registrados ofrecen dar de alta el producto.',
      onCode: async (code) => {
        const qty = Number(qtyEl.value) || 1;
        const t = type === 'entrada' ? 'entrada' : $('#mtype', m.el).value;
        try {
          const res = await POST('/api/inventory/movements', { barcode: code, type: t, qty: t === 'ajuste' ? qty : Math.abs(qty), reference: $('#mref', m.el).value || 'Escaneo' });
          return `stock: ${res.stock}`;
        } catch (e) {
          // un número de serie (HWTC…): en entradas se recibe como equipo del producto elegido
          const snProd = $('#msnP', m.el)?.value;
          if (e.status === 404 && type === 'entrada' && snProd && (ONT_SN.test(code) || SN_LIKE.test(code))) {
            const r = await POST('/api/serials/receive', { product_id: snProd, serials: [code], warehouse_id: $('#msnW', m.el)?.value || null, reference: $('#mref', m.el).value || 'Entrada por escaneo' });
            if (!r.received) throw new Error(r.errors[0]?.error || 'No se pudo registrar el equipo');
            return `equipo recibido (${r.product}) · existencia ${r.stock}`;
          }
          if (e.status === 404 && ONT_SN.test(code)) throw new Error(type === 'entrada' ? 'Es un número de serie: activa "Controlar por número de serie" en el producto del módem' : 'Es un número de serie: para sacarlo usa Números de serie (baja) o asígnalo a un repartidor');
          if (e.status === 404) { productForm({ barcode: code }); throw new Error('No registrado: da de alta el producto'); }
          throw e;
        }
      },
      onClose: () => render(),
    });
    m.el.querySelector('.body').insertAdjacentHTML('afterbegin', `<div class="grid g3" style="margin-bottom:12px">
      ${type === 'entrada' ? '' : '<label class="f">Tipo<select id="mtype"><option value="salida">Salida</option><option value="ajuste">Ajuste (+/-)</option><option value="devolucion">Devolución</option></select></label>'}
      <label class="f">Cantidad por lectura<input type="number" id="mqty" value="1" /></label>
      <label class="f">Referencia<input id="mref" placeholder="Factura, OC, motivo…" /></label></div>
      ${type === 'entrada' && snProducts.length ? `<div class="grid g2" style="margin-bottom:12px"><label class="f">Si lees un número de serie, entra como<select id="msnP">${snProducts.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
        <label class="f">Almacén<select id="msnW"></select></label></div>` : ''}`);
    qtyEl = $('#mqty', m.el);
    if ($('#msnW', m.el)) fillWarehouseSelect($('#msnW', m.el));
  };
  $('#scanIn').onclick = () => scanMove('entrada');
  $('#scanOut').onclick = () => scanMove('salida');
}

function productForm(p) {
  p = p || {};
  const m = modal(p.id ? 'Editar producto' : 'Nuevo producto', `
    <form id="pf" class="stack">
      <label class="f">Nombre *<input name="name" required value="${esc(p.name)}" /></label>
      <div class="grid g2"><label class="f">SKU *<input name="sku" required value="${esc(p.sku)}" /></label>
        <label class="f">Código de barras<div class="row"><input name="barcode" class="grow" value="${esc(p.barcode)}" /><button type="button" class="btn" id="pscan">${icon('scan')}</button></div></label></div>
      <div class="grid g3">${p.id ? '' : '<label class="f">Stock inicial<input type="number" name="stock" value="0" min="0" /></label>'}
        <label class="f">Stock mínimo<input type="number" name="min_stock" value="${p.min_stock ?? 5}" min="0" /></label>
        <label class="f">Ubicación<input name="location" value="${esc(p.location)}" placeholder="Pasillo-Rack" /></label></div>
      <div class="grid g2"><label class="f">Unidad<input name="unit" value="${esc(p.unit || 'pza')}" /></label><label class="f">Peso (kg)<input type="number" step="0.1" name="weight_kg" value="${p.weight_kg ?? 1}" /></label></div>
      <label class="switch"><input type="checkbox" name="serialized" ${p.serialized ? 'checked' : ''} /><span></span><div><b>Controlar por número de serie</b><br><small class="muted">Para equipos como módems: cada unidad se registra por su S/N al recibirla y se liga al pedido y al cliente que la recibe.</small></div></label>
      ${p.id ? `<p class="muted">Stock actual: <b>${p.stock}</b>${p.serialized ? ` · con S/N en almacén: <b>${p.serials_available ?? 0}</b>` : ''}. Para cambiarlo usa entradas/salidas (queda registro).</p>` : ''}
      ${p.barcode ? '<div class="label-print"><svg id="pbc"></svg></div>' : ''}
    </form>`, { footer: `${p.id ? `<button class="btn bad" id="delP" style="margin-right:auto">${icon('trash')} Eliminar</button>` : ''}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="saveP">Guardar</button>` });
  const f = $('#pf', m.el);
  $('#delP', m.el)?.addEventListener('click', async () => {
    if (!(await confirmDlg(`¿Eliminar el producto "${p.name}" (${p.sku})? Esta acción no se puede deshacer.`))) return;
    try { await api('DELETE', '/api/products/' + p.id); toast('Producto eliminado', 'ok'); m.close(); render(); }
    catch (e) { toast(e.message, 'bad'); }
  });
  if (p.barcode) try { JsBarcode($('#pbc', m.el), p.barcode, { format: /^\d{13}$/.test(p.barcode) ? 'EAN13' : 'CODE128', height: 50 }); } catch {}
  $('#pscan', m.el).onclick = () => openScanner({ title: 'Leer código del producto', onCode: async (c) => { f.barcode.value = c; } });
  $('#saveP', m.el).onclick = async () => {
    if (!f.reportValidity()) return;
    const b = Object.fromEntries(new FormData(f));
    b.serialized = f.serialized.checked;
    try { if (p.id) await PUT('/api/products/' + p.id, b); else await POST('/api/products', b); toast('Producto guardado', 'ok'); m.close(); if (location.hash.startsWith('#/inventory')) render(); }
    catch (e) { toast(e.message, 'bad'); }
  };
}

// ================= Análisis =================
async function viewAnalytics(v) {
  const p = new URLSearchParams(location.hash.split('?')[1] || '');
  const to = p.get('to') || today();
  const from = p.get('from') || new Date(Date.now() - 13 * 864e5).toLocaleDateString('en-CA');
  const a = await GET(`/api/analytics?from=${from}&to=${to}`);
  const t = a.totals;
  const closed = (t.delivered || 0) + (t.failed || 0);
  const maxDay = Math.max(1, ...a.daily.map((d) => d.total));
  const maxDrv = Math.max(1, ...a.byDriver.map((d) => d.assigned));
  const maxReason = Math.max(1, ...a.reasons.map((r) => r.n));
  const saving = a.routes.original_km ? ((a.routes.original_km - a.routes.km) / a.routes.original_km) * 100 : null;
  v.innerHTML = topbar('Análisis y eficiencia', `<form class="row" id="af"><input type="date" name="from" value="${from}" style="width:auto" /><input type="date" name="to" value="${to}" style="width:auto" /><button class="btn">Aplicar</button></form>`) + `
  <div class="grid g4">
    <div class="card kpi"><div class="label">Tasa de éxito</div><div class="value" style="color:var(--ok)">${closed ? fmtN((t.delivered / closed) * 100, 1) + '%' : '—'}</div><div class="sub">${fmtN(t.delivered)} entregados de ${fmtN(closed)} intentos</div></div>
    <div class="card kpi"><div class="label">A tiempo (ventana)</div><div class="value">${a.onTime.n ? fmtN((a.onTime.on_time / a.onTime.n) * 100, 1) + '%' : '—'}</div><div class="sub">de ${fmtN(a.onTime.n)} entregas</div></div>
    <div class="card kpi"><div class="label">Km recorridos (plan)</div><div class="value">${fmtN(a.routes.km, 0)}</div><div class="sub">${fmtN(a.routes.routes)} rutas · ${closed ? fmtN(a.routes.km / closed, 2) : '—'} km/parada</div></div>
    <div class="card kpi"><div class="label">Ahorro por optimización</div><div class="value" style="color:var(--ok)">${saving != null ? fmtN(saving, 1) + '%' : '—'}</div><div class="sub">${fmtN((a.routes.original_km || 0) - (a.routes.km || 0), 0)} km evitados</div></div>
  </div>
  <div class="card" style="margin-top:14px"><div class="row between"><h2>Entregas por día</h2><div class="legend"><span><i style="background:var(--ok)"></i>Entregado</span><span><i style="background:var(--bad)"></i>Fallido</span><span><i style="background:var(--border)"></i>Abierto</span></div></div>
    <div class="cols">${a.daily.map((d) => `<div class="c" title="${d.day}: ${d.delivered} entregados, ${d.failed} fallidos, ${d.total} total">
      <div class="stackbar" style="height:${(d.total / maxDay) * 100}%"><i style="flex:${d.delivered};background:var(--ok)"></i><i style="flex:${d.failed};background:var(--bad)"></i><i style="flex:${d.total - d.delivered - d.failed};background:var(--border)"></i></div>
      <small class="muted num">${d.day.slice(5)}</small></div>`).join('') || '<p class="muted">Sin datos</p>'}</div></div>
  <div class="card" style="margin-top:14px"><h2>Desempeño por repartidor</h2><div class="table-wrap"><table><thead><tr><th>Repartidor</th><th>Volumen</th><th class="r">Entregados</th><th class="r">Fallidos</th><th class="r">Éxito</th><th class="r">Entregas/h</th><th class="r">Km</th><th class="r">Km/entrega</th><th class="r">Desv. GPS</th></tr></thead><tbody>
    ${a.byDriver.map((d) => `<tr><td><b>${esc(d.name)}</b></td><td style="min-width:140px"><div class="progress" style="height:12px"><i style="width:${(d.delivered / maxDrv) * 100}%;background:var(--ok)"></i><i style="width:${(d.failed / maxDrv) * 100}%;background:var(--bad)"></i></div></td>
      <td class="r num">${d.delivered ?? 0}</td><td class="r num">${d.failed ?? 0}</td><td class="r num" style="font-weight:700;color:${d.success_rate != null && d.success_rate < 85 ? 'var(--bad)' : 'var(--ok)'}">${d.success_rate != null ? d.success_rate + '%' : '—'}</td>
      <td class="r num">${fmtN(d.per_hour, 2)}</td><td class="r num">${fmtN(d.km, 1)}</td><td class="r num">${fmtN(d.km_per_delivery, 2)}</td><td class="r num">${d.avg_gps_dev_m != null ? fmtN(d.avg_gps_dev_m) + ' m' : '—'}</td></tr>`).join('')}
  </tbody></table></div><small class="muted">Desv. GPS: distancia promedio entre el punto donde se registró la evidencia y la ubicación del cliente (control de entregas reales).</small></div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h2>Motivos de entrega fallida</h2><div class="bars">${a.reasons.map((r) => `<div class="bar-row"><span>${esc(r.reason)}</span><div class="track"><i style="width:${(r.n / maxReason) * 100}%;background:var(--bad)"></i></div><span class="num r">${r.n}</span></div>`).join('') || '<p class="muted">Sin fallos 🎉</p>'}</div></div>
    <div class="card"><h2>Zonas (código postal)</h2><div class="table-wrap"><table><thead><tr><th>C.P.</th><th class="r">Pedidos</th><th class="r">Éxito</th></tr></thead><tbody>${a.zones.map((z) => { const c = z.delivered + z.failed; return `<tr><td>${esc(z.zone)}</td><td class="r num">${z.total}</td><td class="r num">${c ? fmtN((z.delivered / c) * 100, 1) + '%' : '—'}</td></tr>`; }).join('')}</tbody></table></div></div>
  </div>`;
  $('#af').onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); location.hash = `#/analytics?from=${f.get('from')}&to=${f.get('to')}`; };
}

// ================= ADMINISTRACIÓN: Usuarios =================
const PERMS = [
  ['Tablero, pedidos y rutas', 1, 1, 0],
  ['Inventario y clientes', 1, 1, 0],
  ['Análisis y reportes', 1, 1, 0],
  ['Usuarios, actividad y configuración', 1, 0, 0],
  ['Su ruta, carga y entregas (móvil)', 0, 0, 1],
  ['Registrar clientes en campo', 1, 1, 1],
];
const uState = { q: '', role: '', status: '1', page: 0 };
const PAGE = 20;

// Organización: ciudad (de su oficina) y célula operativa (coordinador y su equipo) de cada persona, para filtrar y agrupar
const orgState = { city: '', cell: '', group: false };
let ORG = null;
async function orgMap() {
  if (!ORG || Date.now() - ORG.t > 60000) ORG = { t: Date.now(), m: new Map((await GET('/api/org').catch(() => [])).map((o) => [o.id, o])) };
  return ORG.m;
}
const orgOf = (m, id) => m.get(Number(id)) || { city: 'Sin ciudad', cell_id: 0, cell_name: '' };
const orgPass = (m, id) => { const o = orgOf(m, id); return (!orgState.city || o.city === orgState.city) && (orgState.cell === '' || String(o.cell_id || 0) === orgState.cell); };
function orgBar(m, ids) {
  const os = ids.map((id) => orgOf(m, id));
  const cities = [...new Set(os.map((o) => o.city))].sort((a, b) => a.localeCompare(b));
  const cells = [...new Map(os.filter((o) => o.cell_id).map((o) => [o.cell_id, o.cell_name])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  return `<span class="row" style="gap:6px;flex-wrap:wrap"><select data-org="city" aria-label="Ciudad" style="width:auto"><option value="">📍 Todas las ciudades</option>${cities.map((c) => `<option ${c === orgState.city ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
    <select data-org="cell" aria-label="Célula operativa" style="width:auto"><option value="">👥 Todas las células</option>${cells.map(([id, n]) => `<option value="${id}" ${String(id) === orgState.cell ? 'selected' : ''}>Célula de ${esc(n)}</option>`).join('')}<option value="0" ${orgState.cell === '0' ? 'selected' : ''}>Sin célula</option></select>
    <label class="row" style="gap:4px;white-space:nowrap"><input type="checkbox" data-org="group" ${orgState.group ? 'checked' : ''} /> Agrupar por célula</label></span>`;
}
function orgWire(root, onChange) { $$('[data-org]', root).forEach((el) => (el.onchange = () => { const k = el.dataset.org; orgState[k] = k === 'group' ? el.checked : el.value; onChange(); })); }
// agrupa las filas de una tabla por célula (con encabezado por célula); respeta el orden dentro de cada grupo
function orgApply(tbody, m, idOf) {
  if (!tbody) return;
  $$('tr.org-h', tbody).forEach((r) => r.remove());
  const rows = [...tbody.rows].filter((tr) => idOf(tr));
  if (!orgState.group || !rows.length) return;
  const cols = Math.max(...rows.map((tr) => [...tr.cells].reduce((a, c) => a + (c.colSpan || 1), 0)));
  const g = new Map();
  for (const tr of rows) { const o = orgOf(m, idOf(tr)); const k = o.cell_id || 0; if (!g.has(k)) g.set(k, { name: k ? `Célula de ${o.cell_name}` : 'Sin célula', cities: new Set(), rows: [] }); const x = g.get(k); x.cities.add(o.city); x.rows.push(tr); }
  const groups = [...g.values()].sort((a, b) => (a.name === 'Sin célula') - (b.name === 'Sin célula') || a.name.localeCompare(b.name));
  for (const x of groups) {
    const h = document.createElement('tr');
    h.className = 'org-h grp-row';
    h.innerHTML = `<td colspan="${cols}" style="background:var(--surface-2,#f3f6fa)"><b>👥 ${esc(x.name)}</b> <small class="muted">· ${[...x.cities].map(esc).join(', ')} · ${x.rows.length} persona${x.rows.length === 1 ? '' : 's'}</small></td>`;
    tbody.appendChild(h);
    x.rows.forEach((tr) => tbody.appendChild(tr));
  }
}
// Células: crear, nombrar, elegir integrantes (de cualquier ciudad u oficina) y disolver
async function cellsManager() {
  const d = await GET('/api/cells');
  const cellLbl = (c) => c.name || 'Célula de ' + c.leader;
  const m = modal('Células', `<div class="stack">
    <div class="row between"><small class="muted">Una célula es un coordinador y las personas a su cargo. Pueden ser de cualquier ciudad u oficina; cada quien conserva la suya.</small>
      <button class="btn primary" id="cNew">${icon('plus')} Nueva célula</button></div>
    <div id="cList" class="stack">${d.cells.map((c) => `<div class="card" style="padding:10px 12px"><div class="row between" style="gap:8px;flex-wrap:wrap">
      <div><b>${esc(cellLbl(c))}</b><br><small class="muted">Coordina ${esc(c.leader)}${c.office ? ' · ' + esc(c.office) : ''} · ${c.members.length} integrante${c.members.length === 1 ? '' : 's'}${c.share ? ' · <b>comparten inventario</b>' : ''}</small></div>
      <div class="row" style="gap:6px"><button class="btn sm" data-ced="${c.leader_id}">${icon('edit')} Editar</button><button class="btn sm ghost" data-cdel="${c.leader_id}">Disolver</button></div></div>
      <small>${c.members.map((x) => `${esc(x.name)}${x.office ? ` <span class="muted">(${esc(x.office)})</span>` : ''}${x.active ? '' : ' <span class="chip off">inactivo</span>'}`).join(' · ') || '<span class="muted">Sin integrantes</span>'}</small></div>`).join('') || '<div class="card empty">Aún no hay células.</div>'}</div></div>`, { wide: true });
  const edit = (c) => {
    const cur = new Set((c?.members || []).map((x) => x.id));
    const used = new Set(d.cells.filter((x) => !c || x.leader_id !== c.leader_id).map((x) => x.leader_id));
    const leaders = d.leaders.filter((l) => (c ? l.id === c.leader_id : !used.has(l.id)));
    const e = modal(c ? 'Editar célula' : 'Nueva célula', `<form id="cf2" class="stack">
      <div class="grid g2"><label class="f">Nombre de la célula<input name="name" maxlength="60" value="${esc(c?.name || '')}" placeholder="Ej. Célula Ensenada Norte" /></label>
        <label class="f">Coordinador *<select name="leader" ${c ? 'disabled' : ''}>${leaders.length ? leaders.map((l) => `<option value="${l.id}">${esc(l.name)} · ${esc(ROLE[l.role] || l.role)}</option>`).join('') : '<option value="">No hay coordinadores libres</option>'}</select>
        <small class="muted">Despachador o administrador. Para que un repartidor coordine, cámbiale el rol primero.</small></label></div>
      <label class="switch"><input type="checkbox" name="share" ${c?.share ? 'checked' : ''} /><span></span><div><b>Comparten inventario</b><br><small class="muted">Al entregar se descuenta primero lo que trae esa persona y, si no le alcanza, lo de sus compañeros de célula (incluido el coordinador).</small></div></label>
      <b>Integrantes</b><input id="cq" placeholder="Buscar por nombre, oficina o rol" autocomplete="off" />
      <div class="stack" id="cPeople" style="max-height:340px;overflow:auto;gap:4px">${d.people.map((p) => `<label class="row" style="gap:8px" data-pn="${esc((p.name + ' ' + p.office + ' ' + (ROLE[p.role] || '')).toLowerCase())}" data-pid="${p.id}"><input type="checkbox" value="${p.id}" ${cur.has(p.id) ? 'checked' : ''} /> <span class="grow">${esc(p.name)} <small class="muted">${esc(ROLE[p.role] || p.role)}${p.office ? ' · ' + esc(p.office) : ''}${p.reports_to && !cur.has(p.id) ? ' · hoy en ' + esc(p.cell_of) : ''}</small></span></label>`).join('')}</div>
      <small class="muted" id="cCnt"></small></form>`, { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="cSave">Guardar célula</button>' });
    const f = $('#cf2', e.el);
    const hideSelf = () => { const lid = Number(c?.leader_id || f.leader.value); $$('[data-pid]', e.el).forEach((x) => (x.style.display = Number(x.dataset.pid) === lid ? 'none' : '')); };
    const cnt = () => ($('#cCnt', e.el).textContent = `${$$('#cPeople input:checked', e.el).length} seleccionado(s)`);
    hideSelf(); cnt();
    f.leader.onchange = hideSelf;
    $('#cPeople', e.el).onchange = cnt;
    $('#cq', e.el).oninput = (ev) => { const q = ev.target.value.trim().toLowerCase(); $$('[data-pn]', e.el).forEach((x) => { if (Number(x.dataset.pid) !== Number(c?.leader_id || f.leader.value)) x.style.display = !q || x.dataset.pn.includes(q) ? '' : 'none'; }); };
    $('#cSave', e.el).onclick = async () => {
      const lid = Number(c?.leader_id || f.leader.value);
      if (!lid) return toast('Elige el coordinador', 'bad');
      const members = $$('#cPeople input:checked', e.el).map((x) => Number(x.value)).filter((x) => x !== lid);
      const moving = d.people.filter((p) => members.includes(p.id) && p.reports_to && p.reports_to !== lid);
      if (moving.length && !(await confirmDlg(`${moving.length} persona(s) cambian de célula: ${moving.map((p) => p.name + ' (hoy en ' + p.cell_of + ')').join(', ')}. ¿Continuar?`))) return;
      try { const r = await api('PUT', '/api/cells/' + lid, { name: f.name.value.trim(), members, share: f.share.checked }); toast(`Célula guardada · ${r.members} integrante(s)`, 'ok'); e.close(); m.close(); cellsManager(); render(); }
      catch (er) { toast(er.message, 'bad'); }
    };
  };
  $('#cNew', m.el).onclick = () => edit(null);
  $$('[data-ced]', m.el).forEach((b) => (b.onclick = () => edit(d.cells.find((c) => String(c.leader_id) === b.dataset.ced))));
  $$('[data-cdel]', m.el).forEach((b) => (b.onclick = async () => {
    const c = d.cells.find((x) => String(x.leader_id) === b.dataset.cdel);
    if (!(await confirmDlg(`¿Disolver "${cellLbl(c)}"? Sus ${c.members.length} integrante(s) quedan sin célula (no se borra a nadie).`))) return;
    try { await api('DELETE', '/api/cells/' + c.leader_id); toast('Célula disuelta', 'ok'); m.close(); cellsManager(); render(); } catch (er) { toast(er.message, 'bad'); }
  }));
}
async function viewUsers(v) {
  const [allUsers, om] = await Promise.all([GET('/api/users'), orgMap()]);
  const users = allUsers.filter((u) => orgPass(om, u.id));
  const me = store.user;
  const isAdmin = me.role === 'admin';
  const cnt = (f) => users.filter(f).length;
  let lastList = users;
  const draw = () => {
    const q = uState.q.toLowerCase();
    const list = users.filter((u) =>
      (!uState.role || roleOf(u) === uState.role) &&
      (uState.status === '' || String(u.active) === uState.status) &&
      (!q || `${u.name} ${u.email} ${u.phone || ''} ${u.vehicle || ''}`.toLowerCase().includes(q)));
    lastList = list;
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    uState.page = Math.min(uState.page, pages - 1);
    const rows = list.slice(uState.page * PAGE, uState.page * PAGE + PAGE);
    const statusBadge = (u) => (!u.active && u.held ? `<span class="chip warn" title="Módems que no ha regresado">📡 debe ${u.held}</span> ` : '') + (u.active ? (u.must_change_password ? '<span class="chip warn">Invitado</span>' : '<span class="chip ok">Activo</span>') : '<span class="chip off">Inactivo</span>');
    $('#uList').innerHTML = !rows.length
      ? `<div class="empty">${icon('users')}<p><b>Sin resultados</b><br>Prueba con otro nombre o quita los filtros.</p></div>`
      : `<div class="table-wrap desk-only"><table><thead><tr><th>Usuario</th><th>Rol</th><th>Teléfono</th><th>Vehículo</th><th class="r">Entregas</th><th>Último acceso</th><th>Estado</th></tr></thead><tbody>
        ${rows.map((u) => `<tr class="click" data-id="${u.id}"><td><div class="ucell">${avatar(u)}<div><b>${esc(u.name)}</b>${u.id === me.id ? ' <small class="muted">(tú)</small>' : ''}<br><small class="muted">${esc(u.email)}</small></div></div></td>
          <td>${roleChip(roleOf(u), u)}<br><small class="muted">📍 ${esc(orgOf(om, u.id).city)}${orgOf(om, u.id).cell_id ? ' · ' + (orgOf(om, u.id).cell_id === u.id ? 'coordina su célula' : 'célula de ' + esc(orgOf(om, u.id).cell_name)) : ''}</small>${u.suspended_reason ? `<br><span class="chip off" title="${esc(u.suspended_reason)}">⛔ suspendido</span>` : ''}${u.team_size ? `<br><small class="muted">${icon('users')} coordina ${u.team_size}</small>` : ''}${u.reports_to_name ? `<br><small class="muted">Coordinado por ${esc(u.reports_to_name)}</small>` : ''}</td><td>${esc(u.phone || '—')}</td><td>${u.role === 'repartidor' ? `${esc(u.vehicle || '—')}<br><small class="muted">${u.capacity} paquetes</small>` : '—'}</td>
          <td class="r num">${u.role === 'repartidor' ? u.delivered : '—'}</td><td><small>${ago(u.last_login)}</small></td><td>${statusBadge(u)}</td></tr>`).join('')}
        </tbody></table></div>
        <div class="ucards mob-only">${rows.map((u) => `<button class="ucard" data-id="${u.id}">${avatar(u, 'lg')}<span class="grow"><b>${esc(u.name)}</b><small class="muted">${esc(u.email)}</small><span class="row" style="margin-top:4px">${roleChip(roleOf(u), u)} ${statusBadge(u)}</span></span>${icon('chev')}</button>`).join('')}</div>`;
    $('#uPager').innerHTML = list.length > PAGE
      ? `<small class="muted">${uState.page * PAGE + 1}–${Math.min(list.length, (uState.page + 1) * PAGE)} de ${list.length}</small><span class="row"><button class="btn sm" data-pg="-1" ${uState.page ? '' : 'disabled'}>Anterior</button><button class="btn sm" data-pg="1" ${uState.page < pages - 1 ? '' : 'disabled'}>Siguiente</button></span>`
      : `<small class="muted">${list.length} usuario${list.length === 1 ? '' : 's'}</small>`;
    $$('[data-pg]', v).forEach((b) => (b.onclick = () => { uState.page += Number(b.dataset.pg); draw(); }));
    $$('[data-id]', $('#uList')).forEach((el) => (el.onclick = () => (isAdmin ? userPanel(Number(el.dataset.id)) : null)));
    orgApply($('#uList tbody'), om, (tr) => tr.dataset.id);
    orgWire(v, () => { uState.page = 0; render(); });
  };
  v.innerHTML = topbar('Usuarios', `<button class="btn" id="xlsU" title="Descarga la lista con los filtros que tengas puestos">${icon('download')} Excel</button>` + (isAdmin ? `<button class="btn" id="cellsU">${icon('users')} Células</button><button class="btn" id="impU">${icon('upload')} Importar</button><button class="btn primary" id="newU">${icon('plus')} Nuevo usuario</button>` : ''),
    'Da de alta a tu equipo, asigna roles y controla el acceso.') + `
  <div class="grid g4">
    <button class="card kpi kpi-btn" data-f="role:"><div class="label">Total</div><div class="value">${users.length}</div><div class="sub">${cnt((u) => u.active)} activos</div></button>
    <button class="card kpi kpi-btn" data-f="role:repartidor"><div class="label">Repartidores</div><div class="value">${cnt((u) => u.role === 'repartidor' && u.active)}</div><div class="sub">activos</div></button>
    <button class="card kpi kpi-btn" data-f="role:despachador"><div class="label">Despacho y admin</div><div class="value">${cnt((u) => u.role !== 'repartidor' && u.active)}</div><div class="sub">${cnt((u) => u.role === 'admin' && u.active)} administradores</div></button>
    <button class="card kpi kpi-btn" data-f="status:0"><div class="label">Inactivos</div><div class="value">${cnt((u) => !u.active)}</div><div class="sub">${cnt((u) => u.active && u.must_change_password)} sin primer acceso</div></button>
  </div>
  <div class="card" style="margin-top:14px">
    <div class="toolbar">
      <label class="search">${icon('search')}<input id="uq" type="search" placeholder="Buscar por nombre, correo, teléfono…" value="${esc(uState.q)}" /></label>
      <div class="pill-tabs" id="uRole">${[['', 'Todos'], ['admin', 'Admin'], ['supervisor', 'Coordinadores'], ['despachador', 'Despacho'], ['repartidor', 'Repartidores']].map(([k, l]) => `<button data-r="${k}" class="${uState.role === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <select id="uSt" aria-label="Estado"><option value="1">Activos</option><option value="0">Inactivos</option><option value="">Todos los estados</option></select>
      ${orgBar(om, allUsers.map((u) => u.id))}
    </div>
    <div id="uList"></div>
    <div class="pager" id="uPager"></div>
  </div>
  <details class="card perms" style="margin-top:14px"><summary>${icon('shield')} ¿Qué puede hacer cada rol?</summary>
    <div class="table-wrap"><table class="perm-table"><thead><tr><th></th><th>${roleChip('admin')}</th><th>${roleChip('despachador')}</th><th>${roleChip('repartidor')}</th></tr></thead><tbody>
    ${PERMS.map(([l, ...p]) => `<tr><td>${l}</td>${p.map((x) => `<td class="c">${x ? `<span class="yes">${icon('check')}</span>` : '<span class="no">—</span>'}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div></details>`;
  $('#uSt').value = uState.status;
  // Excel: la lista que se ve (búsqueda, rol, estado, ciudad y célula)
  $('#xlsU').onclick = async () => {
    try {
      const X = await loadXLSX();
      const head = ['Nombre', 'Correo', 'Teléfono', 'Rol', 'Oficina', 'Ciudad', 'Célula (coordinador)', 'Vehículo', 'Capacidad', 'Estado', 'Entregas', 'Último acceso', 'Alta'];
      const rows = lastList.map((u) => { const o = orgOf(om, u.id); return [u.name, u.email, u.phone || '', ROLE[roleOf(u)] || u.role, o.office || '', o.city || '', o.cell_id ? (o.cell_id === u.id ? 'Coordina su célula' : o.cell_name) : '', u.vehicle || '', u.role === 'repartidor' ? Number(u.capacity) || '' : '', u.active ? (u.must_change_password ? 'Invitado (sin primer acceso)' : 'Activo') : 'Inactivo', u.role === 'repartidor' ? Number(u.delivered) || 0 : '', u.last_login ? fmtDT(u.last_login) : 'Nunca', u.created_at ? fmtDT(u.created_at).split(',')[0] : '']; });
      const ws = X.utils.aoa_to_sheet([head, ...rows]);
      ws['!cols'] = [28, 30, 14, 14, 18, 18, 26, 18, 10, 22, 10, 18, 12].map((w) => ({ wch: w }));
      ws['!autofilter'] = { ref: X.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rows.length, c: head.length - 1 } }) };
      const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Usuarios');
      X.writeFile(wb, `usuarios-${today()}.xlsx`);
      toast(`Excel con ${rows.length} usuario(s)`, 'ok');
    } catch (e) { toast(e.message, 'bad'); }
  };
  let t;
  $('#uq').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { uState.q = e.target.value; uState.page = 0; draw(); }, 150); };
  $$('#uRole button').forEach((b) => (b.onclick = () => { uState.role = b.dataset.r; uState.page = 0; $$('#uRole button').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
  $('#uSt').onchange = (e) => { uState.status = e.target.value; uState.page = 0; draw(); };
  $$('[data-f]', v).forEach((b) => (b.onclick = () => {
    const [k, val] = b.dataset.f.split(':');
    if (k === 'role') { uState.role = val; uState.status = '1'; } else { uState.role = ''; uState.status = val; }
    uState.page = 0; render();
  }));
  if (isAdmin) {
    $('#newU').onclick = () => userForm();
    $('#impU').onclick = importUsers;
    $('#cellsU').onclick = () => cellsManager();
  }
  draw();
}

function roleCards(sel) {
  return `<div class="role-cards">${Object.keys(ROLE).map((r) => `<label class="role-card"><input type="radio" name="role" value="${r}" ${r === sel ? 'checked' : ''} />
    <span>${icon(r === 'admin' ? 'shield' : r === 'despachador' ? 'dash' : r === 'supervisor' ? 'users' : 'truck')}<b>${ROLE[r]}</b><small>${ROLE_DESC[r]}</small></span></label>`).join('')}</div>`;
}
// ciudades de las oficinas (para el supervisor)
let OFFICE_CITIES = null;
async function officeCities() {
  if (!OFFICE_CITIES) OFFICE_CITIES = (await GET('/api/offices').catch(() => [])).filter((w) => w.active).map((w) => ({ id: w.id, is_default: w.is_default, office: w.name, cities: String(w.city || '').split(/[,;/]/).map((c) => c.trim()).filter(Boolean) }));
  return OFFICE_CITIES;
}
function supFields(u, offs) {
  const mine = new Set(String(u.cities || '').split(',').map((c) => c.trim().toLowerCase()).filter(Boolean));
  return `<fieldset class="sup-only"><legend>${icon('building')} Ciudades que supervisa</legend>
    ${offs.map((o) => `<div style="margin-bottom:6px"><small class="muted">${esc(o.office)}</small><div class="row" style="gap:12px;flex-wrap:wrap">${o.cities.map((c) => `<label class="row" style="gap:6px"><input type="checkbox" name="cities" value="${esc(c)}" ${mine.has(c.toLowerCase()) ? 'checked' : ''} /> ${esc(c)}</label>`).join('')}</div></div>`).join('')}
    <small class="muted">Solo verá y operará clientes, pedidos, rutas, evidencias y análisis de estas ciudades, y los repartidores de su oficina. Las ciudades deben ser de la misma oficina.</small></fieldset>`;
}
const formBody = (f) => { const b = Object.fromEntries(new FormData(f)); b.cities = $$('input[name=cities]:checked', f).map((x) => x.value); if (b.role === 'supervisor') b.team = $$('input[name=team]:checked', f).map((x) => Number(x.value)); if (b.role === 'supervisor' && !b.cities.length) throw new Error('Elige al menos una ciudad para el supervisor'); return b; };
function teamFields(u, people) {
  // cualquier persona activa de la base de usuarios (coordinadores primero)
  const sups = people.filter((p) => p.id !== u.id && p.active).sort((a, b) => (a.role === 'despachador' ? 0 : 1) - (b.role === 'despachador' ? 0 : 1) || a.name.localeCompare(b.name));
  const staff = people.filter((p) => p.id !== u.id && p.active && p.role !== 'admin' && !p.cities);
  return `<label class="f boss-only">Coordinado por<select name="reports_to"><option value="">— Nadie —</option>${sups.map((p) => `<option value="${p.id}" ${u.reports_to === p.id ? 'selected' : ''}>${esc(p.name)} · ${esc(ROLE[p.role] || p.role)}${p.cities ? ' · ' + esc(p.cities) : ''}</option>`).join('')}</select><small class="muted">Su coordinador lo ve en rutas, pedidos y análisis.</small></label>
    <fieldset class="sup-only"><legend>${icon('users')} Prestadores que coordina</legend>
      <input class="grow" id="teamQ" placeholder="Buscar persona…" autocomplete="off" style="margin-bottom:6px" />
      <div class="stack" id="teamL" style="max-height:220px;overflow:auto;gap:4px">${staff.map((p) => `<label class="row" style="gap:8px" data-tn="${esc((p.name + ' ' + (p.reports_to_name || '')).toLowerCase())}"><input type="checkbox" name="team" value="${p.id}" ${p.reports_to === u.id && u.id ? 'checked' : ''} /> <span class="grow">${esc(p.name)} <small class="muted">${ROLE[p.role]}${p.reports_to && p.reports_to !== u.id ? ' · hoy con ' + esc(p.reports_to_name || '') : ''}</small></span></label>`).join('') || '<small class="muted">No hay repartidores ni despachadores activos.</small>'}</div>
      <small class="muted">Si marcas prestadores, este coordinador solo ve y asigna servicios a ellos (y quedan en su oficina). Sin marcar ve a todos los de su oficina. Puede haber varios coordinadores en la misma ciudad.</small></fieldset>`;
}
function userFields(u, offs = [], people = []) {
  return `${roleCards(roleOf(u))}
    ${supFields(u, offs)}
    ${teamFields(u, people)}
    <div class="grid g2"><label class="f">Nombre completo<input name="name" required value="${esc(u.name)}" autocomplete="off" /></label>
    <label class="f">Correo (usuario para entrar)<input name="email" type="email" required value="${esc(u.email)}" autocomplete="off" /></label></div>
    <div class="grid g2"><label class="f">Teléfono<input name="phone" type="tel" value="${esc(u.phone)}" /></label>
      ${offs.length ? `<label class="f nosup-only">Oficina<select name="office_id">${offs.map((o) => `<option value="${o.id}" ${(u.office_id ? u.office_id === o.id : o.is_default) ? 'selected' : ''}>${esc(o.office)}${o.cities.length ? ' · ' + esc(o.cities.join(', ')) : ''}</option>`).join('')}</select><small class="muted">Ve el inventario, clientes y pedidos de esta oficina.</small></label>` : '<span></span>'}</div>
    <label class="row staff-only" style="gap:8px"><input type="checkbox" name="can_deliver" ${u.can_deliver ? 'checked' : ''} /> <span><b>También reparte</b><br><small class="muted">Supervisor o despachador que además entrega: aparece en las listas de repartidores y puede cambiar a modo repartidor en la app.</small></span></label>
    <fieldset class="driver-only"><legend>${icon('truck')} Datos del vehículo</legend><div class="grid g2">
      <label class="f">Vehículo / placas<input name="vehicle" value="${esc(u.vehicle)}" placeholder="Moto · ABC-123" /></label>
      <label class="f">Capacidad (paquetes)<input type="number" min="1" name="capacity" value="${u.capacity || 30}" /></label></div>
      <label class="f">Tipo de ruta<select name="route_mode">
        <option value="continua" ${u.route_mode !== 'dia' ? 'selected' : ''}>Continua: lo que no entregue sigue con él al día siguiente, hasta terminar</option>
        <option value="dia" ${u.route_mode === 'dia' ? 'selected' : ''}>Por día: a medianoche lo no entregado se libera para asignarlo a quien elijas</option></select>
        <small class="muted">En cualquier momento puedes pasar su ruta a otro repartidor, quitarle paradas, liberarlas o cancelarlas desde Rutas → la ruta → Cerrar ruta.</small></label></fieldset>
    <label class="f">Notas internas<textarea name="notes" placeholder="Zona, disponibilidad, contacto de emergencia…">${esc(u.notes)}</textarea></label>`;
}
function wireRole(f) {
  // los datos del vehículo solo aplican a repartidores: ocultos se desactivan para que no bloqueen el "Guardar"
  const upd = () => {
    const isDrv = f.role.value === 'repartidor';
    $$('.sup-only', f).forEach((x) => (x.hidden = f.role.value !== 'supervisor'));
    $$('.nosup-only', f).forEach((x) => (x.hidden = f.role.value === 'supervisor'));
    $$('.boss-only', f).forEach((x) => (x.hidden = !['repartidor', 'despachador'].includes(f.role.value)));
    if ($('#teamQ', f)) $('#teamQ', f).oninput = (e) => { const q = e.target.value.toLowerCase(); $$('#teamL [data-tn]', f).forEach((l) => (l.hidden = q && !l.dataset.tn.includes(q))); };
    const d = isDrv || !!f.can_deliver?.checked;
    f.classList.toggle('is-driver', d);
    $$('.driver-only', f).forEach((x) => { x.disabled = !d; x.hidden = !d; });
    $$('.staff-only', f).forEach((x) => (x.hidden = isDrv));
  };
  $$('input[name=role]', f).forEach((r) => (r.onchange = upd));
  if (f.can_deliver) f.can_deliver.onchange = upd;
  upd();
}
async function userForm() {
  const u = { role: 'repartidor', capacity: 30 };
  const [offs, people] = await Promise.all([officeCities(), GET('/api/users').catch(() => [])]);
  const m = modal('Nuevo usuario', `<form id="uf" class="stack">${userFields(u, offs, people)}
    <fieldset><legend>${icon('key')} Acceso</legend>
      <label class="radio"><input type="radio" name="pmode" value="temp" checked /> <span><b>Generar contraseña temporal</b><br><small class="muted">Recomendado. Se le pedirá cambiarla al entrar.</small></span></label>
      <label class="radio"><input type="radio" name="pmode" value="set" /> <span><b>Definir contraseña ahora</b></span></label>
      <div id="pset" hidden>${pwdField('password', 'Contraseña', { meter: true, required: false })}</div>
    </fieldset></form>`, { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="saveU">Crear usuario</button>' });
  const f = $('#uf', m.el);
  wireRole(f); wirePwd(f);
  $$('input[name=pmode]', f).forEach((r) => (r.onchange = () => { $('#pset', f).hidden = f.pmode.value !== 'set'; f.password.required = f.pmode.value === 'set'; }));
  $('#saveU', m.el).onclick = async () => {
    if (!f.reportValidity()) return;
    let b; try { b = formBody(f); } catch (e) { return toast(e.message, 'bad'); }
    if (b.pmode !== 'set') b.password = '';
    delete b.pmode;
    try {
      const r = await POST('/api/users', b);
      m.close();
      toast('Usuario creado', 'ok');
      await render();
      if (r.temp_password) showCredentials(b.name, b.email, r.temp_password, 'Usuario creado');
    } catch (e) { toast(e.message, 'bad'); }
  };
}

// Marcar el domicilio de un repartidor: buscar la dirección y/o tocar el mapa
function homePicker(u, done) {
  const m = modal(`Domicilio de ${u.name}`, `<div class="stack"><div class="row"><input id="hpQ" class="grow" placeholder="Calle y número, colonia, ciudad" value="${esc(u.home_address || '')}" /><button class="btn" id="hpGo">${icon('search')} Buscar</button></div>
    <div id="hpMap" style="height:320px;border-radius:10px"></div><small class="muted">Toca el mapa o arrastra el pin hasta su casa.</small></div>`,
    { wide: true, footer: `${u.home_lat != null ? '<button class="btn ghost" id="hpDel">Quitar</button>' : ''}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="hpSave">Guardar</button>` });
  const has = u.home_lat != null;
  const map = makeMap($('#hpMap', m.el), has ? [u.home_lat, u.home_lng] : depotLatLng(), has ? 16 : 12);
  let mk = has ? L.marker([u.home_lat, u.home_lng], { draggable: true }).addTo(map) : null;
  const put = (ll, zoom) => { if (mk) mk.setLatLng(ll); else mk = L.marker(ll, { draggable: true }).addTo(map); if (zoom) map.setView(ll, 16); };
  map.on('click', (e) => put(e.latlng));
  setTimeout(() => map.invalidateSize(), 200);
  $('#hpGo', m.el).onclick = async () => { const q = $('#hpQ', m.el).value.trim(); if (!q) return; const r = await GET('/api/geocode?address=' + encodeURIComponent(q)).catch(() => ({})); if (r.lat) { put([r.lat, r.lng], true); toast(r.quality === 'exacta' ? 'Ubicado: revisa el pin' : 'Ubicación aproximada: mueve el pin a la casa', r.quality === 'exacta' ? 'ok' : ''); } else toast('No se encontró: toca el mapa', 'bad'); };
  $('#hpSave', m.el).onclick = async () => { if (!mk) return toast('Toca el mapa en su casa', 'bad'); const ll = mk.getLatLng(); try { await PUT(`/api/users/${u.id}/home`, { lat: ll.lat, lng: ll.lng, address: $('#hpQ', m.el).value }); toast('Domicilio guardado', 'ok'); m.close(); done?.(); } catch (e) { toast(e.message, 'bad'); } };
  $('#hpDel', m.el)?.addEventListener('click', async () => { try { await PUT(`/api/users/${u.id}/home`, { clear: true }); toast('Domicilio quitado', 'ok'); m.close(); done?.(); } catch (e) { toast(e.message, 'bad'); } });
}
async function userPanel(id) {
  const [u, offs, people, opn] = await Promise.all([GET('/api/users/' + id), officeCities(), GET('/api/users').catch(() => []), GET(`/api/users/${id}/open-orders`).catch(() => null)]);
  const cust = opn?.custody || { total: 0, items: [] };
  const me = store.user;
  const self = u.id === me.id;
  const s = u.stats || {};
  const done = (s.delivered || 0) + (s.failed || 0);
  const m = modal('Usuario', `
    <div class="uhead">${avatar(u, 'xl')}<div class="grow"><h2 style="margin:0">${esc(u.name)}</h2><div class="muted">${esc(u.email)}</div>
      <div class="row" style="margin-top:6px">${roleChip(roleOf(u), u)} ${u.active ? '<span class="chip ok">Activo</span>' : '<span class="chip off">Inactivo</span>'} ${u.must_change_password ? '<span class="chip warn">Debe cambiar contraseña</span>' : ''}</div></div></div>
    <div class="mini-stats">
      <div><small>Último acceso</small><b>${ago(u.last_login)}</b></div>
      <div><small>Alta</small><b>${fmtDT(u.created_at).split(',')[0]}</b></div>
      ${u.role === 'repartidor' ? `<div><small>Entregas</small><b>${s.delivered || 0}</b></div><div><small>Éxito</small><b>${done ? fmtN(((s.delivered || 0) / done) * 100, 0) + '%' : '—'}</b></div>` : ''}
    </div>
    ${cust.total ? `<div class="${u.active ? 'info-bar' : 'offline-bar'}" style="margin-top:10px"><div class="row between" style="gap:8px;flex-wrap:wrap"><span>📡 ${u.active ? 'Trae' : 'Está inactivo y todavía debe'} <b>${fmtN(cust.total)}</b> módem${cust.total === 1 ? '' : 's'}</span><button type="button" class="btn sm" id="uMod">${u.active ? 'Ver' : 'Registrar devolución'}</button></div></div>` : ''}
    <div class="pill-tabs" id="uTabs"><button class="on" data-t="datos">Datos</button><button data-t="exp">Expediente y pago</button><button data-t="seg">Seguridad</button><button data-t="act">Actividad</button></div>
    <div data-pane="exp" hidden><div id="expBox" style="margin-top:14px"><p class="muted">Cargando…</p></div></div>
    <div data-pane="datos"><form id="uf" class="stack" style="margin-top:14px">${userFields(u, offs, people)}</form>
      ${u.role === 'repartidor' || u.can_deliver ? `<div class="card" style="margin-top:12px;padding:12px"><div class="row between"><div><b>🏠 Domicilio (punto de salida)</b><br><small class="muted">${u.home_lat != null ? 'Registrado' + (u.home_address ? ': ' + esc(u.home_address) : '') : 'Sin registrar'}</small></div><button type="button" class="btn sm" id="uHome">${u.home_lat != null ? 'Cambiar' : 'Marcar en el mapa'}</button></div></div>` : ''}</div>
    <div data-pane="seg" hidden><div class="stack" style="margin-top:14px">
      <div class="sec-row"><div>${icon('key')}</div><div class="grow"><b>Restablecer contraseña</b><br><small class="muted">Genera una contraseña temporal y cierra sus sesiones abiertas.</small></div><button class="btn" id="rst">Restablecer</button></div>
      <div class="sec-row"><div>${icon('logout')}</div><div class="grow"><b>Cerrar todas sus sesiones</b><br><small class="muted">Útil si perdió el teléfono. Tendrá que volver a entrar.</small></div><button class="btn" id="kick" ${self ? 'disabled' : ''}>Cerrar sesiones</button></div>
      <div class="sec-row"><div>${icon(u.active ? 'pause' : 'check')}</div><div class="grow"><b>${u.active ? 'Desactivar cuenta' : 'Reactivar cuenta'}</b><br><small class="muted">${u.active ? `Ya no podrá entrar. Su historial se conserva.${cust.total ? ` Trae ${cust.total} módem(s): se te pedirá confirmar si los regresa.` : ''}` : 'Podrá volver a entrar con su contraseña.'}</small></div><button class="btn ${u.active ? 'bad' : 'ok'}" id="tog" ${self ? 'disabled' : ''}>${u.active ? 'Desactivar' : 'Reactivar'}</button></div>
      <div class="sec-row danger"><div>${icon('trash')}</div><div class="grow"><b>Eliminar usuario</b><br><small class="muted">Ya no podrá entrar ni aparecerá en las listas, y su correo queda libre. Si ya operó, su nombre se conserva en sus pedidos, entregas y bitácora. Antes debe regresar los equipos que traiga y no tener pedidos asignados.</small></div><button class="btn bad" id="del" ${self ? 'disabled' : ''}>Eliminar</button></div>
      ${self ? '<p class="muted" style="margin:0"><small>No puedes desactivar, cerrar sesiones ni eliminar tu propia cuenta.</small></p>' : ''}
    </div></div>
    <div data-pane="act" hidden><div class="timeline" style="margin-top:14px">${u.activity.length ? u.activity.map((a) => `<div><b>${esc(ACTION[a.action] || a.action)}</b> <small class="muted">${fmtDT(a.created_at)}</small>${a.detail ? `<br><small>${esc(a.detail)}</small>` : ''}</div>`).join('') : '<p class="muted">Sin actividad registrada.</p>'}</div></div>`,
    { wide: true, footer: '<button class="btn" data-close>Cerrar</button><button class="btn primary" id="saveU">Guardar cambios</button>' });
  const f = $('#uf', m.el);
  wireRole(f);
  if (self) $$('input[name=role]', f).forEach((r) => (r.disabled = r.value !== 'admin'));
  $$('#uTabs button', m.el).forEach((b) => (b.onclick = () => {
    $$('#uTabs button', m.el).forEach((x) => x.classList.toggle('on', x === b));
    $$('[data-pane]', m.el).forEach((p) => (p.hidden = p.dataset.pane !== b.dataset.t));
    $('#saveU', m.el).hidden = b.dataset.t !== 'datos';
    if (b.dataset.t === 'exp' && !$('#pf2', m.el)) staffProfile($('#expBox', m.el), u);
  }));
  const reload = async () => { m.close(); await render(); userPanel(id); };
  $('#uHome', m.el)?.addEventListener('click', () => homePicker(u, reload));
  $('#uMod', m.el)?.addEventListener('click', async () => {
    if (u.active) return custodyDetail(cust, reload);
    const r = await modemReturn(u, cust, { title: 'Devolución de módems', okText: 'Registrar devolución', allowPending: false });
    if (r) toast(`${r.back} módem(s) de regreso al almacén${r.pending ? ` · aún debe ${r.pending}` : ''}`, 'ok');
    if (r) reload();
  });
  $('#saveU', m.el).onclick = async () => {
    if (!f.reportValidity()) return;
    try { await PUT('/api/users/' + id, { ...formBody(f), can_deliver: !!f.can_deliver?.checked, active: u.active }); toast('Cambios guardados', 'ok'); m.close(); render(); }
    catch (e) { toast(e.message, 'bad'); }
  };
  $('#rst', m.el).onclick = async () => {
    if (!(await confirmDlg(`¿Restablecer la contraseña de ${u.name}? Sus sesiones abiertas se cerrarán.`))) return;
    try { const r = await POST(`/api/users/${id}/reset-password`); m.close(); render(); showCredentials(u.name, u.email, r.temp_password); }
    catch (e) { toast(e.message, 'bad'); }
  };
  $('#kick', m.el).onclick = async () => {
    try { await POST(`/api/users/${id}/logout`); toast('Sesiones cerradas', 'ok'); } catch (e) { toast(e.message, 'bad'); }
  };
  $('#tog', m.el).onclick = async () => {
    let op = { asignado: 0, cargado: 0 };
    if (u.active) { try { op = await GET(`/api/users/${id}/open-orders`); } catch (e) { return toast(e.message, 'bad'); } }
    const nOp = op.asignado + op.cargado;
    const msg = `¿Desactivar a ${u.name}? No podrá entrar hasta que lo reactives.${nOp ? ` Sus ${nOp} pedido(s) abiertos regresan a pendientes para asignarse a otro repartidor y se cierran sus rutas.${op.cargado ? ` Ojo: ${op.cargado} ya están cargados en su unidad; hay que recogerle esos paquetes.` : ''}` : ''}`;
    let mr = null;
    if (u.active && op.custody?.total) { mr = await modemReturn(u, op.custody, { title: 'Desactivar cuenta', intro: msg, okText: 'Confirmar y desactivar', defer: true }); if (!mr) return; }
    else if (u.active && !(await confirmDlg(msg))) return;
    try { const r = await PUT('/api/users/' + id, { active: !u.active, ...(mr?.all ? { modems_returned: true } : mr?.pending ? { modems_pending: true } : {}) }); if (r.modems_back) mr.back = r.modems_back; toast(u.active ? `Cuenta desactivada${r.released ? ` · ${r.released} pedido(s) liberados${r.loaded ? `, ${r.loaded} siguen en su unidad` : ''}` : ''}${mr?.back ? ` · ${mr.back} módem(s) de regreso al almacén` : ''}${mr?.pending ? ` · debe ${mr.pending} módem(s)` : ''}` : 'Cuenta reactivada', 'ok'); reload(); }
    catch (e) { toast(e.message, 'bad'); }
  };
  $('#del', m.el).onclick = async () => {
    const msg = `¿Eliminar a ${u.name}? Ya no podrá entrar a la app. Esta acción no se puede deshacer.`;
    let c = null; try { c = (await GET(`/api/users/${id}/open-orders`)); } catch (e) { return toast(e.message, 'bad'); }
    if (c.asignado + c.cargado) return toast(`${u.name} tiene ${c.asignado + c.cargado} pedido(s) abiertos: desactívalo primero para liberarlos`, 'bad');
    if (c.custody.total) {
      const r = await modemReturn(u, c.custody, { title: 'Eliminar usuario', intro: msg + ' Para eliminarlo debe regresar todos los módems; si faltan, desactívalo y quedan pendientes a su nombre.', okText: 'Eliminar', allowPending: false });
      if (!r) return;
      if (r.pending) { toast(`${r.back} módem(s) de regreso. Aún debe ${r.pending}: no se eliminó`, 'bad'); return reload(); }
    } else if (!(await confirmDlg(msg))) return;
    try { await api('DELETE', '/api/users/' + id); toast('Usuario eliminado', 'ok'); m.close(); render(); }
    catch (e) { toast(e.message, 'bad'); }
  };
}

// Importación masiva desde CSV / Excel (copiar y pegar)
function parseCSV(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ',';
  const split = (l) => l.split(sep).map((x) => x.trim().replace(/^"|"$/g, ''));
  let head = split(lines[0]).map((h) => h.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''));
  const hasHead = head.some((h) => ['nombre', 'name', 'correo', 'email'].includes(h));
  if (!hasHead) head = ['nombre', 'correo', 'rol', 'telefono', 'vehiculo', 'capacidad'];
  const map = { nombre: 'name', name: 'name', correo: 'email', email: 'email', rol: 'role', role: 'role', telefono: 'phone', phone: 'phone', vehiculo: 'vehicle', vehicle: 'vehicle', capacidad: 'capacity', capacity: 'capacity' };
  const roleMap = { administrador: 'admin', admin: 'admin', despachador: 'despachador', despacho: 'despachador', repartidor: 'repartidor', chofer: 'repartidor', '': 'repartidor' };
  return lines.slice(hasHead ? 1 : 0).map((l) => {
    const cells = split(l);
    const o = {};
    head.forEach((h, i) => { if (map[h]) o[map[h]] = cells[i] || ''; });
    o.role = roleMap[String(o.role || '').toLowerCase()] || o.role;
    return o;
  });
}
function importUsers() {
  const m = modal('Importar usuarios', `<div class="stack">
    <p style="margin:0">Pega desde Excel o sube un archivo CSV con las columnas:<br><code>nombre, correo, rol, telefono, vehiculo, capacidad</code></p>
    <p class="muted" style="margin:0"><small>El rol puede ser <b>repartidor</b>, <b>despachador</b> o <b>administrador</b> (vacío = repartidor). Cada persona recibe una contraseña temporal.</small></p>
    <label class="btn">${icon('upload')} Elegir archivo CSV<input type="file" accept=".csv,.txt,text/csv" id="csvF" hidden /></label>
    <textarea id="csvT" rows="7" placeholder="nombre,correo,rol,telefono,vehiculo,capacidad&#10;Ana López,ana@empresa.com,repartidor,5512345678,Moto,25"></textarea>
    <div id="csvP" class="muted"></div></div>`, { wide: true, footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="doImp" disabled>Importar</button>' });
  const ta = $('#csvT', m.el);
  let rows = [];
  const prev = () => {
    rows = parseCSV(ta.value);
    const bad = rows.filter((r) => !r.name || !r.email).length;
    $('#csvP', m.el).innerHTML = rows.length ? `<b>${rows.length}</b> fila(s) detectadas${bad ? ` · <span style="color:var(--bad)">${bad} sin nombre o correo</span>` : ''}` : '';
    $('#doImp', m.el).disabled = !rows.length;
  };
  ta.oninput = prev;
  $('#csvF', m.el).onchange = async (e) => { const file = e.target.files[0]; if (file) { ta.value = await file.text(); prev(); } };
  $('#doImp', m.el).onclick = async () => {
    try {
      const r = await POST('/api/users/bulk', { rows });
      m.close();
      await render();
      const csv = 'nombre,correo,contraseña temporal\n' + r.created.map((c) => `${c.name},${c.email},${c.temp_password}`).join('\n');
      const rm = modal('Resultado de la importación', `<div class="stack">
        <p style="margin:0"><b style="color:var(--ok)">${r.created.length} creados</b>${r.errors.length ? ` · <b style="color:var(--bad)">${r.errors.length} con error</b>` : ''}</p>
        ${r.errors.length ? `<div class="table-wrap"><table><thead><tr><th>Fila</th><th>Correo</th><th>Problema</th></tr></thead><tbody>${r.errors.map((x) => `<tr><td>${x.line}</td><td>${esc(x.email)}</td><td>${esc(x.error)}</td></tr>`).join('')}</tbody></table></div>` : ''}
        ${r.created.length ? '<p class="muted" style="margin:0">Descarga las contraseñas temporales ahora: <b>no se volverán a mostrar</b>.</p>' : ''}</div>`,
        { wide: true, footer: `<button class="btn" data-close>Cerrar</button>${r.created.length ? `<button class="btn primary" id="dl">${icon('download')} Descargar credenciales</button>` : ''}` });
      $('#dl', rm.el)?.addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
        a.download = `credenciales_${today()}.csv`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      });
    } catch (e) { toast(e.message, 'bad'); }
  };
}

// ================= ADMINISTRACIÓN: Capital Humano =================
const PAY_KIND = { pago: ['Pago', 'ok'], anticipo: ['Anticipo', 'warn'], bono: ['Bono', 'ok'], descuento: ['Descuento', 'bad'] };
const PER_TXT = { semanal: 'Semanal', quincenal: 'Quincenal', mensual: 'Mensual' };
const fmtDay = (d) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '');
const perLbl = (r) => `${fmtDay(r.from)} – ${fmtDay(r.to)}`;
const hrState = { offset: 0, from: '', to: '', q: '', active: true };
// ---- Liquidación semanal (lunes a domingo → CFDI → pago) ----
const ST_LIQ = { cerrada: ['Por facturar', 'warn'], facturada: ['CFDI en revisión', ''], validada: ['CFDI validado · por pagar', 'ok'], rechazada: ['CFDI rechazado', 'bad'], pagada: ['Pagada', 'ok'] };
const fileText = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsText(f); });
// prestador: estado de cuenta semanal y carga de su CFDI
async function viewMySettlement(v) {
  const r = await GET('/api/my/settlements');
  const c = r.current;
  v.innerHTML = topbar('Mi liquidación', '', 'Corte semanal de lunes a domingo. El lunes ves el estado de cuenta, subes tu CFDI y se paga el sábado por transferencia.') + `
    <div class="card"><div class="row between"><b>Semana en curso</b><small class="muted">${perLbl(c)}</small></div>
      <div class="mini-stats" style="margin-top:8px"><div><small>Servicios entregados</small><b>${fmtN(c.delivered)}</b></div><div><small>Importe hasta hoy</small><b>${money(c.amount)}</b></div>${c.productividad ? `<div><small>🏆 Bono productividad (${c.prod_days} día${c.prod_days === 1 ? '' : 's'})</small><b>${money(c.productividad)}</b></div>` : ''}${c.anticipos ? `<div><small>Anticipos</small><b>−${money(c.anticipos)}</b></div>` : ''}</div>
      <small class="muted">Se cierra el domingo a las 23:59 con los servicios confirmados con evidencia.</small></div>
    ${r.rows.map((x) => `<div class="card" style="margin-top:12px"><div class="row between" style="flex-wrap:wrap;gap:6px"><b>Semana ${perLbl({ from: x.week_from, to: x.week_to })}</b><span class="chip ${ST_LIQ[x.status][1]}">${ST_LIQ[x.status][0]}</span></div>
      <div class="table-wrap" style="margin-top:6px"><table><tbody>
        <tr><td>${fmtN(x.delivered)} servicios entregados${x.failed ? ` · ${fmtN(x.failed)} visitas sin entrega` : ''}</td><td class="r num">${money(x.services)}</td></tr>
        ${x.team ? `<tr><td>Coordinación</td><td class="r num">${money(x.team)}</td></tr>` : ''}${x.productividad ? `<tr><td>🏆 Bono de productividad (días con meta superada)</td><td class="r num">${money(x.productividad)}</td></tr>` : ''}${x.bonos ? `<tr><td>Bonos</td><td class="r num">${money(x.bonos)}</td></tr>` : ''}${x.incidencias ? `<tr><td>Incidencias operativas</td><td class="r num">−${money(x.incidencias)}</td></tr>` : ''}
        <tr><td><b>Subtotal a facturar</b></td><td class="r num"><b>${money(x.amount)}</b></td></tr>
        ${x.anticipos ? `<tr><td>Anticipos ya recibidos</td><td class="r num">−${money(x.anticipos)}</td></tr>` : ''}<tr><td>Se te transfiere</td><td class="r num"><b>${money(x.to_pay)}</b></td></tr></tbody></table></div>
      ${['cerrada', 'rechazada'].includes(x.status) ? `<p class="muted" style="margin:6px 0">Emite tu CFDI de ingreso a nombre de <b>${esc(r.company)}</b>, RFC <b class="mono">${esc(r.company_rfc)}</b>, por un subtotal de <b>${money(x.amount)}</b> (más los impuestos y retenciones de tu régimen).</p>` : ''}
      ${x.issues?.length ? `<div class="offline-bar">${x.issues.map((i) => '• ' + esc(i)).join('<br>')}</div>` : ''}
      ${x.cfdi_uuid ? `<small class="muted mono">UUID ${esc(x.cfdi_uuid)}${x.sat_estado ? ' · SAT: ' + esc(x.sat_estado) : ''}</small>` : ''}
      ${['cerrada', 'rechazada', 'facturada'].includes(x.status) ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><label class="btn sm">XML<input type="file" accept=".xml,text/xml,application/xml" data-x="${x.id}" hidden /></label><label class="btn sm">PDF<input type="file" accept="application/pdf" data-p="${x.id}" hidden /></label><button class="btn sm primary" data-send="${x.id}">${icon('upload')} Enviar CFDI</button><small class="muted" id="cf${x.id}"></small></div>` : ''}
    </div>`).join('') || '<div class="card empty" style="margin-top:12px">Aún no tienes liquidaciones cerradas.</div>'}`;
  const pick = {};
  $$('[data-x]', v).forEach((i) => (i.onchange = async () => { const f = i.files[0]; if (!f) return; (pick[i.dataset.x] ||= {}).xml = await fileText(f); $('#cf' + i.dataset.x, v).textContent = 'XML listo'; }));
  $$('[data-p]', v).forEach((i) => (i.onchange = async () => { const f = i.files[0]; if (!f) return; (pick[i.dataset.p] ||= {}).pdf = await fileToDataUrl(f); $('#cf' + i.dataset.p, v).textContent = (pick[i.dataset.p].xml ? 'XML y ' : '') + 'PDF listo'; }));
  $$('[data-send]', v).forEach((b) => (b.onclick = async () => {
    const x = pick[b.dataset.send] || {};
    if (!x.xml) return toast('Elige el XML de tu CFDI', 'bad');
    b.disabled = true;
    try { const r2 = await POST(`/api/my/settlements/${b.dataset.send}/cfdi`, x); toast(r2.status === 'validada' ? 'CFDI validado: se paga el sábado' : 'El CFDI tiene observaciones: revísalas', r2.status === 'validada' ? 'ok' : 'bad'); render(); }
    catch (e) { toast(e.message, 'bad'); b.disabled = false; }
  }));
}
// administrador: liquidaciones de la semana, CFDI, archivo SPEI y pagadas
const settleState = { week: '' };
async function viewSettlements(v) {
  const [r, om] = await Promise.all([GET('/api/settlements' + (settleState.week ? '?week=' + settleState.week : '')), orgMap()]);
  const slAll = r.rows;
  r.rows = slAll.filter((x) => orgPass(om, x.user_id));
  settleState.week = r.from;
  const shift = (d) => { const x = new Date(r.from + 'T12:00:00'); x.setDate(x.getDate() + d * 7); return x.toLocaleDateString('en-CA'); };
  const sum = (k, f = () => true) => r.rows.filter(f).reduce((a, x) => a + (x[k] || 0), 0);
  v.innerHTML = topbar('Liquidación semanal', `<button class="btn" id="slClose">${r.closed ? 'Recalcular corte' : 'Cerrar corte'}</button>`, 'Corte de lunes a domingo con servicios confirmados con evidencia, CFDI de cada prestador validado contra el SAT y archivo para la transferencia SPEI.') + `
    <div class="row" style="gap:8px;margin-bottom:12px"><button class="btn sm" id="slPrev">‹ Semana anterior</button><b>${perLbl(r)}</b><button class="btn sm" id="slNext">Semana siguiente ›</button><span class="grow"></span>${orgBar(om, slAll.map((x) => x.user_id))}</div>
    <div class="grid g4"><div class="card kpi"><div class="label">Prestadores</div><div class="value">${r.rows.length}</div></div>
      <div class="card kpi"><div class="label">Importe de la semana</div><div class="value">${money(sum('amount'))}</div></div>
      <div class="card kpi"><div class="label">CFDI validados</div><div class="value">${r.rows.filter((x) => ['validada', 'pagada'].includes(x.status)).length}/${r.rows.length}</div></div>
      <div class="card kpi"><div class="label">Saldo final de la semana</div><div class="value" style="color:${sum('saldo') > 0 ? 'var(--warn,#b26d00)' : 'var(--ok)'}">${money(sum('saldo'))}</div><div class="sub">${money(sum('amount'))} − ${money(sum('abonos'))} abonos y pagos</div></div></div>
    <div class="card" style="margin-top:14px"><div class="table-wrap"><table><thead><tr><th><input type="checkbox" id="slAll" /></th><th>Prestador</th><th class="r">Servicios</th><th class="r">Subtotal</th><th class="r">Anticipos</th><th class="r">A transferir</th><th class="r">Pagado a la fecha</th><th class="r">Saldo final</th><th>CFDI</th><th></th></tr></thead><tbody>
      ${r.rows.map((x) => `<tr data-uid="${x.user_id}"><td>${x.status === 'validada' ? `<input type="checkbox" data-sl="${x.id}" />` : ''}</td><td><b>${esc(x.name)}</b><br><small class="muted">${esc(x.rfc || 'sin RFC')} · ${x.clabe ? 'CLABE …' + esc(String(x.clabe).slice(-4)) : '<b style="color:var(--bad)">sin CLABE</b>'}</small></td>
        <td class="r num">${fmtN(x.delivered)}</td><td class="r num">${money(x.amount)}</td><td class="r num">${x.anticipos ? '−' + money(x.anticipos) : '—'}</td><td class="r num"><b>${money(x.to_pay)}</b></td><td class="r num">${x.pagos ? '−' + money(x.pagos) : '—'}</td><td class="r num"><b style="color:${x.saldo > 0.005 ? 'var(--warn,#b26d00)' : x.saldo < -0.005 ? 'var(--bad)' : 'var(--ok)'}">${money(x.saldo)}</b></td>
        <td>${!x.amount && x.status === 'cerrada' ? '<span class="chip off" title="Tiene servicios pero no tiene tarifa: ponla en su expediente y recalcula el corte">Sin importe · falta tarifa</span>' : `<span class="chip ${ST_LIQ[x.status][1]}">${ST_LIQ[x.status][0]}</span>`}${x.cfdi_uuid ? `<br><small class="muted mono">${esc(x.cfdi_uuid.slice(0, 8))}… · SAT ${esc(x.sat_estado || '—')}</small>` : ''}${x.issues?.length ? `<br><small style="color:var(--bad)">${x.issues.map(esc).join('<br>')}</small>` : ''}</td>
        <td class="r"><div class="row" style="gap:4px;justify-content:flex-end">${x.cfdi_xml ? `<button class="btn sm" data-fx="${x.id}">XML</button>` : ''}${x.cfdi_pdf ? `<button class="btn sm" data-fp="${x.id}">PDF</button>` : ''}${x.cfdi_xml && x.status !== 'pagada' ? `<button class="btn sm ghost" data-re="${x.id}">Revalidar</button>` : ''}</div></td></tr>`).join('') || '<tr><td colspan="8" class="empty">Sin liquidaciones en esta semana. El corte se cierra solo el lunes; también puedes cerrarlo con el botón.</td></tr>'}
    </tbody></table></div>
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn primary" id="slSpei">${icon('download')} Archivo SPEI de lo marcado</button><button class="btn" id="slPaid">Marcar pagadas</button><small class="muted">Solo se pueden transferir liquidaciones con CFDI validado.</small></div></div>`;
  const sel = () => $$('[data-sl]:checked', v).map((x) => Number(x.dataset.sl));
  $('#slAll', v).onchange = (e) => $$('[data-sl]', v).forEach((x) => (x.checked = e.target.checked));
  orgWire(v, () => render());
  orgApply($('#slAll', v).closest('table').tBodies[0], om, (tr) => tr.dataset.uid);
  $('#slPrev', v).onclick = () => { settleState.week = shift(-1); render(); };
  $('#slNext', v).onclick = () => { settleState.week = shift(1); render(); };
  $('#slClose', v).onclick = async () => { try { const x = await POST('/api/settlements/close', { week: r.from }); toast(`Corte ${perLbl(x)}: ${x.closed} liquidaciones`, 'ok'); render(); } catch (e) { toast(e.message, 'bad'); } };
  $$('[data-fx]', v).forEach((b) => (b.onclick = () => openAuthFile(`/api/settlements/${b.dataset.fx}/file/xml`)));
  $$('[data-fp]', v).forEach((b) => (b.onclick = () => openAuthFile(`/api/settlements/${b.dataset.fp}/file/pdf`)));
  $$('[data-re]', v).forEach((b) => (b.onclick = async () => { b.disabled = true; try { const x = await POST(`/api/settlements/${b.dataset.re}/recheck`, {}); toast(x.status === 'validada' ? 'CFDI validado' : 'Con observaciones', x.status === 'validada' ? 'ok' : 'bad'); render(); } catch (e) { toast(e.message, 'bad'); b.disabled = false; } }));
  $('#slSpei', v).onclick = async () => {
    const ids = sel(); if (!ids.length) return toast('Marca las liquidaciones a transferir', 'bad');
    try {
      const x = await POST('/api/settlements/spei', { ids });
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + x.csv], { type: 'text/csv;charset=utf-8' })); a.download = `spei-${r.from}.csv`; a.click();
      toast(`Archivo SPEI: ${x.count} transferencias por ${money(x.total)}. Súbelo al portal de tu banco y, ya hechas, márcalas pagadas.`, 'ok');
    } catch (e) { toast(e.message, 'bad'); }
  };
  $('#slPaid', v).onclick = async () => {
    const ids = sel(); if (!ids.length) return toast('Marca las liquidaciones transferidas', 'bad');
    const ref = prompt('Referencia de la transferencia (folio del banco):', '') ?? null; if (ref === null) return;
    try { const x = await POST('/api/settlements/paid', { ids, reference: ref }); toast(`${x.paid} liquidaciones pagadas y registradas en Capital Humano`, 'ok'); render(); } catch (e) { toast(e.message, 'bad'); }
  };
}
async function viewHR(v) {
  const qs = hrState.from && hrState.to ? `from=${hrState.from}&to=${hrState.to}` : `offset=${hrState.offset}`;
  const [r, om, onl] = await Promise.all([GET('/api/hr?' + qs), orgMap(), GET('/api/calls/online').catch(() => ({ users: [] }))]);
  const online = new Set(onl.users || []);
  const hrAll = r.rows;
  r.rows = hrAll.filter((x) => orgPass(om, x.id) && (!hrState.active || x.active));
  const sum = (k) => r.rows.reduce((a, x) => a + (x[k] || 0), 0);
  v.innerHTML = topbar('Capital Humano', '<button class="btn" id="hrX">' + icon('download') + ' Excel</button>', 'Liquidación de cada prestador según sus servicios y su periodo: tarifas, pagos, anticipos, bonos, descuentos y saldo por liquidar.') + `
  <div class="toolbar card" style="margin-bottom:12px">
    <div class="pill-tabs" id="hrPer">${[[0, 'Periodo actual'], [-1, 'Periodo anterior'], [-2, 'Hace 2 periodos'], ['c', 'Fechas…']].map(([k, l]) => `<button data-o="${k}" class="${(k === 'c' ? !!hrState.from : !hrState.from && hrState.offset === k) ? 'on' : ''}">${l}</button>`).join('')}</div>
    <span id="hrDates" class="row" style="gap:6px" ${hrState.from ? '' : 'hidden'}><input type="date" id="hrF" value="${hrState.from}" /><input type="date" id="hrT" value="${hrState.to}" /><button class="btn sm" id="hrGo">Ver</button></span>
    <label class="search">${icon('search')}<input id="hrQ" type="search" placeholder="Buscar prestador, teléfono, banco…" value="${esc(hrState.q)}" /></label>
    <label class="row" style="gap:6px;white-space:nowrap"><input type="checkbox" id="hrAct" ${hrState.active ? 'checked' : ''} /> Solo activos</label>
    ${orgBar(om, hrAll.map((x) => x.id))}
  </div>
  <div class="grid g4">
    <div class="card kpi"><div class="label">Total del periodo</div><div class="value">${money(sum('total'))}</div><div class="sub">${fmtN(sum('delivered'))} entregas · ganado + bonos − descuentos</div></div>
    <div class="card kpi"><div class="label">Abonos y pagos a la fecha</div><div class="value">${money(sum('paid'))}</div><div class="sub">anticipos y pagos de este periodo</div></div>
    <div class="card kpi"><div class="label">Saldo final del periodo</div><div class="value" style="color:${sum('balance') > 0 ? 'var(--warn,#b26d00)' : 'var(--ok)'}">${money(sum('balance'))}</div><div class="sub">total − abonos y pagos</div></div>
    <div class="card kpi"><div class="label">Saldo acumulado por pagar</div><div class="value" style="color:${sum('total_balance') > 0 ? 'var(--bad)' : 'var(--ok)'}">${money(sum('total_balance'))}</div><div class="sub">desde su alta</div></div>
  </div>
  <div class="card" id="hrProd" style="margin-top:14px;padding:10px 14px"></div>
  <div class="card" style="margin-top:14px"><div class="table-wrap"><table><thead><tr><th>Prestador</th><th>Teléfono y cuenta bancaria</th><th class="r" title="Equipos que trae en este momento">Inventario</th><th>Periodo</th><th class="r">Entregas</th><th class="r">Fallidos</th><th class="r">Ganado</th><th class="r">Bonos / desc.</th><th class="r">Total del periodo</th><th class="r">Abonos y pagos</th><th class="r">Saldo final</th><th class="r">Acumulado</th><th></th></tr></thead><tbody id="hrBody"></tbody></table></div>
  <small class="muted">La ganancia usa la tarifa por entrega y por intento fallido del expediente de cada persona (Usuarios → la persona → Expediente y pago). <b>Inventario</b> son los equipos que trae hoy, con o sin número de serie, sin importar el periodo elegido: ${fmtN(sum('modems'))} en total.</small></div>`;
  const draw = () => {
    const q = normH(hrState.q);
    const rows = r.rows.filter((x) => !q || normH([x.name, x.office, x.phone, x.bank, x.clabe, x.card].join(' ')).includes(q));
    const tel = (p) => String(p || '').replace(/\D/g, '').slice(-10);
    $('#hrBody', v).innerHTML = rows.map((x) => `<tr class="click" data-hr="${x.id}"><td><b>${esc(x.name)}</b>${x.active ? '' : ' <span class="chip off">Inactivo</span>'}<br><small class="muted">${x.hire_type === 'interno' ? 'Interno' : 'Externo'}${x.office ? ' · ' + esc(x.office) : ''} · ${PER_TXT[x.pay_period] || x.pay_period}${x.rate_delivery ? ' · ' + money(x.rate_delivery) + '/entrega' : ' · <b style="color:var(--bad)">sin tarifa</b>'}</small></td>
      <td><small>${tel(x.phone) ? `📞 <a href="tel:${tel(x.phone)}" onclick="event.stopPropagation()">${tel(x.phone)}</a>` : '<span class="muted">📞 sin teléfono</span>'}<br>🏦 ${x.bank ? esc(x.bank) : '<span class="muted">sin banco</span>'}${x.holder && normH(x.holder) !== normH(x.name) ? ` · <span class="muted">${esc(x.holder)}</span>` : ''}<br>CLABE ${x.clabe ? `<span class="num">${esc(x.clabe)}</span>` : '<b style="color:var(--bad)">sin CLABE</b>'}<br>💳 ${x.card ? `<span class="num">${esc(x.card)}</span>` : '<span class="muted">sin tarjeta</span>'}</small></td>
      <td class="r num">${x.modems ? `<b>${fmtN(x.modems)}</b>` : '<span class="muted">0</span>'}${x.modems_cell ? `<br><small class="muted">célula: ${fmtN(x.modems_cell)}</small>` : ''}</td><td><small>${perLbl(x)}</small></td><td class="r num">${fmtN(x.delivered)}</td><td class="r num">${fmtN(x.failed)}</td><td class="r num">${money(x.earned)}${x.prod_bonus ? `<br><small class="muted" title="Bono de productividad: días con meta superada">🏆 ${money(x.prod_bonus)} · ${x.prod_days} día${x.prod_days === 1 ? '' : 's'}</small>` : ''}${x.team?.pay ? `<br><small class="muted" title="Por los prestadores que coordina">${icon('users')} equipo ${money(x.team.pay)} · ${fmtN(x.team.delivered)} entregas</small>` : ''}</td>
      <td class="r num"><small>${x.bono ? '+' + money(x.bono) : ''}${x.bono && x.descuento ? '<br>' : ''}${x.descuento ? '−' + money(x.descuento) : ''}${x.bono || x.descuento ? '' : '—'}</small></td>
      <td class="r num">${money(x.total)}</td><td class="r num">${x.paid ? '−' + money(x.paid) : '—'}</td><td class="r num"><b style="color:${x.balance > 0 ? 'var(--warn,#b26d00)' : x.balance < 0 ? 'var(--bad)' : 'var(--ok)'}">${money(x.balance)}</b></td>
      <td class="r num">${money(x.total_balance)}</td><td class="r"><div class="row" style="gap:4px;justify-content:flex-end;flex-wrap:wrap">${x.active ? `<button class="btn sm" data-msg="${x.id}" title="Mensaje por la app (llega a su chat de soporte)">💬</button><button class="btn sm" data-call="${x.id}" ${online.has(x.id) ? 'title="En línea: llamar por la app"' : 'disabled title="No tiene la app abierta"'}>📞${online.has(x.id) ? ' <span style="color:var(--ok)">●</span>' : ''}</button>` : ''}<button class="btn sm primary" data-pay="${x.id}">Registrar pago</button></div></td></tr>`).join('') || '<tr><td colspan="13" class="empty">Sin colaboradores con entregas o tarifa.</td></tr>';
    $$('[data-pay]', v).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const x = r.rows.find((y) => y.id === Number(b.dataset.pay)); hrMove(x, 'pago', () => render()); }));
    $$('[data-call]', v).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const x = r.rows.find((y) => y.id === Number(b.dataset.call)); callStart({ to: x.id, label: x.name }); }));
    $$('[data-msg]', v).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); hrMsg(r.rows.find((y) => y.id === Number(b.dataset.msg))); }));
    $$('[data-hr]', v).forEach((tr) => (tr.onclick = () => hrDetail(Number(tr.dataset.hr))));
    orgApply($('#hrBody', v), om, (tr) => tr.dataset.hr);
  };
  draw();
  hrProdBar(v, () => render(), hrAll);
  $$('#hrPer button', v).forEach((b) => (b.onclick = () => {
    if (b.dataset.o === 'c') { $('#hrDates', v).hidden = false; $$('#hrPer button', v).forEach((x) => x.classList.toggle('on', x === b)); return; }
    hrState.from = hrState.to = ''; hrState.offset = Number(b.dataset.o); render();
  }));
  $('#hrGo', v).onclick = () => { const f = $('#hrF', v).value, t = $('#hrT', v).value; if (!f || !t || f > t) return toast('Elige las fechas', 'bad'); hrState.from = f; hrState.to = t; render(); };
  $('#hrQ', v).oninput = (e) => { hrState.q = e.target.value; draw(); };
  $('#hrAct', v).onchange = (e) => { hrState.active = e.target.checked; render(); };
  orgWire(v, () => render());
  $('#hrX', v).onclick = async () => {
    const X = await loadXLSX(); const wb = X.utils.book_new();
    const rows = [['Colaborador', 'Tipo', 'Oficina', 'Periodo de pago', 'Desde', 'Hasta', 'Entregas', 'Fallidos', 'Tarifa entrega', 'Tarifa fallido', 'Ganado', 'Bono productividad (incluido en ganado)', 'Bonos', 'Descuentos', 'Anticipos', 'Pagos', 'Saldo periodo', 'Saldo acumulado', 'Teléfono', 'Banco', 'Titular', 'CLABE', 'Tarjeta / cuenta', 'Activo', 'Inventario actual']]
      .concat(r.rows.map((x) => [x.name, x.hire_type, x.office || '', x.pay_period, x.from, x.to, x.delivered, x.failed, x.rate_delivery, x.rate_failed, x.earned, x.prod_bonus || 0, x.bono, x.descuento, x.anticipo, x.pago, x.balance, x.total_balance, x.phone || '', x.bank, x.holder || '', x.clabe, x.card || '', x.active ? 'Sí' : 'No', x.modems || 0]));
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(rows), 'Capital Humano');
    X.writeFile(wb, `capital-humano-${today()}.xlsx`);
  };
}
// Mensaje interno a una persona desde Capital Humano (llega a su chat de soporte en la app)
function hrMsg(x) {
  const tel = String(x.phone || '').replace(/\D/g, '').slice(-10);
  const d = modal('Mensaje a ' + x.name, `<form id="hmF" class="stack">
    <label class="f">Mensaje<textarea name="text" rows="4" maxlength="1000" required placeholder="Escribe el mensaje…"></textarea></label>
    <label class="row" style="gap:6px"><input type="checkbox" name="wa" ${tel ? '' : 'disabled'} /> También por WhatsApp${tel ? '' : ' <small class="muted">(sin teléfono)</small>'}</label>
    <small class="muted">Le llega en la app, en su chat de soporte, y la conversación queda en el Inbox.</small></form>`,
    { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="hmOk">Enviar</button>' });
  $('#hmOk', d.el).onclick = async () => {
    const f = $('#hmF', d.el); if (!f.reportValidity()) return;
    const b = $('#hmOk', d.el); b.disabled = true;
    try {
      const r = await POST('/api/coach/message', { driver_ids: [x.id], text: f.text.value, whatsapp: f.wa.checked });
      toast(r.whatsapp_errors?.length ? 'Enviado por la app; WhatsApp falló: ' + r.whatsapp_errors[0] : 'Mensaje enviado a ' + x.name, r.whatsapp_errors?.length ? 'bad' : 'ok'); d.close();
    } catch (e) { b.disabled = false; toast(e.message, 'bad'); }
  };
  setTimeout(() => $('textarea', d.el)?.focus(), 50);
}
// Bono de productividad: % adicional sobre todas las entregas del día al superar la meta
async function hrProdBar(v, after, people = []) {
  const el = $('#hrProd', v); if (!el) return;
  const c = await GET('/api/pay/prod-bonus').catch(() => null); if (!c) return;
  const isAdmin = store.user.role === 'admin';
  el.innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><b>🏆 Bono de productividad</b>
    <span>${c.pct > 0 ? `<b>${c.pct} %</b> adicional sobre todas las entregas del día, los días con <b>${c.min}</b> entregas o más${c.max_rate > 0 ? `, solo para tarifas de hasta <b>${money(c.max_rate)}</b> por entrega (arriba: 0 %)` : ''}` : 'Desactivado (0 %)'} <small class="muted">· cuenta desde el ${esc(c.from)} · se suma a lo ganado y a la liquidación semanal</small></span>
    <span class="grow"></span>${isAdmin ? '<button class="btn sm" id="hpAdd">+ Incentivo particular</button><button class="btn sm" id="hpEdit">Cambiar</button>' : ''}</div>
    ${c.users?.length ? `<div style="margin-top:6px"><small class="muted">Incentivos particulares (sustituyen la regla general para esa persona):</small>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">${c.users.map((x) => `<span class="chip ${x.pct > 0 ? 'ok' : 'off'}" title="${esc(x.notes || '')}">${esc(x.name)} · ${x.pct > 0 ? `${x.pct} % desde ${x.min}` : 'sin bono'}${x.rate ? ` · tarifa ${money(x.rate)}` : ''} · desde ${esc(x.from_date || c.from)}${isAdmin ? ` <a href="#" data-pbe="${x.id}" title="Cambiar">✎</a> <a href="#" data-pbx="${x.id}" title="Quitar" style="color:var(--bad)">✕</a>` : ''}</span>`).join('')}</div></div>` : ''}`;
  if (!isAdmin) return;
  const indiv = (cur) => {
    const opts = people.filter((x) => x.active !== 0).map((x) => `<option value="${x.id}" ${cur && cur.id === x.id ? 'selected' : ''}>${esc(x.name)}${x.rate_delivery ? ' · tarifa ' + money(x.rate_delivery) : ''}</option>`).join('');
    const d = modal('Incentivo particular', `<form id="piF" class="stack">
      <label class="f">Repartidor<select name="user_id" required ${cur ? 'disabled' : ''}><option value="">Elige…</option>${opts}</select></label>
      <div class="grid g2"><label class="f">Porcentaje adicional (%)<input type="number" name="pct" min="0" max="100" step="0.5" value="${cur ? cur.pct : c.pct}" required /></label>
        <label class="f">A partir de (entregas en el día)<input type="number" name="min" min="1" max="300" value="${cur ? cur.min : c.min}" required /></label></div>
      <div class="grid g2"><label class="f">Cuenta desde<input type="date" name="from" value="${esc(cur?.from_date || today())}" /></label>
        <label class="f">Motivo (opcional)<input name="notes" value="${esc(cur?.notes || '')}" placeholder="Ej. apoyo en zona lejana" /></label></div>
      <small class="muted">Se calcula sobre todas las entregas del día con su propia tarifa, aunque pase el tope general de ${money(c.max_rate)}. Pon 0 % para que esa persona no reciba bono.</small></form>`,
      { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="piOk">Guardar</button>' });
    $('#piOk', d.el).onclick = async () => {
      const f = $('#piF', d.el); if (!f.reportValidity()) return;
      const data = Object.fromEntries(new FormData(f));
      const uid = cur ? cur.id : Number(data.user_id);
      try { await PUT('/api/pay/prod-bonus/user/' + uid, data); toast('Incentivo particular guardado', 'ok'); d.close(); after?.(); } catch (e) { toast(e.message, 'bad'); }
    };
  };
  $('#hpAdd', v).onclick = () => indiv(null);
  $$('[data-pbe]', v).forEach((a) => (a.onclick = (e) => { e.preventDefault(); indiv(c.users.find((x) => x.id === Number(a.dataset.pbe))); }));
  $$('[data-pbx]', v).forEach((a) => (a.onclick = async (e) => {
    e.preventDefault();
    const x = c.users.find((y) => y.id === Number(a.dataset.pbx));
    if (!(await confirmDlg(`¿Quitar el incentivo particular de ${x.name}? Vuelve a la regla general.`))) return;
    try { await PUT('/api/pay/prod-bonus/user/' + x.id, { remove: true }); toast('Incentivo quitado', 'ok'); after?.(); } catch (er) { toast(er.message, 'bad'); }
  }));
  $('#hpEdit', v).onclick = () => {
    const d = modal('Bono de productividad', `<form id="hpF" class="stack">
      <div class="grid g2"><label class="f">Porcentaje adicional (%)<input type="number" name="pct" min="0" max="100" step="0.5" value="${c.pct}" required /></label>
        <label class="f">A partir de (entregas en el día)<input type="number" name="min" min="1" max="300" value="${c.min}" required /></label></div>
      <div class="grid g2"><label class="f">Solo tarifas de hasta ($ por entrega)<input type="number" name="max_rate" min="0" step="0.5" value="${c.max_rate}" /></label>
        <label class="f">Cuenta desde (fecha)<input type="date" name="from" value="${esc(c.from)}" /></label></div>
      <small class="muted">Quien tenga una tarifa mayor no recibe el bono (0 %). Pon 0 en la tarifa máxima para aplicarlo a todos.</small>
      <small class="muted">Ejemplo: tarifa $25, ${c.pct} %, ${c.min} entregas en el día → bono de ${money((c.min * 25 * c.pct) / 100)} ese día. Pon 0 % para desactivarlo. Los cortes semanales ya validados o pagados no se recalculan.</small></form>`,
      { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="hpOk">Guardar</button>' });
    $('#hpOk', d.el).onclick = async () => {
      const f = $('#hpF', d.el); if (!f.reportValidity()) return;
      try { await PUT('/api/pay/prod-bonus', Object.fromEntries(new FormData(f))); toast('Bono de productividad guardado', 'ok'); d.close(); after?.(); } catch (e) { toast(e.message, 'bad'); }
    };
  };
}
// registrar pago, anticipo, bono o descuento
function hrMove(x, kind, after) {
  const d = modal(`Movimiento · ${esc(x.name)}`, `<form id="hmF" class="stack">
    <div class="pill-tabs" id="hmK">${Object.entries(PAY_KIND).map(([k, [l]]) => `<button type="button" data-k="${k}" class="${k === kind ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="grid g2"><label class="f">Monto ($)<input type="number" name="amount" min="0.01" step="0.01" required value="${kind === 'pago' && x.balance > 0 ? x.balance.toFixed(2) : ''}" /></label>
      <label class="f">Fecha<input type="date" name="date" value="${today()}" /></label></div>
    <div class="grid g2"><label class="f">Periodo desde<input type="date" name="period_from" value="${x.from || ''}" /></label><label class="f">Periodo hasta<input type="date" name="period_to" value="${x.to || ''}" /></label></div>
    <div class="grid g2"><label class="f">Forma de pago<select name="method"><option>Transferencia</option><option>Efectivo</option><option>Depósito</option><option>Otro</option></select></label>
      <label class="f">Referencia<input name="reference" placeholder="Folio de la transferencia…" /></label></div>
    <label class="f">Notas<input name="notes" placeholder="Opcional" /></label>
    ${x.balance != null ? `<small class="muted">Saldo del periodo: <b>${money(x.balance)}</b> · ganado ${money(x.earned)} por ${fmtN(x.delivered)} entregas${x.bank ? ` · ${esc(x.bank)} ${esc(x.clabe || '')}` : ''}</small>` : ''}</form>`,
    { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="hmOk">Guardar</button>' });
  let k = kind;
  $$('#hmK button', d.el).forEach((b) => (b.onclick = () => { k = b.dataset.k; $$('#hmK button', d.el).forEach((y) => y.classList.toggle('on', y === b)); }));
  $('#hmOk', d.el).onclick = async () => {
    const f = $('#hmF', d.el);
    if (!f.reportValidity()) return;
    try { await POST('/api/hr/movements', { user_id: x.id, kind: k, ...Object.fromEntries(new FormData(f)) }); toast(`${PAY_KIND[k][0]} registrado`, 'ok'); d.close(); after?.(); }
    catch (e) { toast(e.message, 'bad'); }
  };
}
// Ficha de Capital Humano: módems que trae (custodia) y su productividad (hoy contra la meta y últimos 30 días)
function hrExtra(r) {
  const c = r.custody || { total: 0, items: [] };
  const p = r.productivity;
  const ST = { meta: ['Meta cumplida', 'ok'], en_ritmo: ['En ritmo', 'ok'], atrasado: ['Atrasado', 'warn'], sin_salir: ['Sin salir', 'warn'], inactivo: ['Inactivo', 'bad'], sin_ruta: ['Sin ruta', ''], termino: ['Terminó ruta', 'warn'] };
  const sns = c.items.flatMap((it) => it.serials.map((x) => ({ ...x, name: it.name })));
  const old = (x) => x.since && Date.now() - new Date(String(x.since).replace(' ', 'T') + 'Z').getTime() > 3 * 864e5;
  const modem = `<div class="card" style="margin:0;padding:12px"><div class="row between"><b>📦 Módems asignados</b><b style="font-size:22px">${fmtN(c.total)}</b></div>
    ${c.items.length ? `<small class="muted">${c.items.map((it) => `${esc(it.name)}: <b>${fmtN(it.qty)}</b>`).join(' · ')}</small>` : '<small class="muted">No trae equipo asignado.</small>'}
    ${sns.length ? `<details style="margin-top:6px"><summary><small>Ver ${sns.length} número(s) de serie${sns.some(old) ? ` · <span style="color:var(--bad)">${sns.filter(old).length} con más de 3 días</span>` : ''}</small></summary>
      <div class="table-wrap" style="max-height:160px"><table><tbody>${sns.map((x) => `<tr><td class="mono"><small>${esc(x.serial)}</small></td><td><small>${esc(x.order || 'sin pedido')}</small></td><td><small class="${old(x) ? '' : 'muted'}" style="${old(x) ? 'color:var(--bad)' : ''}">${x.since ? 'desde ' + esc(String(x.since).slice(0, 10)) : ''}</small></td></tr>`).join('')}</tbody></table></div></details>` : ''}</div>`;
  if (!p) return `<div class="grid g2" style="gap:10px">${modem}</div>`;
  const t = p.today;
  const pct = t ? Math.min(100, Math.round((t.delivered / p.goal) * 100)) : 0;
  const st = t && ST[t.state];
  const bars = p.last7.length ? `<div class="row" style="gap:3px;align-items:flex-end;height:44px;margin-top:6px">${p.last7.map((x) => `<div title="${esc(x.d)}: ${x.ok} entregas" style="flex:1;background:${x.ok >= p.goal ? 'var(--ok)' : 'var(--warn,#e5a000)'};height:${Math.max(4, Math.min(100, (x.ok / Math.max(p.goal, ...p.last7.map((y) => y.ok))) * 100))}%;border-radius:3px 3px 0 0"></div>`).join('')}</div><small class="muted">Últimos ${p.last7.length} días trabajados (verde = llegó a la meta de ${p.goal})</small>` : '';
  const prod = `<div class="card" style="margin:0;padding:12px"><div class="row between"><b>📈 Productividad</b>${st ? `<span class="chip ${st[1]}">${st[0]}</span>` : ''}</div>
    ${t ? `<div class="row between" style="margin-top:4px"><span>Hoy: <b style="font-size:20px">${t.delivered}</b> de ${p.goal}${t.failed ? ` <small class="muted">· ${t.failed} fallidas</small>` : ''}</span><small class="muted">${t.open ? t.open + ' pendientes' : ''}${t.projected ? ' · proyección ' + t.projected : ''}</small></div>
      <div style="background:var(--line,#e5e7eb);border-radius:6px;height:8px;margin:4px 0"><div style="width:${pct}%;height:8px;border-radius:6px;background:${pct >= 100 ? 'var(--ok)' : 'var(--primary,#1d5a96)'}"></div></div>` : '<small class="muted">Sin datos de hoy.</small>'}
    <div class="mini-stats" style="margin-top:6px"><div><small>Promedio 30 días</small><b>${p.avg30}/día</b></div><div><small>Días en meta</small><b>${p.goal_days30} de ${p.days30}</b></div><div><small>Efectividad</small><b>${p.success30 == null ? '—' : p.success30 + ' %'}</b></div><div><small>Mejor día</small><b>${p.best30 ? p.best30.ok : '—'}</b></div></div>
    ${bars}
    <small class="muted" style="display:block;margin-top:4px">🏆 ${p.bonus ? `Bono de productividad: ${p.bonus.pct} % desde ${p.bonus.min} entregas al día${p.bonus.own ? ' (incentivo particular)' : ''}${r.periods?.[0]?.prod_bonus ? ` · este periodo <b>${money(r.periods[0].prod_bonus)}</b>` : ''}` : 'Sin bono de productividad'}</small></div>`;
  return `<div class="grid g2" style="gap:10px">${modem}${prod}</div>`;
}
async function hrDetail(id) {
  const r = await GET('/api/hr/' + id);
  const m = modal(`Capital Humano · ${esc(r.name)}`, `<div class="stack">
    <div class="mini-stats"><div><small>Periodo de pago</small><b>${PER_TXT[r.pay_period] || r.pay_period}</b></div><div><small>Tarifa</small><b>${money(r.rate_delivery)} / entrega${r.rate_failed ? ' · ' + money(r.rate_failed) + ' / fallido' : ''}</b></div>
      <div><small>Saldo acumulado</small><b style="color:${r.total_balance > 0 ? 'var(--bad)' : 'var(--ok)'}">${money(r.total_balance)}</b></div><div><small>Cuenta</small><b>${esc(r.bank || '—')} ${esc(r.clabe || '')}</b></div></div>
    ${hrExtra(r)}
    <div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(PAY_KIND).map(([k, [l]]) => `<button class="btn sm" data-mk="${k}">+ ${l}</button>`).join('')}<button class="btn sm ghost" id="hdExp">${icon('edit')} Tarifas y cuenta</button></div>
    <div id="hdFb"></div>
    <h3 style="margin:4px 0 0">Periodos</h3>
    <div class="table-wrap" style="max-height:260px"><table><thead><tr><th>Periodo</th><th class="r">Entregas</th><th class="r">Ganado</th><th class="r">Bonos / desc.</th><th class="r">Pagado</th><th class="r">Saldo</th><th></th></tr></thead><tbody>
      ${r.periods.map((x, i) => `<tr><td>${perLbl(x)}${i === 0 ? ' <span class="chip">actual</span>' : ''}</td><td class="r num">${fmtN(x.delivered)}${x.failed ? ` <small class="muted">+${x.failed} fall.</small>` : ''}</td><td class="r num">${money(x.earned)}</td>
        <td class="r num"><small>${x.bono ? '+' + money(x.bono) : ''} ${x.descuento ? '−' + money(x.descuento) : ''}</small></td><td class="r num">${money(x.paid)}</td>
        <td class="r num"><b style="color:${x.balance > 0 ? 'var(--warn,#b26d00)' : x.balance < 0 ? 'var(--bad)' : 'var(--ok)'}">${money(x.balance)}</b></td><td class="r">${x.balance > 0 ? `<button class="btn sm" data-pp="${i}">Pagar</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <h3 style="margin:4px 0 0">Movimientos</h3>
    <div class="table-wrap" style="max-height:240px"><table><tbody>${r.moves.map((x) => `<tr><td><span class="chip ${PAY_KIND[x.kind][1]}">${PAY_KIND[x.kind][0]}</span></td><td class="num">${esc(x.date)}</td><td class="r num"><b>${x.kind === 'bono' ? '+' : '−'}${money(x.amount)}</b></td>
      <td><small>${x.period_from ? 'Periodo ' + perLbl({ from: x.period_from, to: x.period_to }) + ' · ' : ''}${esc(x.method || '')}${x.reference ? ' · ' + esc(x.reference) : ''}${x.notes ? '<br>' + esc(x.notes) : ''}<br><span class="muted">por ${esc(x.by_name || '—')}</span></small></td>
      <td class="r"><button class="btn ghost sm" data-del="${x.id}" title="Eliminar" style="color:var(--bad)">${icon('x')}</button></td></tr>`).join('') || '<tr><td class="muted">Sin movimientos registrados.</td></tr>'}</tbody></table></div></div>`, { wide: true });
  driverFeedback($('#hdFb', m.el), id);
  const again = () => { m.close(); hrDetail(id); if (location.hash.startsWith('#/hr')) render(); };
  $$('[data-mk]', m.el).forEach((b) => (b.onclick = () => hrMove({ ...r, ...r.periods[0] }, b.dataset.mk, again)));
  $$('[data-pp]', m.el).forEach((b) => (b.onclick = () => hrMove({ ...r, ...r.periods[Number(b.dataset.pp)] }, 'pago', again)));
  $$('[data-del]', m.el).forEach((b) => (b.onclick = async () => {
    if (!(await confirmDlg('¿Eliminar este movimiento? El saldo se recalcula.'))) return;
    try { await api('DELETE', '/api/hr/movements/' + b.dataset.del); toast('Movimiento eliminado', 'ok'); again(); } catch (e) { toast(e.message, 'bad'); }
  }));
  $('#hdExp', m.el).onclick = () => { m.close(); userPanel(id); };
}

// ================= ADMINISTRACIÓN: Actividad =================
const ACTION = {
  'repartidores.retroalimentacion': 'Dio retroalimentación a', 'repartidores.retroalimentacion_borrada': 'Borró retroalimentación de',
  login: 'Inició sesión', perfil: 'Actualizó su perfil', password: 'Cambió su contraseña', 'usuario.alta': 'Creó usuario', 'usuario.importar': 'Importó usuarios',
  'usuario.edicion': 'Editó usuario', 'usuario.reset': 'Restableció contraseña', 'usuario.cerrar_sesion': 'Cerró sesiones de', 'usuario.baja': 'Eliminó usuario',
  'app.falla': 'Falla en la app del repartidor', 'pedido.cancelar': 'Canceló pedido', 'clientes.importar': 'Importó clientes', 'unidad.alta': 'Registró unidad', 'unidad.edicion': 'Editó unidad', 'personal.confiable': 'Actualizó recurso confiable', 'checklist.unidad': 'Llenó checklist de unidad', 'certificado.emitir': 'Emitió certificado', 'certificado.revocar': 'Revocó certificado', 'series.recibir': 'Recibió equipos por S/N', 'series.baja': 'Dio de baja un S/N', 'series.reingreso': 'Reingresó un S/N', 'series.devolucion': 'Registró devolución de S/N', 'inventario.importar': 'Importó inventario', configuracion: 'Cambió configuración', 'recepcion.mostrador': 'Entregó en mostrador',
  'notificacion.manual': 'Envió aviso al cliente', 'whatsapp.vincular': 'Vinculó WhatsApp por QR', 'whatsapp.desvincular': 'Desvinculó WhatsApp', integraciones: 'Cambió notificaciones / Sheets', 'sheets.reenviar': 'Reenvió filas a Google Sheets',
};
async function viewActivity(v) {
  let offset = 0;
  let q = '';
  v.innerHTML = topbar('Actividad', '', 'Quién hizo qué y cuándo: accesos, cambios de usuarios y configuración.') + `
    <div class="card"><div class="toolbar"><label class="search">${icon('search')}<input id="aq" type="search" placeholder="Buscar por usuario o acción…" /></label></div>
    <div class="timeline big" id="aList"></div><div class="pager" id="aMore"></div></div>`;
  const load = async (reset) => {
    if (reset) { offset = 0; $('#aList').innerHTML = ''; }
    const r = await GET(`/api/audit?limit=40&offset=${offset}&q=${encodeURIComponent(q)}`);
    offset += r.rows.length;
    $('#aList').insertAdjacentHTML('beforeend', r.rows.map((a) => `<div>${avatar({ id: a.user_name?.length || 0, name: a.user_name || '?' })}<div class="grow"><b>${esc(a.user_name || 'Usuario eliminado')}</b> <span>${esc(ACTION[a.action] || a.action)}</span>${a.detail ? ` <span class="muted">· ${esc(a.detail)}</span>` : ''}<br><small class="muted">${fmtDT(a.created_at)}${a.ip ? ' · ' + esc(a.ip) : ''}</small></div></div>`).join('') || (offset ? '' : '<p class="muted center">Sin actividad.</p>'));
    $('#aMore').innerHTML = `<small class="muted">${offset} de ${r.total}</small>${offset < r.total ? '<button class="btn sm" id="more">Ver más</button>' : ''}`;
    $('#more')?.addEventListener('click', () => load(false));
  };
  let t;
  $('#aq').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { q = e.target.value; load(true); }, 250); };
  await load(true);
}

// ================= Mi perfil (todos los roles) =================
async function viewProfile(v) {
  const u = await GET('/api/me');
  store.user = { ...store.user, ...u };
  const th = theme.get();
  v.innerHTML = topbar('Mi perfil') + `
  <div class="grid g-main">
    <div class="stack">
      <div class="card profile-card">${avatar(u, 'xl')}<div><h2 style="margin:0">${esc(u.name)}</h2><div class="muted">${esc(u.email)}</div><div class="row" style="margin-top:6px">${roleChip(roleOf(u), u)}${u.vehicle ? `<span class="chip">${icon('truck')} ${esc(u.vehicle)}</span>` : ''}</div></div></div>
      <form class="card stack" id="pf"><h2>Mis datos</h2>
        <div class="grid g2"><label class="f">Nombre<input name="name" required value="${esc(u.name)}" /></label><label class="f">Teléfono<input name="phone" type="tel" value="${esc(u.phone)}" /></label></div>
        <label class="f">Correo<input value="${esc(u.email)}" disabled /><small class="muted">Para cambiar tu correo o rol, pídeselo a un administrador.</small></label>
        <div><button class="btn primary">Guardar</button></div></form>
      <form class="card stack" id="pw"><h2>Cambiar contraseña</h2>
        ${pwdField('current', 'Contraseña actual', { auto: 'current-password', min: 0 })}
        <div class="grid g2">${pwdField('password', 'Nueva contraseña', { meter: true })}${pwdField('confirm', 'Repite la nueva')}</div>
        <div><button class="btn primary">Actualizar contraseña</button></div></form>
      ${u.role === 'repartidor' || u.can_deliver ? `<div class="card stack"><h2>🏠 Mi domicilio</h2><small class="muted">Si la oficina lo elige, tus rutas salen de tu casa y te tocan las entregas más cercanas a ella.</small>
        <div>${u.home_lat != null ? `<span class="chip ok">Registrado</span>${u.home_address ? ' <small class="muted">' + esc(u.home_address) + '</small>' : ''}` : '<span class="chip warn">Sin registrar</span>'}</div>
        <button type="button" class="btn" id="homeGps">📍 Estoy en mi casa: guardar esta ubicación</button>${u.home_lat != null ? '<button type="button" class="btn sm ghost" id="homeDel">Quitar</button>' : ''}</div>` : ''}
      ${u.role !== 'admin' ? '<div class="card stack" id="myDocs"><h2>Mis documentos</h2><p class="muted" style="margin:0">Cargando…</p></div>' : ''}
    </div>
    <div class="stack">
      <div class="card stack"><h2>Apariencia</h2>
        <div class="pill-tabs" id="thm">${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([k, l]) => `<button data-th="${k}" class="${th === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="card stack"><h2>Aplicación</h2>
        <p class="muted" style="margin:0">Instálala en tu teléfono o computadora para abrirla como una app, incluso sin señal.</p>
        <button class="btn" id="inst">${icon('download')} Instalar app</button>
        <small class="muted">En iPhone: botón Compartir → “Agregar a pantalla de inicio”.</small>
        <small class="muted">Último acceso: ${ago(u.last_login)}</small></div>
      <button class="btn bad lg block" id="out">${icon('logout')} Cerrar sesión</button>
    </div>
  </div>`;
  wirePwd(v);
  if ($('#myDocs')) myDocuments($('#myDocs'), u);
  $('#homeGps')?.addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true; b.textContent = 'Obteniendo ubicación…';
    const p = await getPosition(15000);
    if (!p) { b.disabled = false; b.textContent = '📍 Estoy en mi casa: guardar esta ubicación'; return toast('No se obtuvo el GPS: activa la ubicación', 'bad'); }
    if ((p.acc || p.accuracy || 0) > 150) toast(`Ubicación poco precisa (±${Math.round(p.acc || p.accuracy)} m); se guardó de todos modos`, '');
    try { await PUT('/api/me/home', { lat: p.lat, lng: p.lng }); toast('Domicilio guardado', 'ok'); render(); } catch (er) { toast(er.message, 'bad'); b.disabled = false; }
  });
  $('#homeDel')?.addEventListener('click', async () => { if (!(await confirmDlg('¿Quitar tu domicilio?'))) return; await PUT('/api/me/home', { clear: true }).catch((e) => toast(e.message, 'bad')); render(); });
  $('#pf').onsubmit = async (e) => {
    e.preventDefault();
    try { const r = await PUT('/api/me', Object.fromEntries(new FormData(e.target))); store.user = { ...store.user, ...r }; toast('Datos guardados', 'ok'); render(); }
    catch (err) { toast(err.message, 'bad'); }
  };
  $('#pw').onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.password.value !== f.confirm.value) return toast('Las contraseñas no coinciden', 'bad');
    try {
      const r = await POST('/api/me/password', { current: f.current.value, password: f.password.value });
      store.token = r.token; store.user = r.user;
      f.reset(); toast('Contraseña actualizada. Tus otras sesiones se cerraron.', 'ok');
    } catch (err) { toast(err.message, 'bad'); }
  };
  $$('#thm button').forEach((b) => (b.onclick = () => { theme.set(b.dataset.th); $$('#thm button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#inst').onclick = async () => {
    if (installPrompt) { installPrompt.prompt(); installPrompt = null; }
    else toast('Usa el menú del navegador → “Instalar app” o “Agregar a pantalla de inicio”.');
  };
  $('#out').onclick = logout;
}

// ================= Mapa en vivo (posición + recorrido GPS) =================
let liveTimer = null;
async function viewLive(v) {
  v.innerHTML = topbar('Mapa en vivo', '<small class="muted">Actualiza cada 15 s</small>', 'Ubicación GPS de cada repartidor y su recorrido del día.') +
    `<div class="grid g-main"><div class="card"><div id="lmap" class="map tall"></div></div><div class="card" id="llist"></div></div>`;
  const map = makeMap($('#lmap'));
  L.marker(depotLatLng(), { icon: depotIcon() }).addTo(map);
  const layer = L.layerGroup().addTo(map);
  const trailLayer = L.layerGroup().addTo(map);
  let first = true;
  let selected = null;
  let trailInfo = null;
  async function drawTrail(fit) {
    trailLayer.clearLayers();
    if (!selected) { trailInfo = null; return; }
    const t = await GET('/api/tracking/trail/' + selected);
    trailInfo = t;
    drawRoute(map, t.stops, '#e5612a', { depot: false, fit: false, into: L.layerGroup().addTo(trailLayer), onEdit: () => drawTrail(false) });
    const pts = t.points.map((p) => [p.lat, p.lng]);
    if (pts.length > 1) L.polyline(pts, { color: '#1d5a96', weight: 5, opacity: 0.85 }).addTo(trailLayer);
    if (pts.length) L.circleMarker(pts[0], { radius: 6, color: '#1d5a96', fillColor: '#fff', fillOpacity: 1 }).addTo(trailLayer).bindPopup('Inicio del recorrido');
    const all = [...pts, ...t.stops.filter((s) => s.lat != null).map((s) => [s.lat, s.lng])];
    if (fit && all.length) map.fitBounds(all, { padding: [40, 40], maxZoom: 15 });
  }
  async function tick(fit) {
    if (!$('#lmap')) { clearInterval(liveTimer); return; }
    const ds = await GET('/api/tracking/drivers');
    layer.clearLayers();
    const pts = [];
    for (const d of ds) if (d.last_lat) {
      L.marker([d.last_lat, d.last_lng], { icon: truckIcon(), zIndexOffset: 1000 }).addTo(layer).bindPopup(`<b>${esc(d.name)}</b><br>${d.delivered} entregados · ${d.pending} pendientes<br>${ago(d.last_seen)}`).on('click', () => select(d.id));
      pts.push([d.last_lat, d.last_lng]);
    }
    if (first && pts.length && !selected) { map.fitBounds([...pts, depotLatLng()], { padding: [40, 40], maxZoom: 14 }); first = false; }
    const editing = (map._popup && map._popup.isOpen && map._popup.isOpen()) || document.querySelector('#lmap .leaflet-marker-draggable') || map.getContainer().style.cursor === 'crosshair';
    if (selected && (!editing || fit)) await drawTrail(fit);
    $('#llist').innerHTML = `<h2>Repartidores</h2><p class="muted" style="margin-top:-6px"><small>Toca uno para ver su recorrido de hoy.</small></p>` + ds.map((d) => {
      const mins = d.last_seen ? (Date.now() - Date.parse(d.last_seen.replace(' ', 'T') + 'Z')) / 60000 : null;
      const st = mins == null ? ['Sin señal', ''] : mins < 5 ? ['En línea', 'ok'] : mins < 30 ? [`Hace ${Math.round(mins)} min`, 'warn'] : ['Desconectado', 'off'];
      const sel = selected === d.id;
      return `<button class="live-row ${sel ? 'on' : ''}" data-d="${d.id}">${avatar(d)}<span class="grow"><b>${esc(d.name)}</b><small class="muted">${esc(d.vehicle || '')} · ${d.delivered} ✓ · ${d.pending} pend.</small>
        ${sel && trailInfo ? `<small>${icon('route')} ${fmtN(trailInfo.km, 1)} km recorridos · ${trailInfo.points.length} puntos GPS</small>` : ''}</span><span class="chip ${st[1]}">${st[0]}</span></button>`;
    }).join('') + (selected ? '<button class="btn sm block" id="clrTrail" style="margin-top:10px">Ver todos</button>' : '');
    $$('[data-d]', $('#llist')).forEach((b) => (b.onclick = () => select(Number(b.dataset.d))));
    $('#clrTrail')?.addEventListener('click', () => select(null));
  }
  async function select(id) { selected = selected === id ? null : id; await tick(true); if (!selected && pts0()) map.fitBounds([...pts0(), depotLatLng()], { padding: [40, 40], maxZoom: 14 }); }
  const pts0 = () => { const a = []; layer.eachLayer((l) => l.getLatLng && a.push(l.getLatLng())); return a.length ? a : null; };
  await tick();
  clearInterval(liveTimer);
  liveTimer = setInterval(() => tick(false), 15000);
}

// ================= Configuración =================
const TPL_VARS = ['{cliente}', '{guia}', '{serie}', '{telnor}', '{empresa}', '{fecha}', '{eta}', '{repartidor}', '{minutos}', '{recibio}', '{fecha_entrega}', '{motivo}', '{link}', '{pdf}'];

async function viewSettings(v) {
  const tab = new URLSearchParams(location.hash.split('?')[1] || '').get('tab') || 'general';
  const [s, it] = await Promise.all([GET('/api/settings'), GET('/api/integrations')]);
  const tabs = [['general', 'General', 'cog'], ['entrega', 'Entrega y evidencia', 'sign'], ['notif', 'Notificaciones', 'chat'], ['inbox', 'Inbox WhatsApp', 'chat'], ['sheets', 'Google Sheets', 'sheet'], ['maps', 'Google Maps', 'route'], ['firma', 'Firma electrónica', 'sign']];
  v.innerHTML = topbar('Configuración') + `<div class="tabs">${tabs.map(([k, l, i]) => `<a href="#/settings?tab=${k}" class="${k === tab ? 'on' : ''}">${icon(i)} ${l}</a>`).join('')}</div><div id="stab"></div>`;
  const box = $('#stab');
  const saveInt = async (body, msg = 'Guardado') => { try { const r = await PUT('/api/integrations', body); Object.assign(it, r); toast(msg, 'ok'); return r; } catch (e) { toast(e.message, 'bad'); throw e; } };
  const test = async (channel, to, btn) => {
    btn.disabled = true;
    try { const r = await POST('/api/integrations/test', { channel, to }); toast(r.detail, 'ok'); } catch (e) { toast(e.message, 'bad'); } finally { btn.disabled = false; }
  };

  if (tab === 'general') {
    box.innerHTML = `<div class="grid g2"><form class="card stack" id="sf">
      <label class="f">Nombre de la empresa<input name="company_name" value="${esc(s.company_name)}" /></label>
      <label class="f">Nombre del almacén<input name="depot_name" value="${esc(s.depot_name)}" /></label>
      <div class="grid g2"><label class="f">Latitud almacén<input name="depot_lat" value="${esc(s.depot_lat)}" /></label><label class="f">Longitud almacén<input name="depot_lng" value="${esc(s.depot_lng)}" /></label></div>
      <h3>Parámetros de ruteo</h3>
      <div class="grid g2"><label class="f">Velocidad promedio (km/h)<input type="number" name="avg_speed_kmh" value="${esc(s.avg_speed_kmh)}" /></label><label class="f">Tiempo por parada (min)<input type="number" name="service_minutes" value="${esc(s.service_minutes)}" /></label></div>
      <div class="grid g2"><label class="f">Factor de calle (×línea recta)<input type="number" step="0.05" name="road_factor" value="${esc(s.road_factor)}" /></label><label class="f">Hora de salida por defecto<input type="time" name="start_time" value="${esc(s.start_time)}" /></label></div>
      <button class="btn primary">Guardar</button></form>
      <div class="card"><h2>Ubicación del almacén</h2><p class="muted">Toca el mapa para moverlo.</p><div id="smap" class="map"></div></div></div>`;
    const f = $('#sf');
    const map = makeMap($('#smap'), [Number(s.depot_lat), Number(s.depot_lng)], 13);
    const mk = L.marker([Number(s.depot_lat), Number(s.depot_lng)], { icon: depotIcon(), draggable: true }).addTo(map);
    const set = (ll) => { f.depot_lat.value = ll.lat.toFixed(6); f.depot_lng.value = ll.lng.toFixed(6); mk.setLatLng(ll); };
    map.on('click', (e) => set(e.latlng));
    mk.on('dragend', () => set(mk.getLatLng()));
    f.onsubmit = async (e) => { e.preventDefault(); SETTINGS = await PUT('/api/settings', Object.fromEntries(new FormData(f))); toast('Configuración guardada', 'ok'); };
  }

  if (tab === 'entrega') {
    box.innerHTML = `<form class="card stack" id="ef" style="max-width:760px">
      <h2>Evidencia de recepción</h2>
      <label class="switch"><input type="checkbox" name="require_signature" ${s.require_signature === '1' ? 'checked' : ''} /><span></span><div><b>Firma obligatoria</b><br><small class="muted">Quien recibe firma en la pantalla del teléfono o en el mostrador.</small></div></label>
      <label class="switch"><input type="checkbox" name="require_photo" ${s.require_photo === '1' ? 'checked' : ''} /><span></span><div><b>Fotografía obligatoria</b><br><small class="muted">Foto del paquete entregado con fecha y hora impresas.</small></div></label>
      <label class="switch"><input type="checkbox" name="require_photo_facade" ${s.require_photo_facade !== '0' ? 'checked' : ''} /><span></span><div><b>Foto de la fachada obligatoria</b><br><small class="muted">En ruta, el repartidor fotografía la fachada del domicilio donde entregó.</small></div></label>
      <label class="switch"><input type="checkbox" name="require_client_confirm" ${s.require_client_confirm !== '0' ? 'checked' : ''} /><span></span><div><b>Confirmar cliente con su número Telnor</b><br><small class="muted">Al entregar, el repartidor escribe los últimos 4 dígitos del número Telnor que le dice el cliente. Si coinciden, la entrega se registra aunque no haya GPS o el pin esté lejos.</small></div></label>
      <h2 style="margin-top:8px">Intentos y jornada</h2>
      <div class="grid g2"><label class="f">Distancia máxima al domicilio para registrar un fallo (m)<input type="number" name="fail_geofence_m" min="50" max="5000" value="${esc(s.fail_geofence_m || '300')}" /><small class="muted">"Cliente ausente", "Rechazado" u "Otro" solo se registran en el domicilio. Con pin aproximado se permiten hasta 2 km.</small></label>
      <label class="f">Visitas sin entregar para pasar a Seguimiento<input type="number" name="followup_visits" min="0" max="10" value="${esc(s.followup_visits || '3')}" /><small class="muted">Al llegar a este número de visitas el pedido sale de planificación hasta que la oficina verifique cliente y datos. 0 = desactivado.</small></label>
      <label class="f">Tiempo máximo sugerido por ruta (horas)<input type="number" name="workday_h" min="4" max="14" step="0.5" value="${(Number(s.workday_minutes) || 540) / 60}" /><small class="muted">Las rutas que pasen de esto se marcan en rojo al asignar.</small></label></div>
      <h2 style="margin-top:8px">Navegación del repartidor</h2>
      <label class="f">Servidor de rutas (OSRM)<input name="osrm_url" value="${esc(s.osrm_url)}" placeholder="https://router.project-osrm.org" />
        <small class="muted">Traza el camino por calles e indicaciones paso a paso. El servidor público de demostración sirve para pruebas; para producción usa uno propio. Déjalo vacío para usar línea recta.</small></label>
      <div><button class="btn primary">Guardar</button></div></form>`;
    $('#ef').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      SETTINGS = await PUT('/api/settings', { require_signature: f.require_signature.checked ? '1' : '0', require_photo: f.require_photo.checked ? '1' : '0', require_photo_facade: f.require_photo_facade.checked ? '1' : '0', require_client_confirm: f.require_client_confirm.checked ? '1' : '0', osrm_url: f.osrm_url.value.trim(), fail_geofence_m: f.fail_geofence_m.value, followup_visits: String(Math.max(0, Number(f.followup_visits.value) || 0)), workday_minutes: String(Math.round(Number(f.workday_h.value || 9) * 60)) });
      toast('Guardado', 'ok');
    };
  }

  if (tab === 'notif') {
    let mx = {};
    try { mx = JSON.parse(it.notif_matrix || '{}'); } catch {}
    const prov = (k) => it[k] || 'simulacion';
    const pdfDraw = () => {
      const b = $('#pdfBox'); if (!b) return;
      b.innerHTML = `<small class="muted">Al registrar una entrega, el cliente lo recibe: por correo como archivo adjunto y por SMS o WhatsApp como enlace (usa <code>{pdf}</code> en el texto para ponerlo donde quieras; si no, va al final).</small>
        <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">${SETTINGS.delivery_pdf ? `<a class="btn sm" target="_blank" rel="noopener" href="/uploads/${esc(SETTINGS.delivery_pdf)}">📄 ${esc(SETTINGS.delivery_pdf_name || 'Documento')}.pdf</a><button type="button" class="btn sm bad" id="pdfDel">Quitar</button>` : '<small class="muted">Sin PDF anexo.</small>'}
        <label class="btn sm primary">${SETTINGS.delivery_pdf ? 'Cambiar PDF' : 'Subir PDF'}<input type="file" accept="application/pdf,.pdf" id="pdfFile" hidden /></label></div>`;
      $('#pdfFile', b).onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        if (f.size > 8 * 1024 * 1024) return toast('El PDF pasa de 8 MB', 'bad');
        const data = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(f); });
        try { const r = await POST('/api/settings/delivery-pdf', { pdf: String(data).replace(/^data:[^;]*;/, 'data:application/pdf;'), name: f.name }); Object.assign(SETTINGS, r); toast('PDF guardado: se anexará a los avisos de entrega', 'ok'); pdfDraw(); }
        catch (er) { toast(er.message, 'bad'); }
      };
      $('#pdfDel', b)?.addEventListener('click', async () => { if (!(await confirmDlg('¿Quitar el PDF de los avisos de entrega?'))) return; try { await api('DELETE', '/api/settings/delivery-pdf'); SETTINGS.delivery_pdf = ''; SETTINGS.delivery_pdf_name = ''; toast('PDF quitado', 'ok'); pdfDraw(); } catch (er) { toast(er.message, 'bad'); } });
    };
    setTimeout(pdfDraw, 0);
    box.innerHTML = `<form id="nf" class="stack">
      <div class="card stack">
        <label class="switch"><input type="checkbox" name="notif_enabled" ${it.notif_enabled === '1' ? 'checked' : ''} /><span></span><div><b>Avisos automáticos activados</b><br><small class="muted">Se envían al registrar el pedido, al cargarlo en la camioneta, cuando el repartidor va en camino, al entregar y si no se pudo entregar.</small></div></label>
        <label class="switch"><input type="checkbox" name="drv_phone_today" ${it.notif_driver_phone_date === 'siempre' || it.notif_driver_phone_date === today() ? 'checked' : ''} /><span></span><div><b>SMS y WhatsApp desde el teléfono del repartidor</b><br><small class="muted">El servidor no manda SMS ni WhatsApp automáticos; la app del repartidor le propone mandarlos desde su celular, con el texto escrito, al ir a cada parada y al registrar la entrega. El correo sigue saliendo.</small></div></label>
        <div class="grid g2"><label class="f">URL pública de la app<input name="public_url" value="${esc(it.public_url)}" placeholder="${esc(location.origin)}" />
          <small class="muted">Se usa en los enlaces de rastreo y comprobante que recibe el cliente. Debe ser accesible desde internet (https).</small></label>
          <label class="f">Código de país para teléfonos<input name="phone_country" value="${esc(it.phone_country)}" inputmode="numeric" /><small class="muted">52 = México. Los teléfonos de 10 dígitos se completan con este código.</small></label></div>
        <fieldset class="test-mode"><legend>${icon('shield')} Modo de prueba</legend>
          <small class="muted">Mientras haya un teléfono o correo aquí, <b>ningún cliente recibe mensajes</b>: todos los avisos llegan a estos datos, con la nota de a quién iban. Bórralos para empezar a avisar a los clientes reales.</small>
          <div class="grid g2"><label class="f">Teléfono de prueba (SMS y WhatsApp)<input name="notif_test_to" value="${esc(it.notif_test_to)}" inputmode="tel" placeholder="10 dígitos" /></label>
          <label class="f">Correo de prueba<input name="notif_test_email" type="email" value="${esc(it.notif_test_email)}" /></label></div></fieldset>
      </div>
      <div class="card"><h2>¿Qué aviso sale por cada canal?</h2><div class="table-wrap"><table class="mx"><thead><tr><th>Momento</th>${Object.entries(CH_LABEL).map(([k, l]) => `<th class="c">${l}</th>`).join('')}</tr></thead><tbody>
        ${Object.entries(EVENT_LABEL).map(([ev, l]) => `<tr><td>${l}</td>${Object.keys(CH_LABEL).map((ch) => `<td class="c"><input type="checkbox" data-mx="${ev}.${ch}" ${Number(mx[ev]?.[ch]) ? 'checked' : ''} aria-label="${l} por ${CH_LABEL[ch]}" /></td>`).join('')}</tr>`).join('')}
      </tbody></table></div><small class="muted">Cada cliente puede además desactivar canales en su ficha.</small></div>
      <div class="card stack"><h2>Textos de los mensajes</h2>
        <small class="muted">Variables: ${TPL_VARS.map((x) => `<code>${x}</code>`).join(' ')}</small>
        ${Object.entries(EVENT_LABEL).map(([ev, l]) => `<label class="f">${l}<textarea name="tpl_${ev}" rows="2">${esc(it['tpl_' + ev])}</textarea><small class="muted" data-len="tpl_${ev}"></small></label>`).join('')}
        <fieldset><legend>${icon('download')} PDF anexo al aviso de entrega</legend><div id="pdfBox"></div></fieldset>
      </div>
      <div class="grid g3 prov">
        <div class="card stack"><h2>${icon('phone')} SMS</h2>
          <label class="f">Proveedor<select name="sms_provider"><option value="simulacion">Simulación (no envía)</option><option value="android">Mi teléfono Android (SMS Gateway)</option><option value="twilio">Twilio</option></select></label>
          <div data-show="sms_provider=android" class="stack">
            <div class="qr-row"><img id="smsQr" alt="QR para descargar SMS Gateway" /><small>1. Escanea con el <b>teléfono Android</b> que enviará los SMS para descargar e instalar <b>SMS Gateway for Android</b> (código abierto).<br>2. Ábrela, concede permiso de SMS y activa <b>Cloud server</b>.<br>3. Copia aquí el <b>usuario</b> y la <b>contraseña</b> que muestra la app.</small></div>
            <label class="f">Tope de SMS por teléfono al día<input name="sms_daily_cap_per_device" inputmode="numeric" value="${esc(it.sms_daily_cap_per_device || '300')}" /></label>
            <fieldset class="ch-line"><legend>Línea 1</legend>
            <label class="f">Nombre<input name="sms_android_name" value="${esc(it.sms_android_name || '')}" placeholder="Ej. MAXON FreedomPop" /></label>
            <label class="f">Modo<select name="sms_android_mode"><option value="cloud">Nube (el teléfono solo necesita internet)</option><option value="local">Red local (IP del teléfono)</option></select></label>
            <label class="f" data-show="sms_android_mode=local">Dirección del teléfono<input name="sms_android_url" value="${esc(it.sms_android_url)}" placeholder="http://192.168.1.50:8080" /></label>
            <div class="grid g2"><label class="f">Usuario<input name="sms_android_user" value="${esc(it.sms_android_user)}" autocomplete="off" /></label>
            <label class="f">Contraseña<input name="sms_android_pass" type="password" value="${esc(it.sms_android_pass)}" autocomplete="new-password" /></label></div></fieldset>
            ${[2, 3].map((i) => `<fieldset class="ch-line"><legend><label class="row" style="gap:6px"><input type="checkbox" name="sms${i}_enabled" ${it[`sms${i}_enabled`] === '1' ? 'checked' : ''} /> Línea ${i}</label></legend>
              <div data-line="sms${i}" class="stack">
              <label class="f">Nombre<input name="sms${i}_name" value="${esc(it[`sms${i}_name`] || '')}" placeholder="Ej. Telcel 664…" /></label>
              <label class="f">Modo<select name="sms${i}_mode"><option value="cloud">Nube</option><option value="local">Red local</option></select></label>
              <label class="f" data-show="sms${i}_mode=local">Dirección del teléfono<input name="sms${i}_url" value="${esc(it[`sms${i}_url`] || '')}" placeholder="http://192.168.1.51:8080" /></label>
              <div class="grid g2"><label class="f">Usuario<input name="sms${i}_user" value="${esc(it[`sms${i}_user`] || '')}" autocomplete="off" /></label>
              <label class="f">Contraseña<input name="sms${i}_pass" type="password" value="${esc(it[`sms${i}_pass`] || '')}" autocomplete="new-password" /></label></div></div></fieldset>`).join('')}
            <small class="muted">Cada línea es un teléfono (o una cuenta) de SMS Gateway con su chip. El servidor reparte los SMS entre los teléfonos conectados, el que lleva menos primero, sin pasar el tope. También puedes agregar teléfonos a la Línea 1 entrando en SMS Gateway con el mismo usuario y contraseña.</small>
            <small class="muted">Los SMS salen del chip del teléfono con la tarifa de tu plan. Mantenlo cargando y con la app abierta en segundo plano.</small></div>
          <div data-show="sms_provider=twilio" class="stack">
            <label class="f">Account SID<input name="twilio_sid" value="${esc(it.twilio_sid)}" autocomplete="off" /></label>
            <label class="f">Auth token<input name="twilio_token" type="password" value="${esc(it.twilio_token)}" autocomplete="new-password" /></label>
            <label class="f">Número remitente<input name="twilio_from" value="${esc(it.twilio_from)}" placeholder="+1555…" /></label></div>
          <div class="row"><input class="grow" placeholder="Tel. de prueba" data-to="sms" /><button type="button" class="btn sm" data-test="sms">Probar</button></div></div>
        <div class="card stack"><h2>${icon('chat')} WhatsApp</h2>
          <label class="f">Proveedor<select name="wa_provider"><option value="simulacion">Simulación (no envía)</option><option value="qr">Mi número de WhatsApp (QR)</option><option value="meta">WhatsApp Cloud API (Meta)</option><option value="twilio">Twilio WhatsApp</option></select></label>
          <div data-show="wa_provider=qr" class="stack">
            <label class="f">Tope de mensajes por número al día<input name="wa_daily_cap" inputmode="numeric" value="${esc(it.wa_daily_cap || '200')}" /></label>
            ${[1, 2, 3].map((i) => `<fieldset class="ch-line"><legend>${i === 1 ? 'Número 1' : `<label class="row" style="gap:6px"><input type="checkbox" name="wa${i}_enabled" ${it[`wa${i}_enabled`] === '1' ? 'checked' : ''} /> Número ${i}</label>`}</legend>
              <div data-line="wa${i}" class="stack"><label class="f">Nombre<input name="wa${i}_name" value="${esc(it[`wa${i}_name`] || '')}" placeholder="Ej. WhatsApp oficina Tijuana" /></label>
              <div class="wa-box" data-wabox="${i}"></div></div></fieldset>`).join('')}
            <small class="warn-note">${icon('info')} Conexión no oficial (como WhatsApp Web). Usa un número dedicado al negocio y envía solo avisos que el cliente espera: WhatsApp puede restringir números que mandan mensajes masivos.</small></div>
          <div data-show="wa_provider=meta" class="stack">
            <label class="f">Token de acceso<input name="wa_token" type="password" value="${esc(it.wa_token)}" autocomplete="new-password" /></label>
            <label class="f">Phone number ID<input name="wa_phone_id" value="${esc(it.wa_phone_id)}" /></label></div>
          <div data-show="wa_provider=twilio" class="stack">
            <small class="muted">Usa el SID y token de la tarjeta SMS.</small>
            <label class="f">Número WhatsApp remitente<input name="twilio_wa_from" value="${esc(it.twilio_wa_from)}" placeholder="whatsapp:+1415…" /></label></div>
          <small class="muted" data-show="wa_provider=meta">WhatsApp Cloud API solo permite mensajes libres si el cliente escribió en las últimas 24 h; fuera de esa ventana Meta exige plantillas aprobadas.</small>
          <div class="row"><input class="grow" placeholder="Tel. de prueba" data-to="whatsapp" /><button type="button" class="btn sm" data-test="whatsapp">Probar</button></div></div>
        <div class="card stack"><h2>${icon('mail')} Correo</h2>
          <label class="f">Proveedor<select name="email_provider"><option value="simulacion">Simulación (no envía)</option><option value="smtp">SMTP (Gmail, Outlook, propio…)</option></select></label>
          <div data-show="email_provider=smtp" class="stack">
            <div class="grid g2"><label class="f">Servidor<input name="smtp_host" value="${esc(it.smtp_host)}" placeholder="smtp.gmail.com" /></label><label class="f">Puerto<input name="smtp_port" value="${esc(it.smtp_port)}" inputmode="numeric" /></label></div>
            <label class="row"><input type="checkbox" name="smtp_secure" ${it.smtp_secure === '1' ? 'checked' : ''} /> Conexión SSL directa (puerto 465)</label>
            <label class="f">Usuario<input name="smtp_user" value="${esc(it.smtp_user)}" autocomplete="off" /></label>
            <label class="f">Contraseña / clave de app<input name="smtp_pass" type="password" value="${esc(it.smtp_pass)}" autocomplete="new-password" /></label>
            <label class="f">Remitente<input name="smtp_from" value="${esc(it.smtp_from)}" placeholder="Sovime Mensajería &lt;avisos@tuempresa.com&gt;" /></label></div>
          <div class="row"><input class="grow" placeholder="Correo de prueba" data-to="email" /><button type="button" class="btn sm" data-test="email">Probar</button></div></div>
      </div>
      <div class="savebar"><span class="muted">Guarda antes de probar un canal.</span><button class="btn primary">Guardar notificaciones</button></div>
    </form>`;
    const f = $('#nf');
    for (const k of ['sms_provider', 'wa_provider', 'email_provider']) f[k].value = prov(k);
    f.sms_android_mode.value = it.sms_android_mode || 'cloud';
    GET('/api/qr/smsgate').then((r) => { const im = $('#smsQr'); if (im) im.src = r.qr; }).catch(() => {});
    let waTimer = null;
    const waDraw = (action, slot) => (slot ? [Number(slot)] : [1, 2, 3]).forEach((i) => waDraw1(i, slot ? action : null));
    const waDraw1 = async (slot, action) => {
      const box = $(`[data-wabox="${slot}"]`);
      if (!$('[data-wabox]')) return clearInterval(waTimer);
      if (!box || box.closest('[data-line]')?.hidden) return;
      let st;
      try { st = action ? await POST(`/api/whatsapp/${action}?slot=${slot}`, { slot }) : await GET(`/api/whatsapp/status?slot=${slot}`); } catch (e) { toast(e.message, 'bad'); return; }
      const label = { conectado: ['Conectado', 'ok'], esperando_qr: ['Esperando escaneo', 'warn'], conectando: ['Conectando…', 'warn'], desconectado: ['Sin vincular', 'off'] }[st.status] || [st.status, ''];
      box.innerHTML = `<div class="row between"><b>Estado</b><span class="chip ${label[1]}">${label[0]}</span></div>
        ${st.status === 'conectado' ? `<div class="wa-me">${icon('chat')}<div><b>${esc(st.me?.number || '')}</b><br><small class="muted">${esc(st.me?.name || '')}${st.since ? ' · vinculado ' + fmtDT(st.since.replace('T', ' ').slice(0, 19)) : ''}</small></div></div>
          <button type="button" class="btn sm bad" data-wa="logout">Desvincular</button>` :
        st.qr ? `<img class="wa-qr" src="${st.qr}" alt="Código QR de WhatsApp" /><ol class="steps-list"><li>Abre WhatsApp en el teléfono del negocio.</li><li>Toca <b>⋮ / Configuración → Dispositivos vinculados → Vincular un dispositivo</b>.</li><li>Escanea este código. Se renueva solo cada pocos segundos.</li></ol>` :
        st.status === 'conectando' ? '<p class="muted">Preparando el código QR…</p>' :
        `<button type="button" class="btn primary" data-wa="connect">${icon('scan')} Mostrar QR para vincular</button>`}
        ${st.error && st.status !== 'conectado' ? `<small style="color:var(--bad)">${esc(st.error)}</small>` : ''}`;
      $$('[data-wa]', box).forEach((b) => (b.onclick = async () => {
        if (b.dataset.wa === 'logout' && !(await confirmDlg('¿Desvincular este número? Los avisos por WhatsApp dejarán de salir hasta que vuelvas a escanear el QR.'))) return;
        b.disabled = true; waDraw(b.dataset.wa, slot);
      }));
    };
    waDraw();
    waTimer = setInterval(() => { if (!$('[data-wabox]')) return clearInterval(waTimer); if (f.wa_provider.value === 'qr') waDraw(); }, 2500);
    // líneas 2 y 3: se muestran solo si están activadas
    const lines = () => { $$('[data-line]', f).forEach((d) => { const k = d.dataset.line; const cb = f[k.replace(/^(sms|wa)(\d)$/, '$1$2_enabled')]; d.hidden = cb ? !cb.checked : false; }); };
    lines(); f.addEventListener('change', lines);
    for (const i of [2, 3]) if (f[`sms${i}_mode`]) f[`sms${i}_mode`].value = it[`sms${i}_mode`] || 'cloud';
    const showHide = () => $$('[data-show]', f).forEach((d) => { const [k, val] = d.dataset.show.split('='); d.hidden = f[k].value !== val; });
    showHide();
    f.addEventListener('change', showHide);
    const lens = () => $$('[data-len]', f).forEach((el) => { const n = f[el.dataset.len].value.length; el.textContent = `${n} caracteres${n > 160 ? ' · el SMS se enviará en ' + Math.ceil(n / 153) + ' partes' : ''}`; });
    f.addEventListener('input', lens); lens();
    $$('[data-test]', f).forEach((b) => (b.onclick = () => test(b.dataset.test, $(`[data-to="${b.dataset.test}"]`, f).value, b)));
    f.onsubmit = async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(f));
      body.notif_enabled = f.notif_enabled.checked ? '1' : '0';
      body.notif_driver_phone_date = f.drv_phone_today.checked ? 'siempre' : '';
      delete body.drv_phone_today;
      body.smtp_secure = f.smtp_secure.checked ? '1' : '0';
      for (const k of ['sms2_enabled', 'sms3_enabled', 'wa2_enabled', 'wa3_enabled']) if (f[k]) body[k] = f[k].checked ? '1' : '0';
      const m2 = {};
      $$('[data-mx]', f).forEach((c) => { const [ev, ch] = c.dataset.mx.split('.'); (m2[ev] ||= {})[ch] = c.checked ? 1 : 0; });
      body.notif_matrix = m2;
      await saveInt(body, 'Notificaciones guardadas');
      SETTINGS.phone_country = body.phone_country;
    };
  }

  if (tab === 'firma') {
    box.innerHTML = `<div class="card stack" style="max-width:760px"><h2 style="margin:0">${icon('sign')} Contratos con firma electrónica</h2>
      <p class="muted" style="margin:0">Cada contrato se firma desde el celular con código de verificación (OTP) por SMS o correo, selfie, INE, Constancia de Situación Fiscal y póliza de seguro, y queda registrada la IP, ubicación GPS, fecha, hora y dispositivo en el certificado del PDF.</p>
      <form id="psF" class="stack">
        <label class="f">Firma de la contratante en el contrato<input name="contract_company_signer" value="${esc(s.contract_company_signer || '')}" placeholder="C. César Andrés Miranda Valadez" /></label>
        <fieldset><legend>Constancia NOM-151-SCFI-2016</legend>
          <p class="muted" style="margin-top:0">La emite un Prestador de Servicios de Certificación (PSC) acreditado por la Secretaría de Economía. Al firmarse un contrato, la app le envía la huella SHA-256 del PDF y guarda la constancia (folio y archivo) en el expediente. Necesitas un contrato con el PSC y su dirección de API y clave.</p>
          <div class="grid g2"><label class="f">Nombre del PSC<input name="psc_name" value="${esc(it.psc_name || '')}" /></label>
          <label class="f">Dirección de la API (URL)<input name="psc_url" value="${esc(it.psc_url || '')}" placeholder="https://…" /></label></div>
          <label class="f">Clave de la API<input name="psc_api_key" type="password" value="" placeholder="${it.psc_api_key ? esc(it.psc_api_key) + ' (guardada)' : 'Pega aquí la clave del PSC'}" autocomplete="off" /></label>
          <small class="muted">La app envía <span class="mono">{ hash, algorithm: "SHA-256", name, reference }</span> con la clave como <span class="mono">Authorization: Bearer</span> y guarda la respuesta (<span class="mono">folio</span> y <span class="mono">constancia</span>). Si tu PSC usa otro formato, compárteme su documentación y lo adapto.</small></fieldset>
        <label class="f">Correo para derechos ARCO (aviso de privacidad)<input name="privacy_email" type="email" value="${esc(s.privacy_email || '')}" placeholder="privacidad@…" /></label>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary">Guardar</button><button type="button" class="btn" id="psTest">${icon('send')} Enviarme un contrato de prueba</button></div></form></div>`;
    // documentos legales (Anexo A, Aviso de privacidad, Términos): borradores, versiones y publicación
    const LG_ST = { borrador: ['Borrador', 'warn'], vigente: ['Vigente', 'ok'], reemplazado: ['Reemplazado', 'off'] };
    const lg = await GET('/api/legal').catch(() => []);
    box.insertAdjacentHTML('beforeend', `<div class="card stack" style="max-width:760px;margin-top:14px"><h2 style="margin:0">${icon('sheet')} Documentos legales del prestador</h2>
      <p class="muted" style="margin:0">Anexo A (tarifario, con las tarifas de cada persona), Aviso de Privacidad Integral y Términos y Condiciones. Son <b>borradores para revisión de tu abogado</b>: no se muestran a nadie hasta que publiques una versión. Al publicarla, cada prestador la acepta al entrar a la app (con IP, ubicación, dispositivo y huella del texto) y en la firma de su contrato queda incluida en el PDF.</p>
      <div class="table-wrap"><table><tbody>${lg.map((d) => `<tr><td><b>${esc(d.title)}</b> <small class="muted">v${d.version}</small><br><small class="muted">${d.published_at ? 'Publicado ' + fmtDT(d.published_at) + ' · ' : ''}${d.accepted} aceptaciones</small></td><td><span class="chip ${LG_ST[d.status][1]}">${LG_ST[d.status][0]}</span></td>
        <td class="r"><div class="row" style="gap:4px;justify-content:flex-end"><button type="button" class="btn sm" data-lge="${d.id}">${d.status === 'borrador' ? icon('edit') + ' Editar' : 'Ver / nueva versión'}</button>${d.status === 'borrador' ? `<button type="button" class="btn sm primary" data-lgp="${d.id}">Publicar</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div></div>`);
    $$('[data-lge]', box).forEach((b) => (b.onclick = () => {
      const d = lg.find((x) => x.id === Number(b.dataset.lge));
      const m = modal(`${d.title} · v${d.version}`, `<p class="muted" style="margin-top:0">${d.status === 'borrador' ? 'Edita el texto (HTML simple: h1, h2, p, ul/li, strong). Las {{variables}} se llenan con los datos de cada prestador.' : 'Esta versión ya está publicada: al guardar se crea una versión nueva en borrador.'}</p>
        <div class="grid g2"><textarea id="lgTx" style="min-height:52vh;font:12px/1.4 ui-monospace,monospace">${esc(d.html)}</textarea><div id="lgPv" style="max-height:52vh;overflow:auto;border:1px solid var(--border);border-radius:8px;padding:10px 12px;font-size:13px;text-align:justify"></div></div>`,
        { wide: true, footer: '<button class="btn" data-close>Cerrar</button><button class="btn primary" id="lgSave">Guardar</button>' });
      const pv = () => ($('#lgPv', m.el).innerHTML = $('#lgTx', m.el).value);
      $('#lgTx', m.el).oninput = pv; pv();
      $('#lgSave', m.el).onclick = async () => { try { const r2 = await PUT('/api/legal/' + d.id, { html: $('#lgTx', m.el).value }); toast(r2.version ? `Versión ${r2.version} creada en borrador` : 'Guardado', 'ok'); m.close(); render(); } catch (e) { toast(e.message, 'bad'); } };
    }));
    $$('[data-lgp]', box).forEach((b) => (b.onclick = async () => {
      const d = lg.find((x) => x.id === Number(b.dataset.lgp));
      if (!(await confirmDlg(`¿Publicar ${d.title} v${d.version}? Todos los prestadores tendrán que aceptarlo.`))) return;
      try { await POST(`/api/legal/${d.id}/publish`, {}); toast('Publicado', 'ok'); render(); }
      catch (e) {
        if (!/BORRADOR/.test(e.message)) return toast(e.message, 'bad');
        if (!(await confirmDlg(`${e.message}. ¿Publicarlo así de todos modos?`))) return;
        try { await POST(`/api/legal/${d.id}/publish`, { confirm: true }); toast('Publicado', 'ok'); render(); } catch (e2) { toast(e2.message, 'bad'); }
      }
    }));
    $('#psTest', box).onclick = async (e) => { e.currentTarget.disabled = true; try { const r = await POST('/api/contracts/test', {}); toast(r.sent ? `Contrato de prueba ${r.folio} enviado a ${r.to}` : `Contrato de prueba listo (el correo no está configurado): ${r.link}`, 'ok'); } catch (er) { toast(er.message, 'bad'); } e.currentTarget.disabled = false; };
    $('#psF', box).onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        await PUT('/api/settings', { contract_company_signer: f.contract_company_signer.value.trim(), privacy_email: f.privacy_email.value.trim() });
        const body = { psc_name: f.psc_name.value.trim(), psc_url: f.psc_url.value.trim() };
        if (f.psc_api_key.value.trim()) body.psc_api_key = f.psc_api_key.value.trim();
        await saveInt(body);
      } catch (er) { toast(er.message, 'bad'); }
    };
    return;
  }
  if (tab === 'inbox') {
    const c = await GET('/api/inbox/config');
    box.innerHTML = `<div class="grid g2"><form class="card stack" id="ibf">
      <h2>WhatsApp de atención (Evolution API)</h2>
      <p class="muted" style="margin-top:0">Los mensajes que los clientes mandan al WhatsApp de atención llegan al <a href="#/inbox">Inbox</a>, ligados a su cliente y pedido. Usa la misma plataforma Evolution del CRM, con una instancia propia de Sovime.</p>
      <label class="f">URL de Evolution API<input name="evo_url" value="${esc(c.evo_url)}" /><small class="muted">En el servidor: <span class="mono">http://evolution-api:8080</span> (red interna de Docker).</small></label>
      <label class="f">Llave de Evolution API (apikey)<input name="evo_key" type="password" autocomplete="off" value="${esc(c.evo_key)}" placeholder="Pega la llave global de Evolution" /></label>
      <label class="f">Nombre de la instancia<input name="instance" value="${esc(c.instance)}" /><small class="muted">Solo minúsculas y guiones, sin números, y distinto de las empresas del CRM, para que el CRM no conteste estos mensajes.</small></label>
      <h3>Respuestas con IA</h3>
      <label class="switch"><input type="checkbox" name="ai" ${c.ai ? 'checked' : ''} /><span></span><div><b>La IA contesta sola</b><br><small class="muted">Responde el estado del pedido con los datos del sistema (${esc(c.ai_model)}). Lo que no sabe, quejas o cambios los pasa a una persona y se pausa en esa conversación. Cuando alguien de la oficina contesta, la IA también se pausa.</small></div></label>
      <label class="f">Llave de la API de Claude (Anthropic)<input name="ai_key" type="password" autocomplete="off" value="${esc(c.ai_key)}" placeholder="sk-ant-…" /><small class="muted">Se crea en console.anthropic.com → API keys. Cada respuesta cuesta centavos de dólar.</small></label>
      <label class="f">Alerta por cliente sin respuesta (minutos)<input type="number" name="alert_min" min="1" max="240" value="${esc(c.alert_min)}" /><small class="muted">Después de este tiempo la conversación se marca en rojo y la oficina recibe aviso en la app.</small></label>
      <button class="btn primary">Guardar</button></form>
      <div class="card"><h2>Número vinculado</h2><div id="ibxSt"><p class="muted">Revisando…</p></div></div></div>`;
    const f = $('#ibf');
    f.onsubmit = async (e) => {
      e.preventDefault();
      try { await PUT('/api/inbox/config', { evo_url: f.evo_url.value, evo_key: f.evo_key.value, instance: f.instance.value.trim(), ai_key: f.ai_key.value, ai: f.ai.checked, alert_min: f.alert_min.value }); toast('Inbox guardado', 'ok'); draw(); }
      catch (err) { toast(err.message, 'bad'); }
    };
    let qrTimer = null;
    const draw = async (action) => {
      const el = $('#ibxSt');
      if (!el) return clearInterval(qrTimer);
      let st;
      try { st = action ? await POST('/api/inbox/' + action, {}) : await GET('/api/inbox/status'); } catch (err) { el.innerHTML = `<p style="color:var(--bad)">${esc(err.message)}</p>`; return; }
      if (action === 'connect' && st.qr) { el.innerHTML = `<img class="wa-qr" src="${st.qr}" alt="Código QR de WhatsApp" /><ol class="steps-list"><li>Abre WhatsApp en el teléfono de atención (${esc(String(SETTINGS.support_whatsapp || '').replace(/^52(\d{3})(\d{3})(\d{4})$/, '+52 $1 $2 $3'))}).</li><li>Toca <b>⋮ / Configuración → Dispositivos vinculados → Vincular un dispositivo</b>.</li><li>Escanea este código.</li></ol>`; clearInterval(qrTimer); qrTimer = setInterval(async () => { if (!$('#ibxSt')) return clearInterval(qrTimer); const s2 = await GET('/api/inbox/status').catch(() => null); if (s2?.state === 'open') { clearInterval(qrTimer); draw(); } }, 3000); return; }
      const lab = { open: ['Conectado', 'ok'], connecting: ['Conectando…', 'warn'], close: ['Sin vincular', 'off'], sin_instancia: ['Sin instancia', 'off'], sin_configurar: ['Falta la llave', 'off'], error: ['Error', 'off'] }[st.state] || [st.state, ''];
      el.innerHTML = `<div class="row between"><b>Estado</b><span class="chip ${lab[1]}">${lab[0]}</span></div>
        ${st.number ? `<div class="wa-me">${icon('chat')}<div><b>${esc(st.number)}</b><br><small class="muted">${esc(st.profile || '')} · instancia ${esc(st.instance)}</small></div></div>` : ''}
        ${st.error ? `<small style="color:var(--bad)">${esc(st.error)}</small>` : ''}
        <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
          ${st.configured && st.state !== 'open' ? `<button class="btn primary" data-ib="connect">${icon('scan')} ${st.state === 'sin_instancia' ? 'Crear instancia y mostrar QR' : 'Mostrar QR para vincular'}</button>` : ''}
          ${st.state === 'open' ? '<button class="btn" data-ib="connect">Reapuntar webhook</button><button class="btn bad" data-ib="logout">Desvincular</button>' : ''}</div>
        ${!st.ai_key && st.ai ? '<p class="muted" style="margin-top:10px">⚠️ Falta la llave de Claude: mientras tanto la IA no contesta y todo queda para la oficina.</p>' : ''}`;
      $$('[data-ib]', el).forEach((b) => (b.onclick = async () => {
        if (b.dataset.ib === 'logout' && !(await confirmDlg('¿Desvincular el WhatsApp de atención? Los mensajes dejarán de llegar al Inbox hasta que vuelvas a escanear el QR.'))) return;
        b.disabled = true; await draw(b.dataset.ib); if (b.dataset.ib !== 'connect') draw();
      }));
    };
    draw();
  }

  if (tab === 'maps') {
    const draw = async () => {
      const g = await GET('/api/google/status');
      const bar = (a, b) => `<div class="bar" style="height:6px;background:var(--line);border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:${Math.min(100, (a / (b || 1)) * 100)}%;background:${a >= b ? 'var(--bad)' : 'var(--brand)'}"></i></div>`;
      box.innerHTML = `<div class="grid g-main">
        <form class="card stack" id="gmf">
          <h2>${icon('route')} Google Maps</h2>
          <div class="${g.enabled ? 'chip ok' : 'chip'}" style="align-self:flex-start">${g.enabled ? '✅ Conectado: pins y rutas con Google' : g.configured ? 'Clave guardada (desactivada en práctica)' : 'Sin conectar: se usa OpenStreetMap'}</div>
          <label class="f">Clave de API de Google Maps<input name="google_maps_key" value="${esc(it.google_maps_key || '')}" placeholder="AIza…" autocomplete="off" spellcheck="false" />
            <small class="muted">Se guarda solo en el servidor y se muestra oculta. Para quitarla, borra el campo y guarda.</small></label>
          <div class="grid g2">
            ${g.month ? `<div class="f" style="grid-column:1/-1"><b>Uso del mes contra lo gratuito de Google</b> <small class="muted">(al llegar al tope la app sigue con el mapa y motor de rutas propios, sin costo)</small><br><small>${[['geocode', 'Domicilios'], ['elements', 'Tramos de ruta'], ['routes', 'Trazos'], ['tiles', 'Mosaicos del mapa']].map(([k, t]) => `${t}: <b>${fmtN(g.month[k])}</b> de ${fmtN(g.month_caps[k])}`).join(' · ')}</small></div>` : ''}
            <label class="f">Tope diario: domicilios a ubicar<input name="google_daily_geocode" type="number" min="0" value="${esc(it.google_daily_geocode || g.caps.geocode)}" /></label>
            <label class="f">Tope diario: tramos de ruta<input name="google_daily_elements" type="number" min="0" value="${esc(it.google_daily_elements || g.caps.elements)}" /></label>
            <label class="f">Tope diario: trazos y navegación<input name="google_daily_routes" type="number" min="0" value="${esc(it.google_daily_routes || g.caps.routes)}" /></label>
            <label class="f">Tope diario: mosaicos del mapa<input name="google_daily_tiles" type="number" min="0" value="${esc(it.google_daily_tiles || g.caps.tiles)}" /></label>
          </div>
          <label class="switch"><input type="checkbox" name="google_tiles" ${it.google_tiles !== '0' ? 'checked' : ''} /><span></span><div><b>Mapa base de Google</b><br><small class="muted">Los mapas de la app se ven con Google Maps (requiere habilitar <b>Map Tiles API</b>). ${g.tiles_on ? '✅ Activo' : 'Ahora: OpenStreetMap'}</small></div></label>
          <small class="muted">Al llegar al tope, ese día se sigue con OpenStreetMap (gratis). Una ruta de 30 paradas usa unos 900 tramos la primera vez; después se reutilizan por 60 días.</small>
          <div class="stack" style="gap:6px">
            <small>Hoy: <b>${g.today.geocode}</b> de ${g.caps.geocode} domicilios</small>${bar(g.today.geocode, g.caps.geocode)}
            <small>Hoy: <b>${g.today.elements}</b> de ${g.caps.elements} tramos</small>${bar(g.today.elements, g.caps.elements)}
            <small>Hoy: <b>${g.today.routes}</b> de ${g.caps.routes} trazos y navegación</small>${bar(g.today.routes, g.caps.routes)}
            <small>Hoy: <b>${g.today.tiles}</b> de ${g.caps.tiles} mosaicos de mapa</small>${bar(g.today.tiles, g.caps.tiles)}
          </div>
          ${g.last_error ? `<div class="login-err" style="font-weight:600">Último error de Google: ${esc(g.last_error)}</div>` : ''}
          <div class="row"><button class="btn primary">Guardar</button><button type="button" class="btn" id="gmT" ${g.configured ? '' : 'disabled'}>${icon('send')} Probar conexión</button><button type="button" class="btn" id="gmR" ${g.enabled ? '' : 'disabled'} title="Vuelve a buscar con Google los clientes cuyo pin es aproximado (colonia, calle o ciudad)">Re-ubicar pins aproximados</button></div>
        </form>
        <div class="card stack"><h2>Qué mejora</h2>
          <ul class="steps-list">
            <li><b>Pins:</b> al crear o importar clientes se busca primero en Google; el resultado se valida contra su colonia y, si no cuadra, se usa OpenStreetMap como antes.</li>
            <li><b>Diseño de rutas:</b> el orden de las paradas y las horas estimadas usan los tiempos de manejo reales de Google entre cada punto (al asignar, planificar u <b>Optimizar</b>).</li>
            <li><b>Navegación:</b> el repartidor sigue abriendo la app de Google Maps; con pins correctos llega al domicilio correcto.</li>
          </ul>
          <h2>Cómo obtener la clave</h2>
          <ol class="steps-list">
            <li>Entra a <b>console.cloud.google.com</b>, crea un proyecto (p. ej. “Sovime”) y activa la <b>facturación</b>.</li>
            <li>En <b>APIs y servicios → Biblioteca</b> habilita <b>Geocoding API</b>, <b>Routes API</b> y <b>Map Tiles API</b> (mapa base).</li>
            <li>En <b>Credenciales → Crear credenciales → Clave de API</b>. Restríngela: por <b>dirección IP</b> (la de tu servidor) y solo a esas 3 APIs.</li>
            <li>En <b>Facturación → Presupuestos</b> crea una alerta (p. ej. 20 USD al mes).</li>
            <li>Pega la clave aquí, guarda y toca <b>Probar conexión</b>.</li></ol></div></div>`;
      const f = $('#gmf');
      f.onsubmit = async (e) => {
        e.preventDefault();
        await saveInt({ google_maps_key: f.google_maps_key.value.trim(), google_daily_geocode: f.google_daily_geocode.value, google_daily_elements: f.google_daily_elements.value, google_daily_routes: f.google_daily_routes.value, google_daily_tiles: f.google_daily_tiles.value, google_tiles: f.google_tiles.checked ? '1' : '0' }, 'Google Maps guardado');
        SETTINGS = await GET('/api/settings');
        draw();
      };
      $('#gmT').onclick = async (e) => {
        const b = e.currentTarget; b.disabled = true;
        try { const r = await POST('/api/google/test', {}); toast(`Google responde ✅ Ubicó: ${r.geocode.address || 'domicilio de prueba'} (${r.geocode.quality}) · tramo de prueba ${r.leg.km} km / ${r.leg.min} min`, 'ok'); }
        catch (er) { toast(er.message, 'bad'); } finally { draw(); }
      };
      $('#gmR').onclick = async () => {
        if (!(await confirmDlg('Se volverán a buscar con Google los clientes con pin aproximado, poco a poco y respetando el tope diario. Solo se cambia el pin si el nuevo es más preciso. ¿Continuar?'))) return;
        await POST('/api/customers/geocode', { refine: true }); toast('Re-ubicación iniciada en segundo plano', 'ok');
      };
    };
    await draw();
  }

  if (tab === 'sheets') {
    const draw = async () => {
      const stats = Object.fromEntries((it.sheet_stats || []).map((x) => [x.status, x.n]));
      const { script, has_secret } = await GET('/api/integrations/sheets/script');
      box.innerHTML = `<div class="grid g-main">
        <form class="card stack" id="shf">
          <label class="switch"><input type="checkbox" name="sheets_enabled" ${it.sheets_enabled === '1' ? 'checked' : ''} /><span></span><div><b>Registrar cada entrega en Google Sheets</b><br><small class="muted">Al registrar una entrega o un intento fallido se escribe en la pestaña <b>Entregas</b>: ID de Rastreo, Fecha y Hora, Cliente, Teléfono, Dirección, Zona, Estatus, Repartidor y Notas, más la evidencia (quién recibió, foto, firma, comprobante y GPS) desde la columna J. Si la guía ya está en la hoja, se actualiza su fila.</small></div></label>
          <label class="f">URL de la aplicación web (Apps Script)<input name="sheets_url" value="${esc(it.sheets_url)}" placeholder="https://script.google.com/macros/s/…/exec" /></label>
          <label class="f">Clave compartida<div class="row"><input class="grow" value="${has_secret ? 'Clave configurada (oculta)' : 'Sin clave: toca Generar'}" disabled /><button type="button" class="btn" id="gen">${icon('key')} ${has_secret ? 'Cambiar clave' : 'Generar'}</button></div>
            <small class="muted">Impide que otros escriban en tu hoja. Si la cambias, vuelve a pegar el script en Apps Script.</small></label>
          <div class="row"><button class="btn primary">Guardar</button><button type="button" class="btn" id="tst">${icon('send')} Probar conexión</button></div>
          <div class="mini-stats"><div><small>Enviadas</small><b>${stats.enviado || 0}</b></div><div><small>En cola</small><b>${stats.pendiente || 0}</b></div><div><small>Con error</small><b style="${stats.error ? 'color:var(--bad)' : ''}">${stats.error || 0}</b></div><div><small>Sin enviar (desactivado)</small><b>${stats.desactivado || 0}</b></div></div>
          ${(it.sheet_errors || []).length ? `<div class="login-err" style="font-weight:600">Último error (${esc(it.sheet_errors[0].tracking_code)}): ${esc(it.sheet_errors[0].error)}</div>` : ''}
          <div class="row"><button type="button" class="btn sm" id="rt" title="Incluye las entregas registradas mientras el registro estaba apagado">Reenviar pendientes, errores y no enviadas</button><button type="button" class="btn sm" id="bf">Enviar también entregas anteriores</button></div>
        </form>
        <div class="card stack"><h2>Cómo conectarla</h2>
          <ol class="steps-list">
            <li>${has_secret ? '✅ Clave generada.' : 'Toca <b>Generar</b> para crear la clave.'}</li>
            <li>Toca <b>Copiar script</b>.</li>
            <li>En tu hoja: <b>Extensiones → Apps Script</b>. Borra el contenido de <code>Código.gs</code>, pega el script y guarda (💾).</li>
            <li><b>Implementar → Nueva implementación</b> → ⚙️ <b>Aplicación web</b>. Ejecutar como: <b>Yo</b>. Quién tiene acceso: <b>Cualquier persona</b>. Toca <b>Implementar</b> y autoriza los permisos.</li>
            <li>Copia la <b>URL de la aplicación web</b> (termina en <code>/exec</code>), pégala aquí, activa el interruptor, guarda y toca <b>Probar conexión</b>.</li></ol>
          <div class="code-box"><pre id="scr">${esc(has_secret ? script : '// Genera la clave primero')}</pre><button type="button" class="btn sm" id="cpS" ${has_secret ? '' : 'disabled'}>${icon('copy')} Copiar script</button></div>
          <small class="muted">Las fotos, firmas y comprobantes se abren desde la hoja solo si la <b>URL pública</b> de la app (Configuración → Notificaciones) es accesible desde internet.</small></div></div>`;
      const f = $('#shf');
      $('#gen').onclick = async () => {
        if (has_secret && !(await confirmDlg('Al cambiar la clave deberás pegar de nuevo el script en Apps Script y volver a implementarlo. ¿Continuar?'))) return;
        const a = new Uint8Array(18); crypto.getRandomValues(a);
        await saveInt({ sheets_secret: Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('') }, 'Clave generada y guardada');
        draw();
      };
      $('#cpS').onclick = () => copyText(script);
      f.onsubmit = async (e) => {
        e.preventDefault();
        await saveInt({ sheets_enabled: f.sheets_enabled.checked ? '1' : '0', sheets_url: f.sheets_url.value.trim() }, 'Google Sheets guardado');
        draw();
      };
      $('#tst').onclick = (e) => test('sheets', '', e.currentTarget);
      $('#rt').onclick = async () => { const r = await POST('/api/integrations/sheets/retry', {}); toast(`${r.requeued} filas reenviadas a la cola`, 'ok'); };
      $('#bf').onclick = async () => {
        if (!(await confirmDlg('Se enviarán a la hoja todas las entregas registradas que aún no estén en ella. ¿Continuar?'))) return;
        const r = await POST('/api/integrations/sheets/retry', { backfill: true }); toast(`${r.backfill} entregas anteriores en cola`, 'ok');
      };
    };
    await draw();
  }
}

// ================= Comunicación con el cliente =================
const EVENT_LABEL = { registrado: 'Pedido registrado', en_camino: 'En camino', proximo: 'Repartidor cerca', entregado: 'Entregado', fallido: 'No entregado' };
const CH_LABEL = { sms: 'SMS', whatsapp: 'WhatsApp', email: 'Correo' };
const MSG_STATUS = { pendiente: ['En cola', 'warn'], enviado: ['Enviado', 'ok'], simulado: ['Simulado', ''], error: ['Error', 'off'] };
const GW_STATE = { Pending: ['En el teléfono, por salir', 'warn'], Processed: ['En el teléfono, por salir', 'warn'], Sent: ['Enviado por el teléfono', 'ok'], Delivered: ['Entregado al cliente ✓', 'ok'], Failed: ['El teléfono no lo envió', 'off'] };
const msgChip = (st, gw) => (gw && st === 'enviado' && GW_STATE[gw] ? `<span class="chip ${GW_STATE[gw][1]}" title="Estado real del SMS en el teléfono">${GW_STATE[gw][0]}</span>` : `<span class="chip ${MSG_STATUS[st]?.[1] || ''}">${MSG_STATUS[st]?.[0] || esc(st)}</span>`);
const SHEET_STATUS = { pendiente: ['Sheets: en cola', 'warn'], enviado: ['Sheets ✓', 'ok'], error: ['Sheets: error', 'off'], desactivado: ['Sheets desactivado', ''] };
const sheetChip = (st) => (st ? `<span class="chip ${SHEET_STATUS[st]?.[1] || ''}">${SHEET_STATUS[st]?.[0] || esc(st)}</span>` : '');
// SMS desde el celular del repartidor (su propio plan): abre la app de Mensajes con el texto listo.
// "sms:NUM?&body=" funciona en iPhone y Android.
function smsLink(phone, text = '') {
  const d = String(phone || '').replace(/\D/g, '').slice(-10);
  return `sms:+${SETTINGS.phone_country || '52'}${d}?&body=${encodeURIComponent(text)}`;
}
// número de servicio Telnor (el número de teléfono Telnor del cliente) en los avisos al cliente
const telnorTxt = (s) => { const d = String(s.telnor_phone || '').replace(/\D/g, ''); return d ? ` Número de servicio Telnor: ${d}.` : ''; };
// WhatsApp de atención de Sovime Mensajería en los avisos al cliente
const atencionTxt = () => ` Atención por WhatsApp: https://wa.me/${String(SETTINGS.support_whatsapp || '526645866897').replace(/\D/g, '')}`;
const arrivingText = (s) => `Hola ${firstName(s.customer_name || '')}, soy ${firstName(store.user.name)} de ${SETTINGS.company_name || 'Sovime Mensajería'}. Estamos llegando a su domicilio ahora con su Modem Telnor ${s.tracking_code}.${telnorTxt(s)}${atencionTxt()}`;
// Día de "avisos desde el teléfono del repartidor": la app le propone mandar el aviso desde su celular
const driverPhoneDay = () => SETTINGS.notif_driver_phone_date === 'siempre' || (!!SETTINGS.notif_driver_phone_date && SETTINGS.notif_driver_phone_date === today());
function notifyFromPhone(s, kind, extra = '') {
  const phone = s.customer_phone;
  if (!driverPhoneDay() || !phone) return Promise.resolve();
  const who = `Hola ${firstName(s.customer_name || '')}, soy ${firstName(store.user.name)} de ${SETTINGS.company_name || 'Sovime Mensajería'}.`;
  const text = kind === 'arriving' ? arrivingText(s)
    : kind === 'delivered' ? `${who} Su Modem Telnor ${s.tracking_code} quedó entregado.${telnorTxt(s)} ¡Gracias!${s.public_link ? ' Su comprobante: ' + s.public_link : ''}${SETTINGS.delivery_pdf ? ` ${SETTINGS.delivery_pdf_name || 'Documento'}: ${location.origin}/uploads/${SETTINGS.delivery_pdf}` : ''}${atencionTxt()}`
    : `${who} Pasamos a entregar su Modem Telnor ${s.tracking_code} y no fue posible${extra ? ' (' + extra + ')' : ''}.${telnorTxt(s)} Responda este mensaje para reprogramar la entrega.${atencionTxt()}`;
  return new Promise((done) => {
    const m = modal(kind === 'arriving' ? 'Avisa al cliente que vas llegando' : kind === 'delivered' ? 'Avisa al cliente que ya se entregó' : 'Avisa al cliente que no se pudo entregar', `
      <p class="muted" style="margin-top:0">Los avisos salen <b>desde tu teléfono</b>. Elige cómo mandarlo; el texto ya va escrito.</p>
      <div class="card" style="padding:10px 12px;font-size:14px">${esc(text)}</div>
      <div class="row" style="gap:8px;margin-top:12px"><a class="btn primary lg grow" target="_blank" rel="noopener" href="${esc(waLink(phone, text))}">${icon('chat')} WhatsApp</a>
        <a class="btn lg grow" href="${esc(smsLink(phone, text))}">${icon('mail')} SMS</a></div>`,
      { footer: `<button class="btn" data-close>${kind === 'arriving' ? 'Seguir a navegar' : 'Listo'}</button>`, onClose: done });
    $$('.modal a.btn', m.el).forEach((a) => a.addEventListener('click', () => setTimeout(() => {}, 0)));
  });
}
const smsBtn = (s, cls = 'sm') => (s.customer_phone ? `<a class="btn ${cls}" href="${esc(smsLink(s.customer_phone, arrivingText(s)))}" aria-label="Enviar SMS" title="SMS desde tu celular: «Estamos llegando a su domicilio ahora con su Modem Telnor»">${icon('mail')} SMS</a>` : '');
function waLink(phone, text = '') {
  const d = String(phone || '').replace(/\D/g, '');
  const n = d.length === 10 ? (SETTINGS.phone_country || '52') + d : d;
  return `https://wa.me/${n}${text ? '?text=' + encodeURIComponent(text) : ''}`;
}
function printEl(el) {
  el.classList.add('print-target');
  document.body.classList.add('print-one');
  const done = () => { el.classList.remove('print-target'); document.body.classList.remove('print-one'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  window.print();
  setTimeout(done, 1500);
}
function notifyDialog(o) {
  const m = modal('Avisar al cliente', `<form id="nf" class="stack">
    <p class="muted" style="margin:0">${esc(o.customer_name)} · ${esc(o.customer_phone || 'sin teléfono')}</p>
    <label class="f">Mensaje<select name="event">${Object.entries(EVENT_LABEL).map(([k, l]) => `<option value="${k}" ${k === suggestedEvent(o.status) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <div class="row">${Object.entries(CH_LABEL).map(([k, l]) => `<label class="check-pill"><input type="checkbox" name="ch" value="${k}" checked /> ${l}</label>`).join('')}</div>
    <small class="muted">Se usa la plantilla configurada en Configuración → Notificaciones.</small></form>`,
  { footer: `${o.customer_phone ? `<a class="btn" target="_blank" id="waMan" href="#">${icon('chat')} WhatsApp manual</a>` : ''}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="sendN">${icon('send')} Enviar</button>` });
  const f = $('#nf', m.el);
  const manual = () => {
    const ev = f.event.value;
    const txt = { registrado: `Hola, registramos tu envío ${o.tracking_code}.`, en_camino: `Hola, tu paquete ${o.tracking_code} va en camino.`, proximo: `Hola, tu repartidor está por llegar con el paquete ${o.tracking_code}.`, entregado: `Hola, tu paquete ${o.tracking_code} fue entregado.`, fallido: `Hola, no pudimos entregar tu paquete ${o.tracking_code}.` }[ev];
    return `${txt} Detalle: ${o.public_link || ''}`;
  };
  const wa = $('#waMan', m.el);
  if (wa) { const upd = () => (wa.href = waLink(o.customer_phone, manual())); f.event.onchange = upd; upd(); }
  $('#sendN', m.el).onclick = async () => {
    const channels = $$('input[name=ch]:checked', f).map((x) => x.value);
    if (!channels.length) return toast('Elige al menos un canal', 'bad');
    try { const r = await POST(`/api/orders/${o.id}/notify`, { event: f.event.value, channels }); toast(`${r.queued} mensaje(s) en cola`, 'ok'); m.close(); }
    catch (e) { toast(e.message, 'bad'); }
  };
}
const suggestedEvent = (st) => ({ pendiente: 'registrado', asignado: 'registrado', cargado: 'en_camino', entregado: 'entregado', fallido: 'fallido' }[st] || 'registrado');

// ================= Recepciones (evidencia de firma y foto) =================
function receiptHTML(e) {
  const ok = e.result === 'entregado';
  return `<div class="receipt" id="rcpt">
    <div class="rc-head">${logo()}<div class="r"><b>${ok ? 'Comprobante de entrega' : 'Constancia de visita'}</b><br><small>Guía <b class="mono">${esc(e.tracking_code)}</b></small><br><small>${fmtDT(e.created_at)}</small></div></div>
    <dl class="kv">
      <dt>Resultado</dt><dd>${badge(e.result)} ${e.kind === 'mostrador' ? '<span class="chip">Entregado en mostrador</span>' : ''}</dd>
      <dt>Destinatario</dt><dd><b>${esc(e.customer_name)}</b><br><small>${esc(e.address || '')}</small></dd>
      ${ok ? `<dt>Recibió</dt><dd><b>${esc(e.receiver_name || '—')}</b>${e.receiver_relation ? ` · ${esc(e.receiver_relation)}` : ''}${e.receiver_id_doc ? `<br><small>Identificación: ${esc(e.receiver_id_doc)}</small>` : ''}</dd>` : `<dt>Motivo</dt><dd><b>${esc(e.reason || '—')}</b></dd>`}
      <dt>${e.kind === 'mostrador' ? 'Atendió' : 'Repartidor'}</dt><dd>${esc(e.driver_name || '—')}</dd>
      ${e.kind !== 'mostrador' ? `<dt>Ubicación</dt><dd>${e.lat != null ? `${Number(e.lat).toFixed(5)}, ${Number(e.lng).toFixed(5)}${e.distance_to_customer_m != null ? ` · a ${fmtN(e.distance_to_customer_m)} m del domicilio` : ''}` : 'Sin GPS'}</dd>` : ''}
      ${e.serials_text ? `<dt>Números de serie</dt><dd class="mono">${esc(e.serials_text)}</dd>` : ''}
      ${(() => { try { return complianceHTML(e.compliance || JSON.parse(e.compliance_json || 'null')); } catch { return ''; } })()}
      <dt>Verificación</dt><dd>${e.barcode_verified ? '✅ Paquete escaneado' : 'Sin escaneo'}</dd>
      ${e.cod_amount ? `<dt>Cobro</dt><dd>${money(e.cod_amount)}</dd>` : ''}
      ${e.notes ? `<dt>Comentarios</dt><dd>${esc(e.notes)}</dd>` : ''}
    </dl>
    <div class="rc-evid">
      <figure>${e.signature_path ? `<img src="/uploads/${esc(e.signature_path)}" alt="Firma" class="rc-sigimg" />` : '<div class="rc-noimg">Sin firma</div>'}<figcaption>Firma de quien recibe</figcaption></figure>
      <figure>${e.photo_path ? `<a href="/uploads/${esc(e.photo_path)}" target="_blank"><img src="/uploads/${esc(e.photo_path)}" alt="Fotografía de la entrega" /></a>` : '<div class="rc-noimg">Sin fotografía</div>'}<figcaption>Fotografía de la entrega</figcaption></figure>
      ${e.product_photo_path ? `<figure><a href="/uploads/${esc(e.product_photo_path)}" target="_blank"><img src="/uploads/${esc(e.product_photo_path)}" alt="Foto del producto" /></a><figcaption>Producto entregado</figcaption></figure>` : ''}
      ${e.facade_photo_path ? `<figure><a href="/uploads/${esc(e.facade_photo_path)}" target="_blank"><img src="/uploads/${esc(e.facade_photo_path)}" alt="Foto de la fachada" /></a><figcaption>Fachada del domicilio</figcaption></figure>` : ''}
    </div>
  </div>`;
}
function openReceipt(e) {
  const m = modal('Comprobante', receiptHTML(e), {
    wide: true,
    footer: `${e.public_link ? `<button class="btn" id="cpL">${icon('copy')} Copiar enlace</button><a class="btn" target="_blank" href="${esc(e.public_link)}">${icon('ext')} Ver como cliente</a>` : ''}
      ${e.customer_phone && e.public_link ? `<a class="btn" target="_blank" href="${esc(waLink(e.customer_phone, `Hola, este es el comprobante de entrega de tu paquete ${e.tracking_code}: ${e.public_link}`))}">${icon('chat')} Enviar por WhatsApp</a>` : ''}
      ${!driverMode() && e.id ? `<label class="btn" title="Subir o tomar la foto de la entrega">${icon('camera')} ${e.photo_path ? 'Cambiar foto' : 'Agregar foto'}<input type="file" accept="image/*" id="rcPh" hidden /></label>` : ''}
      ${store.user.role === 'admin' && !driverMode() && e.id ? `<button class="btn" id="rcWho">${icon('person')} Quién entregó</button>` : ''}
      ${store.user.role === 'admin' && !driverMode() && e.order_id ? `<button class="btn" id="rcEdit">${icon('edit')} Productos y S/N</button>` : ''}
      ${e.serials_text && !driverMode() ? `<button class="btn" id="fixSN" title="Corregir un número de serie capturado por error">${icon('edit')} Corregir S/N</button>` : ''}
      <button class="btn primary" id="prR">${icon('print')} Imprimir</button>`,
  });
  $('#cpL', m.el)?.addEventListener('click', () => copyText(e.public_link));
  $('#rcEdit', m.el)?.addEventListener('click', () => { m.close(); orderEditor(e.order_id); });
  // foto de la entrega: subirla o tomarla (oficina)
  $('#rcPh', m.el)?.addEventListener('change', async (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    if (e.photo_path && !(await confirmDlg('Esta entrega ya tiene foto. ¿Reemplazarla?'))) { ev.target.value = ''; return; }
    try {
      const photo = await compressImage(f, 1600, 0.8);
      const r = await POST(`/api/evidences/${e.id}/photo`, { photo });
      e.photo_path = r.photo_path;
      $('#rcpt', m.el).outerHTML = receiptHTML(e);
      toast('Foto guardada en la entrega', 'ok');
    } catch (er) { toast(er.message, 'bad'); }
  });
  // quién entregó (o mostrador): la entrega se le cuenta a esa persona
  $('#rcWho', m.el)?.addEventListener('click', async () => {
    const us = await GET('/api/users').then((r) => (Array.isArray(r) ? r : r.rows || []).filter((u) => u.active)).catch(() => []);
    const ROLE_TXT = { admin: 'Administrador', despachador: 'Despachador', repartidor: 'Repartidor' };
    const d = modal('¿Quién entregó?', `<form id="whoF" class="stack">
      <label class="f">Empleado que entregó<select name="driver_id"><option value="">— Nadie / sin asignar —</option>${us.map((u) => `<option value="${u.id}" ${u.id === e.driver_id ? 'selected' : ''}>${esc(u.name)} · ${ROLE_TXT[u.role] || u.role}</option>`).join('')}</select></label>
      <fieldset class="ch-line"><legend>Tipo de entrega</legend>
        <label class="row" style="gap:8px"><input type="radio" name="kind" value="ruta" ${e.kind !== 'mostrador' ? 'checked' : ''} /> <span>En ruta (en el domicilio del cliente)</span></label>
        <label class="row" style="gap:8px"><input type="radio" name="kind" value="mostrador" ${e.kind === 'mostrador' ? 'checked' : ''} /> <span>En mostrador (el cliente pasó a la oficina)</span></label></fieldset>
      <small class="muted">La entrega se le cuenta a esa persona en el Tablero, el ranking y la hoja de Google.</small></form>`,
      { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="whoGo">Guardar</button>' });
    $('#whoGo', d.el).onclick = async () => {
      const f = $('#whoF', d.el);
      try {
        await api('PUT', '/api/evidences/' + e.id, { driver_id: f.driver_id.value || null, kind: f.kind.value });
        const u = us.find((x) => String(x.id) === f.driver_id.value);
        e.driver_id = u?.id || null; e.driver_name = u?.name || ''; e.kind = f.kind.value;
        $('#rcpt', m.el).outerHTML = receiptHTML(e);
        toast(`Entrega asignada a ${u?.name || 'nadie'}${e.kind === 'mostrador' ? ' (mostrador)' : ''}`, 'ok');
        d.close();
      } catch (er) { toast(er.message, 'bad'); }
    };
  });
  // corregir S/N mal capturado: el correcto queda en el pedido, el comprobante y la hoja de Google
  $('#fixSN', m.el)?.addEventListener('click', () => {
    const list = String(e.serials_text).split(',').map((x) => x.trim()).filter(Boolean);
    const d = modal('Corregir número de serie', `<form id="fxF" class="stack">
      <p class="muted" style="margin:0">Escribe el S/N correcto del equipo que se entregó. Si no existe en el sistema se corrige el texto; si está en el inventario, pasa a este pedido y el equivocado regresa al inventario.</p>
      ${list.map((sn, i) => `<label class="f"><span>Capturado: <b class="mono">${esc(sn)}</b></span><input name="n${i}" data-old="${esc(sn)}" class="mono" value="${esc(sn)}" autocomplete="off" style="text-transform:uppercase" /></label>`).join('')}
    </form>`, { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="fxGo">Guardar corrección</button>' });
    $('#fxGo', d.el).onclick = async () => {
      const ch = $$('[data-old]', d.el).map((x) => ({ old_serial: x.dataset.old, new_serial: x.value.trim().toUpperCase() })).filter((x) => x.new_serial && x.new_serial !== x.old_serial);
      if (!ch.length) return toast('No cambiaste ningún número', 'bad');
      if (!(await confirmDlg(`¿Corregir ${ch.map((x) => `${x.old_serial} → ${x.new_serial}`).join(', ')} en el pedido ${e.tracking_code}?`))) return;
      try {
        let r;
        for (const x of ch) r = await POST(`/api/orders/${e.order_id}/serials/fix`, x);
        e.serials_text = r.serials_text;
        $('#rcpt', m.el).outerHTML = receiptHTML(e);
        toast(`S/N corregido${r.how === 'intercambiado' ? ' (el capturado regresó al inventario)' : ''}. La hoja de Google se actualiza sola.`, 'ok');
        d.close();
      } catch (er) { toast(er.message, 'bad'); }
    };
  });
  $('#prR', m.el).onclick = () => printEl($('#rcpt', m.el));
}

const rcState = { q: '', from: '', to: '', kind: '', result: 'entregado', office_id: '', city: '', driver_id: '' };
async function viewReceipts(v) {
  if (!rcState.from) { rcState.from = new Date(Date.now() - 6 * 864e5).toLocaleDateString('en-CA'); rcState.to = today(); }
  const mine = driverMode();
  if (mine) Object.assign(rcState, { office_id: '', city: '', driver_id: '' });
  const [rcOffs, rcCities, rcDrivers] = mine ? [[], [], []] : await Promise.all([
    store.user.role === 'admin' ? GET('/api/warehouses').catch(() => []) : [],
    GET(`/api/dashboard/breakdown?office_id=${rcState.office_id}`).then((r) => r.city_list || []).catch(() => []),
    GET('/api/users?role=repartidor').catch(() => []),
  ]);
  v.innerHTML = topbar(mine ? 'Mis recepciones' : 'Recepciones', mine ? '' : `<button class="btn primary" id="ctrBtn">${icon('sign')} Recepción en mostrador</button>`,
    mine ? 'Tus entregas y visitas: quién recibió, firma, fotografía y hora.' : 'Quién recibió cada paquete, con firma, fotografía, hora y ubicación.') + `
  <div class="card">
    <form class="toolbar" id="rcF">
      <label class="search">${icon('search')}<input name="q" type="search" placeholder="Guía, cliente o quien recibió…" value="${esc(rcState.q)}" /></label>
      <input type="date" name="from" value="${rcState.from}" aria-label="Desde" style="width:auto" />
      <input type="date" name="to" value="${rcState.to}" aria-label="Hasta" style="width:auto" />
      <select name="kind" aria-label="Tipo"><option value="">Ruta y mostrador</option><option value="ruta">En ruta</option><option value="mostrador">En mostrador</option></select>
      <select name="result" aria-label="Resultado"><option value="entregado">Entregados</option><option value="fallido">No entregados</option><option value="">Todos</option></select>
      ${rcOffs.length > 1 ? `<select name="office_id" aria-label="Oficina"><option value="">Todas las oficinas</option>${rcOffs.map((w) => `<option value="${w.id}">${esc(w.name)}</option>`).join('')}</select>` : ''}
      ${mine ? '' : `<select name="city" aria-label="Ciudad"><option value="">Todas las ciudades</option>${rcCities.map((c) => `<option>${esc(c)}</option>`).join('')}</select>
      <select name="driver_id" aria-label="Repartidor"><option value="">Todos los repartidores</option>${rcDrivers.map((d) => `<option value="${d.id}">${esc(d.name)}${d.active ? '' : ' (inactivo)'}</option>`).join('')}</select>`}
    </form>
    <div id="rcList" class="rc-grid"></div>
    <div class="pager" id="rcMore"></div>
  </div>`;
  const f = $('#rcF');
  f.kind.value = rcState.kind; f.result.value = rcState.result;
  if (f.office_id) f.office_id.value = rcState.office_id;
  if (rcState.city && !rcCities.some((c) => c.toLowerCase() === rcState.city.toLowerCase())) rcState.city = '';
  if (f.city) f.city.value = rcCities.find((c) => c.toLowerCase() === rcState.city.toLowerCase()) || '';
  if (f.driver_id) f.driver_id.value = rcState.driver_id;
  // al cambiar de oficina se recargan sus ciudades
  f.office_id?.addEventListener('change', (e) => { e.stopPropagation(); Object.assign(rcState, Object.fromEntries(new FormData(f)), { city: '' }); render(); });
  let offset = 0;
  let rows = [];
  const load = async (reset) => {
    if (reset) { offset = 0; rows = []; $('#rcList').innerHTML = ''; }
    const p = new URLSearchParams({ ...rcState, limit: 24, offset });
    const r = await GET('/api/evidences?' + p);
    const start = rows.length;
    rows.push(...r.rows);
    offset += r.rows.length;
    $('#rcList').insertAdjacentHTML('beforeend', r.rows.map((e, i) => `<button class="rc-card" data-i="${start + i}">
      <div class="rc-media">${e.photo_path ? `<img loading="lazy" src="/uploads/${esc(e.photo_path)}" alt="" />` : `<div class="rc-noimg">${icon('camera')}</div>`}
        ${e.signature_path ? `<img loading="lazy" class="rc-sig" src="/uploads/${esc(e.signature_path)}" alt="Firma" />` : ''}</div>
      <div class="rc-body">
        <div class="row between"><b class="mono">${esc(e.tracking_code)}</b>${e.kind === 'mostrador' ? '<span class="chip">Mostrador</span>' : badge(e.result)}</div>
        <span>${esc(e.customer_name)}</span>
        ${e.result === 'entregado' ? `<small>Recibió <b>${esc(e.receiver_name || '—')}</b>${e.receiver_relation ? ` · ${esc(e.receiver_relation)}` : ''}</small>` : `<small>Motivo: <b>${esc(e.reason || '—')}</b></small>`}
        <small class="muted">${fmtDT(e.created_at)} · ${esc(e.driver_name || '')}</small>
        <span class="row" style="gap:4px">${!e.signature_path && e.result === 'entregado' ? '<span class="chip warn">Sin firma</span>' : ''}${!e.photo_path ? '<span class="chip warn">Sin foto</span>' : ''}${sheetChip(e.sheet_status)}</span>
      </div></button>`).join('') || (start ? '' : `<div class="empty" style="grid-column:1/-1">${icon('sign')}<p><b>Sin recepciones en este periodo</b></p></div>`));
    $('#rcMore').innerHTML = `<small class="muted">${offset} de ${r.total}</small>${offset < r.total ? '<button class="btn sm" id="rcNext">Ver más</button>' : ''}`;
    $('#rcNext')?.addEventListener('click', () => load(false));
  };
  $('#rcList').onclick = (ev) => { const b = ev.target.closest('[data-i]'); if (b) openReceipt(rows[b.dataset.i]); };
  let t;
  const apply = () => { Object.assign(rcState, Object.fromEntries(new FormData(f))); load(true); };
  f.oninput = (e) => { clearTimeout(t); t = setTimeout(apply, e.target.name === 'q' ? 300 : 0); };
  f.onsubmit = (e) => { e.preventDefault(); apply(); };
  if ($('#ctrBtn')) $('#ctrBtn').onclick = () => counterReception(() => load(true));
  await load(true);
}

// Captura de evidencia reutilizable: foto (cámara del teléfono, archivo o cámara web) + firma
function evidenceCapture(root, { photoRequired, signatureRequired }) {
  root.innerHTML = `
    <div class="ev-photo"><label class="f">Fotografía ${photoRequired ? '<b class="req">*</b>' : '(opcional)'}</label>
      <div class="row" style="margin-top:4px"><label class="btn grow">${icon('camera')} Tomar o elegir foto<input type="file" accept="image/*" capture="environment" hidden data-file /></label>
      ${navigator.mediaDevices?.getUserMedia ? `<button type="button" class="btn" data-webcam>${icon('video')} Cámara web</button>` : ''}</div>
      <div class="webcam" hidden><video playsinline muted></video><button type="button" class="btn primary" data-snap>${icon('camera')} Capturar</button></div>
      <img class="photo-prev" hidden alt="Vista previa de la foto" /></div>
    <div><label class="f">Firma de quien recibe ${signatureRequired ? '<b class="req">*</b>' : '(opcional)'}</label>
      <div class="sig-wrap" style="margin-top:4px"><canvas></canvas><button type="button" class="btn sm clear" data-clear>Borrar</button><span class="sig-hint">Firme aquí</span></div></div>`;
  let photo = null;
  let stream = null;
  const prev = $('.photo-prev', root);
  const setPhoto = (d) => { photo = d; prev.src = d; prev.hidden = false; };
  wirePhoto($('[data-file]', root), setPhoto, { alt: false });
  const stop = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; $('.webcam', root).hidden = true; };
  $('[data-webcam]', root)?.addEventListener('click', async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
      const vid = $('.webcam video', root);
      vid.srcObject = stream; await vid.play();
      $('.webcam', root).hidden = false;
    } catch { toast('No se pudo abrir la cámara. Usa "Tomar o elegir foto".', 'bad'); }
  });
  $('[data-snap]', root).onclick = () => {
    const vid = $('.webcam video', root);
    const c = document.createElement('canvas');
    c.width = vid.videoWidth; c.height = vid.videoHeight;
    c.getContext('2d').drawImage(vid, 0, 0);
    c.toBlob(async (b) => { setPhoto(await compressImage(b)); stop(); }, 'image/jpeg', 0.9);
  };
  const canvas = $('canvas', root);
  const sig = signaturePad(canvas);
  const hint = $('.sig-hint', root);
  canvas.addEventListener('pointerdown', () => (hint.hidden = true));
  $('[data-clear]', root).onclick = () => { sig.clear(); hint.hidden = false; };
  return {
    photo: () => photo,
    signature: () => sig.data(),
    stop,
    validate() {
      if (photoRequired && !photo) return 'Toma la fotografía de la entrega';
      if (signatureRequired && sig.empty) return 'Falta la firma de quien recibe';
      if (!photo && sig.empty) return 'Toma una foto o captura la firma';
      return null;
    },
  };
}

// Entrega en mostrador: el cliente pasa por su paquete
function counterReception(done) {
  const m = modal('Recepción en mostrador', `<div class="stack">
    <form id="ctrFind" class="row"><input class="grow" name="code" placeholder="Escanea o escribe la guía" autocomplete="off" required />
      <button class="btn" type="button" id="ctrScan">${icon('scan')}</button><button class="btn primary">Buscar</button></form>
    <div id="ctrBody" class="muted">Busca el paquete para registrar quién lo recibe.</div></div>`,
  { wide: true, onClose: () => cap?.stop() });
  let cap = null;
  const find = async (code) => {
    try {
      const o = await GET('/api/orders/tracking/' + encodeURIComponent(code.trim()));
      if (['entregado', 'cancelado'].includes(o.status)) { $('#ctrBody', m.el).innerHTML = `<div class="offline-bar">El paquete ${esc(o.tracking_code)} ya está ${STATUS[o.status].toLowerCase()}.</div>`; return; }
      $('#ctrBody', m.el).innerHTML = `<form id="ctrF" class="stack">
        <div class="ctr-sum"><div><b class="mono">${esc(o.tracking_code)}</b> ${badge(o.status)}<br><b>${esc(o.customer_name)}</b><br><small class="muted">${esc(o.address)}</small></div>
          <div class="r"><small class="muted">${o.items.map((i) => `${i.qty}× ${esc(i.name)}`).join('<br>') || 'Sin artículos'}</small>${o.cod_amount ? `<div class="offline-bar" style="margin:6px 0 0">Cobrar ${money(o.cod_amount)}</div>` : ''}</div></div>
        <div class="grid g3"><label class="f">Nombre de quien recibe <b class="req">*</b><input name="receiver_name" required value="${esc(o.customer_name)}" /></label>
          <label class="f">Relación<select name="receiver_relation"><option>Titular</option><option>Familiar</option><option>Representante</option><option>Mensajero autorizado</option><option>Otro</option></select></label>
          <label class="f">Identificación<input name="receiver_id_doc" placeholder="INE, pasaporte… (últimos 4)" /></label></div>
        <div class="grid g2" id="ctrCap"></div>
        ${complianceFields(o)}
        <label class="f">Comentarios<textarea name="notes" placeholder="Observaciones de la entrega…"></textarea></label>
        <button class="btn ok lg block" id="ctrOk">${icon('check')} Confirmar recepción</button></form>`;
      cap = evidenceCapture($('#ctrCap', m.el), { photoRequired: SETTINGS.require_photo === '1', signatureRequired: SETTINGS.require_signature === '1' });
      const getComp = wireCompliance(m.el, o);
      $('#ctrF', m.el).onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target;
        if (!f.reportValidity()) return;
        const err = cap.validate();
        if (err) return toast(err, 'bad');
        const b = { ...Object.fromEntries(new FormData(f)), ...getComp(), kind: 'mostrador', photo: cap.photo(), signature: cap.signature(), barcode_verified: true, captured_at: new Date().toISOString() };
        $('#ctrOk', m.el).disabled = true;
        try {
          const r = await withSerials(() => POST(`/api/orders/${o.id}/deliver`, b), o.tracking_code);
          toast('Recepción registrada ✅', 'ok');
          m.close();
          done?.();
          const ev = r.order.evidences[0];
          openReceipt({ ...ev, tracking_code: r.order.tracking_code, customer_name: r.order.customer_name, address: r.order.address, customer_phone: r.order.customer_phone, cod_amount: r.order.cod_amount, driver_name: store.user.name, public_link: (await GET('/api/orders/' + o.id)).public_link });
        } catch (er) { $('#ctrOk', m.el).disabled = false; toast(er.message, 'bad'); }
      };
    } catch (e) { $('#ctrBody', m.el).innerHTML = `<div class="login-err">${esc(e.message)}</div>`; }
  };
  $('#ctrFind', m.el).onsubmit = (e) => { e.preventDefault(); find(e.target.code.value); };
  $('#ctrScan', m.el).onclick = () => openScanner({ title: 'Escanear guía', onCode: async (c) => { $('#ctrFind', m.el).code.value = c; find(c); } });
  setTimeout(() => $('#ctrFind', m.el)?.code.focus(), 100);
}

// ================= Mensajes enviados a clientes =================
const msgState = { q: '', status: '', channel: '', event: '' };
// ================= STAFF: Inbox de atención (WhatsApp) =================
const IBX_F = [['pendientes', 'Por contestar'], ['abiertas', 'Abiertas'], ['repartidores', '🚚 Repartidores'], ['ia', 'Con IA'], ['cerradas', 'Cerradas'], ['todas', 'Todas']];
let ibxState = { f: 'pendientes', q: '' };
let ibxTimer = null;
const ibxWait = (m, alertMin) => (m == null ? '' : `<span class="ibx-wait ${m >= alertMin ? 'late' : ''}">⏱ ${m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'}</span>`);
const ibxWho = (c) => c.driver_id ? `🚚 Soporte · ${c.driver_user || c.name}` : c.customer_name || c.name || '+52 ' + c.phone;
async function viewInbox(v, convId) {
  clearInterval(ibxTimer);
  const id = Number(convId) || null;
  v.innerHTML = topbar('Inbox de atención', store.user.role === 'admin' ? `<a class="btn" href="#/settings?tab=inbox">${icon('cog')} Configurar</a>` : '', 'WhatsApp de atención a clientes: contesta, liga al pedido y deja que la IA responda el estado del pedido.') +
    `<div class="ibx ${id ? 'has-conv' : ''}" id="ibx">
      <div class="card ibx-list-wrap"><div class="ibx-head">
        <input type="search" id="ibxQ" placeholder="Buscar nombre, teléfono, Telnor o guía" value="${esc(ibxState.q)}" />
        <div class="pill-tabs" id="ibxF">${IBX_F.map(([k, l]) => `<button data-f="${k}" class="${ibxState.f === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      </div><div class="ibx-list" id="ibxList"><div class="ibx-empty">Cargando…</div></div></div>
      <div class="card ibx-chat" id="ibxChat">${id ? '<div class="ibx-empty">Cargando…</div>' : '<div class="ibx-empty">Elige una conversación</div>'}</div>
      <div class="card ibx-side-wrap"><div class="ibx-side" id="ibxSide">${id ? '' : '<p class="muted">Aquí ves la ficha del cliente y su pedido.</p>'}</div></div>
    </div>`;
  let alertMin = Number(SETTINGS.inbox_alert_min || 10);
  let lastSig = '';
  const drawList = async () => {
    if (!$('#ibxList')) return clearInterval(ibxTimer);
    let rows;
    try { rows = await GET(`/api/inbox/conversations?f=${ibxState.f}&q=${encodeURIComponent(ibxState.q)}`); } catch (e) { $('#ibxList').innerHTML = `<div class="ibx-empty">⚠️ ${esc(e.message)}</div>`; return; }
    $('#ibxList').innerHTML = rows.length ? rows.map((c) => `<a class="ibx-item ${c.id === id ? 'on' : ''}" href="#/inbox/${c.id}">
        <div class="t"><b>${esc(ibxWho(c))}</b><small class="muted">${fmtDT(c.last_message_at)}</small></div>
        <div class="p">${esc(c.last_preview || '')}</div>
        <div class="row" style="gap:6px;margin-top:4px;flex-wrap:wrap">${c.unread ? `<span class="u">${c.unread}</span>` : ''}${ibxWait(c.wait_min, alertMin)}
          ${c.tracking_code ? `<span class="chip">${esc(c.tracking_code)}</span>` : '<span class="chip warn">Sin pedido</span>'}
          ${c.ai_active ? '<span class="chip ok">IA</span>' : ''}${c.status === 'cerrada' ? '<span class="chip">Cerrada</span>' : ''}</div></a>`).join('')
      : `<div class="ibx-empty">${ibxState.f === 'pendientes' ? '✅ Nada por contestar' : 'Sin conversaciones'}</div>`;
  };
  const drawConv = async (keepScroll) => {
    if (!id || !$('#ibxChat')) return;
    let c;
    try { c = await GET('/api/inbox/conversations/' + id); } catch (e) { $('#ibxChat').innerHTML = `<div class="ibx-empty">⚠️ ${esc(e.message)}</div>`; return; }
    const sig = c.messages.length + ':' + (c.messages.at(-1)?.id || 0) + ':' + c.ai_active + c.status + c.customer_id + c.order_id;
    if (keepScroll && sig === lastSig) return;
    lastSig = sig;
    const typed = $('#ibxTxt')?.value || '';
    $('#ibxChat').innerHTML = `<div class="ibx-head"><div class="row between" style="gap:8px">
        <div class="row" style="gap:8px;min-width:0"><a class="btn sm ghost ibx-back" href="#/inbox">←</a><div style="min-width:0"><b>${esc(ibxWho(c))}</b><br><small class="muted">${c.driver_id ? `Repartidor desde la app${c.customer_name ? ' · sobre ' + esc(c.customer_name) : ''}${c.tracking_code ? ' · ' + esc(c.tracking_code) : ''}` : `+52 ${esc(c.phone)}${c.name && c.customer_name ? ' · ' + esc(c.name) : ''}`}</small></div></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">
          ${c.driver_id ? '' : `<label class="switch sm" title="La IA contesta sola el estado del pedido"><input type="checkbox" id="ibxAi" ${c.ai_active ? 'checked' : ''} /><span></span><small>IA</small></label>`}
          ${c.driver_id ? `<button class="btn sm primary" id="ibxCall" title="Llamada de voz por la app">${icon('phone')} Llamar</button>` : ''}
          <button class="btn sm" id="ibxFicha">${icon('person')} Ficha</button>
          <button class="btn sm" id="ibxClose">${c.status === 'cerrada' ? 'Reabrir' : '✓ Cerrar'}</button></div></div>
        ${!c.ai_active && c.ai_note ? `<small class="muted">🙋 ${esc(c.ai_note)}</small>` : ''}</div>
      <div class="ibx-thread" id="ibxThread">${c.messages.map((m) => `<div class="ibx-msg ${m.direction === 'IN' ? 'in' : 'out'} ${m.author === 'IA' ? 'ia' : ''} ${m.status === 'fallido' ? 'fail' : ''}">
          ${m.media_path && /^image\//.test(m.media_mime || '') ? `<a href="/uploads/${esc(m.media_path)}" target="_blank"><img src="/uploads/${esc(m.media_path)}" alt="Imagen" /></a>` : m.media_path ? `<a href="/uploads/${esc(m.media_path)}" target="_blank">📎 Abrir adjunto</a><br>` : ''}${esc(m.body || '')}
          <small>${m.direction === 'OUT' ? (m.author === 'IA' ? '🤖 IA' : '👤 ' + esc(m.user_name || 'Desde el teléfono')) + ' · ' : ''}${fmtDT(m.created_at)}${m.status === 'fallido' ? ' · ⚠️ No se envió: ' + esc(m.error || '') : m.error ? ' · ' + esc(m.error) : ''}</small></div>`).join('') || '<div class="ibx-empty">Sin mensajes todavía. Escribe para iniciar.</div>'}</div>
      <form class="ibx-compose" id="ibxForm"><textarea id="ibxTxt" rows="1" placeholder="${c.ai_active ? 'Escribe… (al contestar tú, la IA se pausa)' : 'Escribe tu respuesta…'}">${esc(typed)}</textarea>
        <button class="btn primary" id="ibxSend">${icon('chat')} Enviar</button></form>`;
    const th = $('#ibxThread'); th.scrollTop = th.scrollHeight;
    const ta = $('#ibxTxt');
    ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); $('#ibxForm').requestSubmit(); } });
    $('#ibxForm').onsubmit = async (e) => {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text) return;
      $('#ibxSend').disabled = true;
      try { await POST(`/api/inbox/conversations/${id}/reply`, { text }); ta.value = ''; lastSig = ''; await drawConv(); drawList(); refreshInboxBadge(); }
      catch (err) { toast(err.message, 'bad'); lastSig = ''; drawConv(); }
      finally { if ($('#ibxSend')) $('#ibxSend').disabled = false; }
    };
    const upd = async (body) => { try { await POST('/api/inbox/conversations/' + id, body); lastSig = ''; await drawConv(); drawList(); refreshInboxBadge(); } catch (err) { toast(err.message, 'bad'); } };
    if ($('#ibxAi')) $('#ibxAi').onchange = (e) => upd({ ai_active: e.target.checked });
    if ($('#ibxCall')) $('#ibxCall').onclick = () => callStart({ to: c.driver_id, label: c.driver_user || c.name });
    $('#ibxClose').onclick = () => upd({ status: c.status === 'cerrada' ? 'abierta' : 'cerrada' });
    $('#ibxFicha').onclick = () => $('#ibx').classList.toggle('ibx-show-side');
    drawSide(c, upd);
    refreshInboxBadge();
  };
  const drawSide = (c, upd) => {
    const cu = c.customer;
    $('#ibxSide').innerHTML = `<div class="row between"><h3 style="margin:0">Ficha 360</h3><button class="btn sm ghost" onclick="document.querySelector('#ibx').classList.remove('ibx-show-side')">✕</button></div>
      ${cu ? `<dl class="kv"><dt>Cliente</dt><dd><a href="#/customers?q=${encodeURIComponent(cu.external_id || cu.phone || cu.name)}">${esc(cu.name)}</a>${cu.priority ? ' <span class="chip warn">Prioridad</span>' : ''}${cu.baja_at ? ' <span class="chip off">Baja</span>' : ''}</dd>
          <dt>Teléfono Telnor</dt><dd class="mono">${esc(cu.external_id || '—')}</dd>
          <dt>Celular</dt><dd>${esc([cu.phone, cu.phone_alt].filter(Boolean).join(' · ') || '—')}</dd>
          <dt>Domicilio</dt><dd>${esc([cu.address, cu.colonia, cu.city, cu.zip].filter(Boolean).join(', '))}${cu.reference ? `<br><small class="muted">${esc(cu.reference)}</small>` : ''}</dd>
          ${cu.baja_reason ? `<dt>Motivo de baja</dt><dd>${esc(cu.baja_reason)}</dd>` : ''}</dl>
        <h3>Pedidos</h3>${(c.orders || []).map((o) => { const [res, why, who, at] = (o.last_evidence || '').split('|'); return `<div class="card" style="padding:10px;margin-bottom:8px;${o.id === c.order_id ? 'outline:2px solid var(--primary)' : ''}">
            <div class="row between"><a href="javascript:void 0" data-od="${o.id}"><b>${esc(o.tracking_code)}</b></a>${badge(o.status)}</div>
            <small class="muted">${o.scheduled_date ? 'Programado ' + esc(o.scheduled_date) : 'Sin fecha'}${o.driver_name ? ' · ' + esc(o.driver_name) : ''}${o.eta ? ' · ETA ' + esc(o.eta) : ''}</small>
            ${o.serials ? `<br><small class="mono">S/N ${esc(o.serials)}</small>` : ''}
            ${res ? `<br><small>${res === 'entregado' ? '✅ Entregado' : '⚠️ ' + esc(res)}${why ? ': ' + esc(why) : ''}${who ? ' · recibió ' + esc(who) : ''} · ${fmtDT(at)}</small>` : ''}
            ${o.cancel_reason ? `<br><small>Cancelado: ${esc(o.cancel_reason)}</small>` : ''}
            <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${o.id !== c.order_id ? `<button class="btn sm" data-ord="${o.id}">Ligar este pedido</button>` : '<span class="chip ok">Ligado</span>'}
              ${o.track ? `<button class="btn sm" data-ins="${esc(o.track)}">Insertar liga de rastreo</button>` : ''}</div></div>`; }).join('') || '<p class="muted">Sin pedidos.</p>'}
        <button class="btn sm ghost" id="ibxUnlink">Desligar cliente</button>`
      : `<p class="muted">Este número no coincide con ningún cliente. Búscalo por teléfono Telnor, celular, nombre o guía y lígalo.</p>`}
      <form id="ibxLink" class="row" style="gap:6px;margin-top:10px"><input name="q" class="grow" placeholder="Buscar cliente para ligar" /><button class="btn sm">${icon('search')}</button></form><div id="ibxLinkRes"></div>`;
    $$('[data-od]', $('#ibxSide')).forEach((b) => (b.onclick = () => orderDetail(Number(b.dataset.od))));
    $$('[data-ord]', $('#ibxSide')).forEach((b) => (b.onclick = () => upd({ order_id: Number(b.dataset.ord) })));
    $$('[data-ins]', $('#ibxSide')).forEach((b) => (b.onclick = () => { const ta = $('#ibxTxt'); ta.value = (ta.value ? ta.value + ' ' : '') + b.dataset.ins; ta.focus(); }));
    $('#ibxUnlink')?.addEventListener('click', () => upd({ customer_id: null }));
    $('#ibxLink').onsubmit = async (e) => {
      e.preventDefault();
      const q = e.target.q.value.trim();
      if (q.length < 3) return;
      try {
        const r = await GET('/api/customers?q=' + encodeURIComponent(q) + '&limit=8');
        const list = Array.isArray(r) ? r : r.rows || r.customers || [];
        $('#ibxLinkRes').innerHTML = list.slice(0, 8).map((x) => `<button class="btn sm block" style="margin-top:4px;text-align:left" data-cu="${x.id}">${esc(x.name)} <small class="muted">${esc(x.external_id || x.phone || '')}</small></button>`).join('') || '<small class="muted">Sin resultados</small>';
        $$('[data-cu]', $('#ibxLinkRes')).forEach((b) => (b.onclick = () => upd({ customer_id: Number(b.dataset.cu) })));
      } catch (err) { toast(err.message, 'bad'); }
    };
  };
  $$('#ibxF button').forEach((b) => (b.onclick = () => { ibxState.f = b.dataset.f; $$('#ibxF button').forEach((x) => x.classList.toggle('on', x === b)); drawList(); }));
  let qT;
  $('#ibxQ').addEventListener('input', (e) => { clearTimeout(qT); qT = setTimeout(() => { ibxState.q = e.target.value.trim(); drawList(); }, 300); });
  await Promise.all([drawList(), drawConv()]);
  ibxTimer = setInterval(() => { if (!$('#ibx')) return clearInterval(ibxTimer); if (document.hidden) return; drawList(); drawConv(true); }, 8000);
}
// Aviso en el menú: conversaciones por contestar (rojo si alguna lleva más del tiempo de alerta)
let inboxBadgeTimer = null;
async function refreshInboxBadge() {
  if (!store.user || driverMode() || !['admin', 'despachador'].includes(store.user.role)) return;
  try {
    const r = await GET('/api/inbox/summary');
    const a = $('.nav a[href="#/inbox"]');
    if (!a) return;
    a.querySelector('.nav-badge')?.remove();
    if (r.pending) a.insertAdjacentHTML('beforeend', `<b class="nav-badge ${r.late ? '' : 'soft'}" title="${r.pending} por contestar${r.late ? `, ${r.late} con más de ${r.alert_min} min` : ''}">${r.pending}</b>`);
    const prev = Number(sessionStorage.getItem('ibxLate') || 0);
    if (r.late > prev) toast(`💬 ${r.late} cliente(s) esperan respuesta en el Inbox hace más de ${r.alert_min} min`, 'bad');
    sessionStorage.setItem('ibxLate', String(r.late));
  } catch {}
}
function startInboxBadge() { clearInterval(inboxBadgeTimer); refreshInboxBadge(); inboxBadgeTimer = setInterval(() => { if (!document.hidden) refreshInboxBadge(); }, 30000); }
// Abrir el chat de WhatsApp de un cliente desde su pedido
async function openInboxFor(customerId, orderId) {
  try { const r = await POST('/api/inbox/start', { customer_id: customerId, order_id: orderId }); location.hash = '#/inbox/' + r.id; } catch (e) { toast(e.message, 'bad'); }
}

async function viewMessages(v) {
  v.innerHTML = topbar('Mensajes a clientes', store.user.role === 'admin' ? `<a class="btn" href="#/settings?tab=notif">${icon('cog')} Configurar canales</a>` : '',
    'SMS, WhatsApp y correos automáticos durante el envío y la entrega.') + `
  <div id="msgBanner"></div>
  <div class="grid g4" id="msgStats"></div>
  <div class="card" style="margin-top:14px">
    <form class="toolbar" id="msF">
      <label class="search">${icon('search')}<input name="q" type="search" placeholder="Guía, cliente, teléfono o correo…" value="${esc(msgState.q)}" /></label>
      <select name="channel"><option value="">Todos los canales</option>${Object.entries(CH_LABEL).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
      <select name="event"><option value="">Todos los avisos</option>${Object.entries(EVENT_LABEL).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
      <select name="status"><option value="">Todos los estados</option>${Object.entries(MSG_STATUS).map(([k, l]) => `<option value="${k}">${l[0]}</option>`).join('')}</select>
    </form>
    <div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Guía / cliente</th><th>Aviso</th><th>Canal</th><th>Destinatario</th><th>Estado</th><th></th></tr></thead><tbody id="msRows"></tbody></table></div>
    <div class="pager" id="msMore"></div></div>`;
  const f = $('#msF');
  for (const k of ['channel', 'event', 'status']) f[k].value = msgState[k];
  let offset = 0;
  let rows = [];
  const load = async (reset) => {
    if (reset) { offset = 0; rows = []; $('#msRows').innerHTML = ''; }
    const r = await GET('/api/messages?' + new URLSearchParams({ ...msgState, limit: 40, offset }));
    const st = Object.fromEntries(r.stats.map((x) => [x.status, x.n]));
    $('#msgStats').innerHTML = [['enviado', 'Enviados (24 h)'], ['simulado', 'Simulados (24 h)'], ['pendiente', 'En cola'], ['error', 'Con error']].map(([k, l]) => `<div class="card kpi"><div class="label">${l}</div><div class="value" style="${k === 'error' && st[k] ? 'color:var(--bad)' : ''}">${st[k] || 0}</div></div>`).join('');
    GET('/api/messages/devices').then((ds) => {
      if (!ds.length || !$('#msgStats')) return;
      $('#msgDev')?.remove();
      $('#msgStats').insertAdjacentHTML('afterend', `<div class="card" id="msgDev" style="margin-top:12px"><div class="row between"><h3 style="margin:0">${icon('phone')} Teléfonos que envían SMS</h3><small class="muted">tope ${ds[0].cap} por línea al día · se reparte entre los conectados</small></div>
        <div class="grid g3" style="margin-top:8px">${ds.map((d) => `<div><div class="row between"><b>${esc(d.name || d.id)}</b><span class="chip ${d.online ? 'ok' : 'off'}">${d.online ? 'Conectado' : 'Sin conexión'}</span></div>
          <div class="progress" style="margin:6px 0"><i style="width:${Math.min(100, (d.today / d.cap) * 100)}%;background:${d.today >= d.cap ? 'var(--bad)' : d.today >= d.cap * 0.8 ? 'var(--warn)' : 'var(--ok)'}"></i></div>
          <small class="muted">${d.today} de ${d.cap} SMS hoy${d.lastSeen ? ' · visto ' + fmtDT(d.lastSeen) : ''}</small></div>`).join('')}</div></div>`);
    }).catch(() => {});
    $('#msgBanner').innerHTML = !st.enviado && st.simulado ? `<div class="info-bar">${icon('info')} Los canales están en <b>modo simulación</b>: los mensajes se registran pero no salen. ${store.user.role === 'admin' ? '<a href="#/settings?tab=notif">Configura SMS, WhatsApp y correo</a>.' : 'Pide al administrador que configure los proveedores.'}</div>` : '';
    const start = rows.length;
    rows.push(...r.rows);
    offset += r.rows.length;
    $('#msRows').insertAdjacentHTML('beforeend', r.rows.map((x, i) => `<tr class="click" data-i="${start + i}"><td><small>${fmtDT(x.created_at)}</small></td>
      <td><b class="mono">${esc(x.tracking_code || '—')}</b><br><small class="muted">${esc(x.customer_name || '')}</small></td><td>${EVENT_LABEL[x.event] || esc(x.event)}</td>
      <td>${icon(x.channel === 'email' ? 'mail' : x.channel === 'whatsapp' ? 'chat' : 'phone')} ${CH_LABEL[x.channel]}</td><td><small>${esc(x.recipient)}</small></td>
      <td>${msgChip(x.status, x.gw_state)}${x.error ? `<br><small style="color:var(--bad)">${esc(x.error.slice(0, 60))}</small>` : ''}</td>
      <td class="r">${['error', 'simulado'].includes(x.status) ? `<button class="btn sm" data-retry="${x.id}">Reintentar</button>` : ''}</td></tr>`).join('') || (start ? '' : '<tr><td colspan="7" class="empty">Aún no hay mensajes</td></tr>'));
    $('#msMore').innerHTML = `<small class="muted">${offset} de ${r.total}</small>${offset < r.total ? '<button class="btn sm" id="msNext">Ver más</button>' : ''}`;
    $('#msNext')?.addEventListener('click', () => load(false));
  };
  $('#msRows').onclick = async (ev) => {
    const rb = ev.target.closest('[data-retry]');
    if (rb) { ev.stopPropagation(); try { await POST(`/api/messages/${rb.dataset.retry}/retry`); toast('Reenviando…', 'ok'); setTimeout(() => load(true), 1500); } catch (e) { toast(e.message, 'bad'); } return; }
    const tr = ev.target.closest('[data-i]');
    if (!tr) return;
    const x = rows[tr.dataset.i];
    modal(`${CH_LABEL[x.channel]} · ${EVENT_LABEL[x.event]}`, `<div class="stack"><div class="row">${msgChip(x.status)}<small class="muted">Para ${esc(x.recipient)} · ${fmtDT(x.created_at)}</small></div>
      ${x.subject ? `<b>${esc(x.subject)}</b>` : ''}<div class="msg-bubble ${x.channel}">${esc(x.body)}</div>
      ${x.error ? `<div class="login-err">${esc(x.error)}</div>` : ''}${x.provider_ref ? `<small class="muted">Referencia del proveedor: ${esc(x.provider_ref)}</small>` : ''}</div>`);
  };
  let t;
  f.oninput = (e) => { clearTimeout(t); t = setTimeout(() => { Object.assign(msgState, Object.fromEntries(new FormData(f))); load(true); }, e.target.name === 'q' ? 300 : 0); };
  f.onsubmit = (e) => e.preventDefault();
  await load(true);
}

// ================= REPARTIDOR =================
// Rastreo GPS: envía la posición cada 20 s o al moverse 60 m (cada 8 s mínimo); en navegación, cada 10 s.
const GPS = { state: 'off', acc: null, at: 0, sentAt: 0, last: null, sentPos: null, fast: false };
let watchId = null;
function gpsLabel() {
  if (!navigator.geolocation) return ['Este dispositivo no tiene GPS', 'off'];
  if (GPS.state === 'denied') return ['Ubicación bloqueada: actívala en los permisos del navegador', 'off'];
  if (GPS.state === 'on') return [`GPS activo · ±${Math.round(GPS.acc || 0)} m · enviado ${GPS.sentAt ? ago(new Date(GPS.sentAt).toISOString().replace('T', ' ').slice(0, 19)) : 'pendiente'}`, 'ok'];
  if (GPS.state === 'wait') return ['Buscando señal GPS…', 'warn'];
  return ['GPS apagado', 'off'];
}
function paintGps() {
  const [t, c] = gpsLabel();
  $$('[data-gps]').forEach((el) => { el.className = 'gps-pill ' + c; el.textContent = t; });
  $$('.gps-dot').forEach((el) => (el.dataset.s = c));
}
function sendLocation(force) {
  const p = GPS.last;
  if (!p || !navigator.onLine) return;
  const now = Date.now();
  const moved = GPS.sentPos ? haversineM(GPS.sentPos, p) : Infinity;
  const every = GPS.fast ? 10000 : 20000;
  if (!force && now - GPS.sentAt < 8000) return;
  if (!force && now - GPS.sentAt < every && moved < 60) return;
  GPS.sentAt = now;
  GPS.sentPos = { lat: p.lat, lng: p.lng };
  POST('/api/my/location', p).then(paintGps).catch(() => {});
}
function haversineM(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const gpsListeners = new Set();
function startTracking() {
  if (watchId != null || !navigator.geolocation || !driverMode()) return;
  GPS.state = 'wait'; paintGps();
  watchId = navigator.geolocation.watchPosition((p) => {
    GPS.state = 'on';
    GPS.acc = p.coords.accuracy;
    GPS.at = Date.now();
    GPS.last = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, speed: p.coords.speed, heading: p.coords.heading };
    sendLocation();
    paintGps();
    gpsListeners.forEach((fn) => fn(GPS.last));
  }, (err) => { GPS.state = err.code === 1 ? 'denied' : 'wait'; paintGps(); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
}
function stopTracking() { if (watchId != null) navigator.geolocation.clearWatch(watchId); watchId = null; GPS.state = 'off'; }
setInterval(() => { if (watchId != null) { sendLocation(); paintGps(); } }, 15000);

function checkBanner() {
  GET('/api/my/check').then((r) => {
    const b = $('#ckBanner');
    if (!b || !r.vehicles.length) return;
    b.innerHTML = r.check
      ? `<a class="ck-banner ok" href="#/check">${icon('check')} Checklist de hoy: ${esc(r.check.vehicle_name)} · ${r.check.passed ? 'aprobado' : 'con observaciones'}</a>`
      : `<a class="ck-banner ${r.required ? 'bad' : 'warn'}" href="#/check">${icon('truck')} <span><b>Llena el checklist de tu unidad</b>${r.required ? ' · requerido por seguridad antes de cargar' : ''}</span>${icon('chev')}</a>`;
  }).catch(() => {});
}
async function viewMyRoute(v) {
  const tdy = today();
  const sel = window.__myDate || tdy;
  const preview = sel !== tdy;
  const [r, rates, dates] = await Promise.all([GET('/api/my/route' + (preview ? '?date=' + sel : '')), GET('/api/my/rates').catch(() => null), GET('/api/my/route/dates').catch(() => [])]);
  // días con ruta asignada: hoy y los siguientes (también puede elegir cualquier fecha)
  const dayLbl = (d) => (d === tdy ? 'Hoy' : new Date(d + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }));
  const days = [...new Set([tdy, sel, ...dates.filter((d) => d.date >= tdy).map((d) => d.date)])].sort();
  const dateBar = `<div class="row" style="gap:6px;overflow-x:auto;flex-wrap:nowrap;margin-bottom:12px;padding-bottom:4px">${days.map((d) => { const x = dates.find((y) => y.date === d); return `<button type="button" class="btn sm${d === sel ? ' primary' : ''}" data-day="${d}" style="white-space:nowrap;flex:none">${dayLbl(d)}${x ? ` · ${x.stops}` : ''}</button>`; }).join('')}<input type="date" id="myDay" value="${sel}" title="Elegir otra fecha" style="width:auto;flex:none" /></div>`;
  const bindDates = () => {
    $$('[data-day]', v).forEach((b) => (b.onclick = () => { window.__myDate = b.dataset.day === tdy ? null : b.dataset.day; render(); }));
    const i = $('#myDay', v);
    if (i) i.onchange = () => { if (i.value) { window.__myDate = i.value === tdy ? null : i.value; render(); } };
  };
  const nextDay = dates.find((d) => d.date > tdy && d.open > 0);
  window.__rates = rates;
  const queued = await outbox.list();
  const queuedIds = new Set(queued.filter((q) => !q.err).map((q) => outbox.orderId(q)));
  startTracking();
  checkBanner();
  const findBtn = preview ? '' : `<div id="goalCard"></div><div id="supNote"></div><div class="row" style="gap:8px;margin-bottom:12px"><a class="btn primary grow" href="#/new-customer">${icon('search')} Buscar cliente y entregarle</a><a class="btn" href="#/support">${icon('chat')} Soporte</a></div>`;
  if (!preview) setTimeout(() => { supportNotice(v); goalCard(v); }, 0);
  if (!r) { v.innerHTML = topbar('Mi ruta') + `<span data-gps></span><div id="ckBanner"></div>${outbox.bar(queued)}${dateBar}${findBtn}<div class="card empty">${icon('truck')}<p>No tienes ruta asignada ${preview ? 'para el ' + dayLbl(sel) : 'para hoy'}.</p>${!preview && nextDay ? `<button type="button" class="btn primary" data-day="${nextDay.date}">Ver tu ruta del ${dayLbl(nextDay.date)} · ${nextDay.stops} parada${nextDay.stops === 1 ? '' : 's'}</button>` : ''}</div>`; paintGps(); bindDates(); return; }
  const open = r.stops.filter((s) => ['asignado', 'cargado'].includes(s.status) && !queuedIds.has(s.id));
  const done = r.stops.filter((s) => s.status === 'entregado').length;
  const fail = r.stops.filter((s) => s.status === 'fallido').length;
  const notLoaded = r.stops.filter((s) => s.status === 'asignado').length;
  const next = open[0];
  v.innerHTML = topbar('Mi ruta', preview ? '' : `<button class="btn sm" id="reopt">⚡ Re-optimizar desde aquí</button>`) + `
  <span data-gps></span><div id="ckBanner"></div>
  ${dateBar}
  ${preview ? `<div class="info-bar" style="margin-bottom:12px">📅 Vista previa de tu ruta del <b>${dayLbl(sel)}</b>. Ese día podrás iniciarla y registrar las entregas.</div>` : ''}
  ${!navigator.onLine ? '<div class="offline-bar">Sin conexión. Puedes seguir registrando entregas.</div>' : ''}
  ${outbox.bar(queued)}
  ${findBtn}
  ${rates?.entrega ? `<div class="info-bar" style="margin-bottom:12px">💲 Tu tarifa: <b>${money(rates.entrega)}</b> por entrega${rates.visita ? ` · <b>${money(rates.visita)}</b> por visita sin entrega` : ''}. Puedes no tomar cualquier servicio sin penalización.</div>` : ''}
  ${!preview && r.status === 'planificada' && open.length ? `<div class="card" style="margin-bottom:12px;border:2px solid var(--brand,#1d5a96)"><div class="row between"><div><b style="font-size:17px">Ruta lista: ${open.length} parada${open.length === 1 ? '' : 's'}</b><br><small class="muted">Al iniciar se avisa a tus clientes que vas en camino y a la primera parada que llegas pronto.</small></div>
      <button class="btn primary lg" id="startRoute">▶ Iniciar ruta</button></div></div>`
    : r.started_at ? `<div class="info-bar" style="margin-bottom:12px">${icon('route')} Ruta en curso desde las ${new Date(r.started_at.replace(' ', 'T') + 'Z').toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</div>` : ''}
  ${preview ? '' : next ? `<div class="card next-card">
    <small class="muted">Siguiente parada · ${next.stop_seq} de ${r.stops.length}${next.eta ? ' · llegada estimada ' + esc(next.eta) : ''}</small>
    <h2 style="margin:4px 0 2px">${esc(next.customer_name)}</h2><div>${esc(next.address)}</div>${next.address_reference ? `<small class="muted">${esc(next.address_reference)}</small>` : ''}
    <div class="tels">${phonesLine(next)}</div>
    ${geoChk(next.geo_quality) ? `<div style="margin-top:6px">${geoWarn(next.geo_quality)}<br><small class="muted">Al llegar al domicilio toca <b>📍 Estoy aquí</b> para dejar la ubicación correcta.</small> <button class="btn sm" data-here="${next.id}">📍 Estoy aquí</button></div>` : ''}
    ${next.cod_amount ? `<div class="offline-bar" style="margin:8px 0 0">Cobrar ${money(next.cod_amount)}</div>` : ''}
    <div class="row" style="margin-top:12px"><a class="btn primary lg grow" data-nav="${next.id}" href="#/nav/${next.id}">${icon('nav')} Navegar${navPref() !== 'app' ? ' · ' + NAV_NAME[navPref()] : ''}</a><a class="btn ok lg" href="#/deliver/${next.id}">${icon('check')} Entregar</a></div>
    ${next.customer_phone ? `<div class="row" style="margin-top:8px;gap:6px"><a class="btn grow" href="tel:${esc(next.customer_phone)}">${icon('phone')} Llamar</a>${smsBtn(next, 'grow')}<a class="btn grow" target="_blank" rel="noopener" href="${esc(waLink(next.customer_phone, arrivingText(next)))}">${icon('chat')} WhatsApp</a></div>` : ''}
    <div class="row" style="margin-top:8px"><button type="button" class="btn grow" data-later="${next.id}">⏰ El cliente pidió más tarde</button></div>
  </div>` : `<div class="card empty">${icon('check')}<p><b>¡Ruta terminada!</b><br>No quedan paradas por visitar.</p></div>`}
  <div class="card" style="margin:12px 0">
    <div class="row between"><b>${r.stops.length} paradas · ${fmtN(r.distance_km, 1)} km · ~${fmtN(r.est_minutes / 60, 1)} h</b>${badge(r.status)}</div>
    <div class="progress" style="margin:10px 0 6px"><i style="width:${(done / r.stops.length) * 100}%;background:var(--ok)"></i><i style="width:${(fail / r.stops.length) * 100}%;background:var(--bad)"></i></div>
    <small class="muted">${done} entregadas · ${fail} fallidas · ${open.length} por visitar</small>
    ${notLoaded && !preview ? `<a href="#/load" class="btn block" style="margin-top:10px;background:var(--warn-soft);color:var(--warn);border-color:transparent">${icon('truck')} Faltan ${notLoaded} paquetes por escanear al vehículo</a>` : ''}
    ${open.length > 1 ? `<div class="row" style="margin-top:10px"><a class="btn grow" target="_blank" rel="noopener" href="${gmapsUrl(open)}">${icon('route')} Ruta completa en Google Maps</a></div>` : ''}
  </div>
  <div id="mymapBox" class="mymap-box"><div id="mymap" class="map sm"></div>
    <button type="button" class="btn sm mymap-tgl" id="myMapFull" aria-label="Ampliar mapa">⛶ Ampliar mapa</button>
    <div class="mymap-hint">Toca un pin: Navegar, Entregar o No entregado</div></div>
  <div class="card" style="padding:0">${r.stops.map((s) => {
    const q = queuedIds.has(s.id);
    const cls = s.status === 'entregado' || q ? 'done' : s.status === 'fallido' ? 'fail' : s === next ? 'next' : '';
    const actionable = ['asignado', 'cargado'].includes(s.status) && !q && !preview;
    return `<div class="stop ${cls}"><div class="n">${s.status === 'entregado' || q ? '✓' : s.status === 'fallido' ? '✕' : s.stop_seq}</div><div>
      <div class="row between"><span class="addr">${esc(s.customer_name)}</span><span class="num muted">${esc(s.eta || '')}</span></div>
      <div>${esc(s.address)}</div>${s.address_reference ? `<small class="muted">${esc(s.address_reference)}</small><br>` : ''}${geoChk(s.geo_quality) && actionable ? `${geoWarn(s.geo_quality)}<br>` : ''}<div class="tels">${phonesLine(s)}</div>
      <small class="muted">${esc(s.tracking_code)} ${s.appointment_time ? `· <b>⏰ ${esc(s.appointment_time)}</b>` : s.window_start ? `· recibe ${s.window_start}–${s.window_end}` : ''} ${s.cod_amount ? `· <b style="color:var(--warn)">Cobrar ${money(s.cod_amount)}</b>` : ''}</small>
      ${isPrio(s) ? ' ' + prioBadge(s) : ''} ${String(s.retry_at || '').slice(0, 10) === today() && actionable ? `<span class="badge b-cargado" title="Estaba ausente a las ${esc(String(s.retry_at).slice(11, 16))}">🔁 Reintento</span>` : ''} ${q ? '<span class="badge b-cargado">En cola</span>' : badge(s.status)}
      ${actionable ? `<div class="acts">
        ${s.lat != null || s.address ? `<a class="btn sm" data-nav="${s.id}" href="#/nav/${s.id}">${icon('nav')} Navegar</a>` : ''}
        ${s.customer_phone ? `<a class="btn sm" href="tel:${esc(s.customer_phone)}" aria-label="Llamar">${icon('phone')}</a><a class="btn sm" target="_blank" rel="noopener" href="${esc(waLink(s.customer_phone, arrivingText(s)))}">${icon('chat')}</a>${smsBtn(s)}` : ''}${s.customer_phone_alt ? `<a class="btn sm" href="tel:${esc(s.customer_phone_alt)}" aria-label="Llamar al teléfono adicional" title="Teléfono adicional">${icon('phone')}2</a>` : ''}
        ${geoChk(s.geo_quality) ? `<button class="btn sm" data-here="${s.id}" title="Estoy en el domicilio: guardar mi ubicación como la del cliente">📍 Estoy aquí</button>` : ''}<a class="btn sm ok" href="#/deliver/${s.id}">${icon('check')} Entregar</a><button type="button" class="btn sm" data-later="${s.id}" title="El cliente pidió que se le entregue más tarde u otro día">⏰ Más tarde</button><a class="btn sm bad" href="#/fail/${s.id}">No entregado</a></div>` : ''}
    </div></div>`;
  }).join('')}</div>`;
  paintGps();
  bindDates();
  const map = makeMap($('#mymap'));
  // en el mapa: cada parada abierta trae sus botones (navegar, entregar, no entregado) para atenderla en cualquier orden
  const pinActs = (s) => (['asignado', 'cargado'].includes(s.status) && !queuedIds.has(s.id) && !preview
    ? `<div class="tels" style="margin-top:6px">${phonesLine(s)}</div><div class="row pin-acts" style="margin-top:8px;gap:6px;flex-wrap:wrap">
      <button type="button" class="btn sm" data-pnav="${s.id}">${icon('nav')} Navegar</button>
      <a class="btn sm ok" href="#/deliver/${s.id}">${icon('check')} Entregar</a>
      <button type="button" class="btn sm" data-plater="${s.id}">⏰ Más tarde</button>
      <button type="button" class="btn sm bad" data-pfail="${s.id}">No entregado</button></div>` : '');
  drawRoute(map, r.stops, undefined, { depotLL: r.depot_lat != null ? [r.depot_lat, r.depot_lng] : null, popupExtra: pinActs });
  // ampliar el mapa a toda la pantalla (y volver)
  const box = $('#mymapBox', v);
  const setFull = (on) => {
    box.classList.toggle('full', on);
    document.body.classList.toggle('mymap-open', on);
    $('#myMapFull', v).innerHTML = on ? '✕ Cerrar mapa' : '⛶ Ampliar mapa';
    setTimeout(() => { map.invalidateSize(); if (map._lastFit) map.fitBounds(...map._lastFit); }, 60);
  };
  $('#myMapFull', v).onclick = () => setFull(!box.classList.contains('full'));
  window.addEventListener('hashchange', () => document.body.classList.remove('mymap-open'), { once: true });
  map.on('popupopen', (ev) => {
    const el = ev.popup.getElement();
    if (!el) return;
    $$('[data-pnav]', el).forEach((b) => (b.onclick = () => { const a = $(`[data-nav="${b.dataset.pnav}"]`, v); setFull(false); if (a) a.click(); else location.hash = '#/nav/' + b.dataset.pnav; }));
    $$('[data-pfail]', el).forEach((b) => (b.onclick = () => { const st = r.stops.find((x) => String(x.id) === b.dataset.pfail); map.closePopup(); quickFail(st); }));
    $$('[data-plater]', el).forEach((b) => (b.onclick = () => { const st = r.stops.find((x) => String(x.id) === b.dataset.plater); map.closePopup(); setFull(false); laterDlg(st); }));
  });
  let meMk = null;
  const showMe = (p) => { if (!$('#mymap')) return gpsListeners.delete(showMe); if (meMk) meMk.setLatLng([p.lat, p.lng]); else meMk = L.marker([p.lat, p.lng], { icon: meIcon(), zIndexOffset: 1000 }).addTo(map); };
  if (GPS.last) showMe(GPS.last);
  gpsListeners.add(showMe);
  $('#startRoute')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (!(await confirmDlg(`¿Iniciar tu ruta? Se avisará a tus ${open.length} cliente(s) que vas en camino.`))) return;
    btn.disabled = true;
    try {
      const x = await POST('/api/my/route/start', {});
      toast(`Ruta iniciada · ${x.notified} cliente(s) avisados${x.first_notified ? ' · la primera parada sabe que llegas pronto' : ''}`, 'ok');
      render();
    } catch (er) {
      btn.disabled = false;
      toast(er.message, 'bad');
      if (/checklist/i.test(er.message)) location.hash = '#/check';
    }
  });
  // Navegar: abre Google Maps (o Waze) directo; "Mapa de la app" usa el navegador interno
  $('#topbar-nav-pref')?.remove();
  $('.topbar .actions', v)?.insertAdjacentHTML('afterbegin', `<label class="row" id="topbar-nav-pref" style="gap:4px" title="Con qué app navegar en este teléfono"><small class="muted">Navegar con</small><select id="navSel" style="width:auto"><option value="google">Google Maps</option><option value="waze">Waze</option>${IS_IOS ? '<option value="apple">Apple Maps</option>' : ''}<option value="app">Mapa de la app</option></select></label>`);
  if ($('#navSel')) { $('#navSel').value = navPref(); $('#navSel').onchange = (e) => { try { localStorage.setItem('navApp', e.target.value); } catch {} toast(`Navegarás con ${e.target.selectedOptions[0].text}`, 'ok'); render(); }; }
  $$('[data-nav]', v).forEach((a) => (a.onclick = (e) => {
    const app = navPref();
    if (app === 'app') return; // navegador interno
    e.preventDefault();
    const st = r.stops.find((x) => String(x.id) === a.dataset.nav);
    // aviso "tu repartidor está cerca" (si ya va cargado), con tiempo estimado desde la ubicación actual
    if (st.status === 'cargado') {
      const p = GPS.last;
      const mins = p && st.lat != null ? Math.max(3, Math.round((haversineM(p, st) * (Number(SETTINGS.road_factor) || 1.35)) / 1000 / (Number(SETTINGS.avg_speed_kmh) || 22) * 60)) : 15;
      POST(`/api/orders/${st.id}/arriving`, { minutes: mins }).catch(() => {});
    }
    if (driverPhoneDay()) { notifyFromPhone(st, 'arriving').then(() => openNav(st, app)); return; }
    openNav(st, app);
  }));
  // "Estoy aquí": el repartidor fija la ubicación del cliente con su GPS
  // rechazar un servicio: regresa a la oficina para reasignarlo, sin penalización
  $$('[data-later]', v).forEach((b) => (b.onclick = () => laterDlg(r.stops.find((x) => String(x.id) === b.dataset.later))));
  $$('[data-decline]', v).forEach((b) => (b.onclick = async () => {
    if (!(await confirmDlg('¿No tomar este servicio? Regresa a la oficina para que lo asignen a alguien más. No tiene ninguna penalización.'))) return;
    try { await POST(`/api/my/orders/${b.dataset.decline}/decline`, {}); toast('Listo: el servicio regresó a la oficina', 'ok'); render(); } catch (e) { toast(e.message, 'bad'); }
  }));
  $$('[data-here]', v).forEach((b) => (b.onclick = async () => {
    const st = r.stops.find((x) => String(x.id) === b.dataset.here);
    b.disabled = true;
    const p = await getPosition(12000) || GPS.last;
    if (!p) { b.disabled = false; return toast('No se obtuvo tu ubicación GPS. Activa la ubicación del teléfono.', 'bad'); }
    if (!(await confirmDlg(`¿Estás en el domicilio de ${st.customer_name}? Se guardará tu ubicación actual como la del cliente${p.acc ? ` (precisión ±${Math.round(p.acc)} m)` : ''}.`))) { b.disabled = false; return; }
    try { await POST(`/api/orders/${st.id}/location`, { lat: p.lat, lng: p.lng }); toast('Ubicación del cliente guardada. ¡Gracias!', 'ok'); render(); }
    catch (er) { b.disabled = false; toast(er.message, 'bad'); }
  }));
  if ($('#reopt')) $('#reopt').onclick = async () => {
    const p = GPS.last || (await getPosition());
    try { const o = await POST(`/api/routes/${r.id}/optimize`, p ? { lat: p.lat, lng: p.lng } : {}); toast(`Ruta re-optimizada: ${o.distance_km} km restantes`, 'ok'); render(); } catch (e) { toast(e.message, 'bad'); }
  };
}
const meIcon = (heading) => L.divIcon({ className: '', html: `<div class="me-pin"${heading != null && !isNaN(heading) ? ` style="--h:${heading}deg"` : ''}><i></i></div>`, iconSize: [26, 26], iconAnchor: [13, 13] });

// ---------- Navegación a la parada (mapa en vivo + indicaciones por calles) ----------
let navWatch = null;
let wakeLock = null;
function stopNav() {
  gpsListeners.forEach((fn) => fn.__nav && gpsListeners.delete(fn));
  GPS.fast = false;
  try { wakeLock?.release(); } catch {}
  wakeLock = null;
}
const MOD = { left: 'a la izquierda', right: 'a la derecha', 'slight left': 'ligeramente a la izquierda', 'slight right': 'ligeramente a la derecha', 'sharp left': 'cerrado a la izquierda', 'sharp right': 'cerrado a la derecha', straight: 'derecho', uturn: 'en U' };
function stepText(st) {
  if (st.text) return st.text;
  const m = st.maneuver || {};
  const on = st.name ? ` por ${st.name}` : '';
  const md = MOD[m.modifier] || '';
  switch (m.type) {
    case 'depart': return `Avanza${on}`;
    case 'arrive': return 'Llegas a tu destino';
    case 'roundabout': case 'rotary': case 'roundabout turn': return `En la glorieta toma la ${m.exit || 1}.ª salida${on}`;
    case 'merge': return `Incorpórate${on}`;
    case 'on ramp': return `Toma la entrada${on}`;
    case 'off ramp': return `Toma la salida${on}`;
    case 'fork': return `En la bifurcación mantente ${md}${on}`;
    case 'end of road': return `Al final de la calle gira ${md}${on}`;
    case 'continue': case 'new name': return m.modifier && m.modifier !== 'straight' ? `Continúa ${md}${on}` : `Sigue derecho${on}`;
    default: return m.modifier === 'uturn' ? `Da vuelta en U${on}` : m.modifier === 'straight' ? `Sigue derecho${on}` : `Gira ${md}${on}`;
  }
}
const stepIcon = (st) => { const md = st.maneuver?.modifier || ''; return st.maneuver?.type === 'arrive' ? '🏁' : md.includes('left') ? '↰' : md.includes('right') ? '↱' : md === 'uturn' ? '⤺' : '↑'; };
const fmtDist = (m) => (m == null ? '—' : m >= 1000 ? `${fmtN(m / 1000, 1)} km` : `${Math.max(10, Math.round(m / 10) * 10)} m`);

// El cliente llamó y pidió que se le entregue más tarde (hoy a otra hora u otro día): no es entrega fallida
function laterDlg(s, after) {
  const lbl = (d) => (d === today() ? 'hoy' : new Date(d + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'short' }));
  const pad = (n) => String(n).padStart(2, '0');
  const inH = (h) => { const d = new Date(Date.now() + h * 3600e3); return d.toLocaleDateString('en-CA') === today() ? `${pad(d.getHours())}:${pad(d.getMinutes() < 30 ? 0 : 30)}` : '20:00'; };
  const tmw = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toLocaleDateString('en-CA'); })();
  const m = modal('Entregar más tarde', `<div class="stack">
    <small class="muted">${esc(s.customer_name)} · ${esc(s.tracking_code)}</small>
    <div class="info-bar">El cliente pidió que se le entregue después. <b>No cuenta como entrega fallida</b> y se le avisa la nueva hora.</div>
    <b>¿Cuándo?</b>
    <div class="grid g2" style="gap:8px">
      <button type="button" class="btn lg" data-lt="h1">⏱ En 1 hora</button>
      <button type="button" class="btn lg" data-lt="h2">⏱ En 2 horas</button>
      <button type="button" class="btn lg" data-lt="today">🕒 Hoy a otra hora</button>
      <button type="button" class="btn lg" data-lt="tmw">📅 Mañana</button>
      <button type="button" class="btn lg" data-lt="other" style="grid-column:1/-1">📅 Otro día</button></div>
    <div class="grid g2"><label class="f">Día<input type="date" id="ltDate" min="${today()}" value="${today()}" /></label><label class="f">Hora acordada<input type="time" id="ltTime" value="${inH(1)}" /></label></div>
    <label id="ltKeepBox" style="display:none;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" id="ltKeep" checked style="width:22px;height:22px" /> <span>Dejarlo en <b>mi ruta</b> de ese día (si no, la oficina lo asigna)</span></label>
    <input id="ltNotes" maxlength="200" placeholder="Lo que pidió el cliente (opcional)" autocomplete="off" />
    <small class="muted" id="ltTxt"></small>
    <button class="btn primary lg block" id="ltGo">⏰ Guardar nueva hora</button></div>`, { sheet: true });
  const D = $('#ltDate', m.el), T = $('#ltTime', m.el);
  const upd = () => {
    const other = D.value && D.value !== today();
    $('#ltKeepBox', m.el).style.display = other ? 'flex' : 'none';
    $('#ltTxt', m.el).innerHTML = !D.value ? '' : other ? `Sale de tu ruta de hoy y queda para el <b>${esc(lbl(D.value))}</b>${T.value ? ' a las ' + esc(T.value) : ''}.` : `Se queda en tu ruta de hoy, al final, con hora <b>${esc(T.value || 'por confirmar')}</b>.`;
  };
  $$('[data-lt]', m.el).forEach((b) => (b.onclick = () => {
    $$('[data-lt]', m.el).forEach((x) => x.classList.toggle('primary', x === b));
    const k = b.dataset.lt;
    if (k === 'h1' || k === 'h2') { D.value = today(); T.value = inH(k === 'h1' ? 1 : 2); }
    else if (k === 'today') { D.value = today(); T.focus(); }
    else if (k === 'tmw') { D.value = tmw; T.value = ''; }
    else { D.value = ''; T.value = ''; D.focus(); }
    upd();
  }));
  D.onchange = upd; T.onchange = upd; upd();
  $('#ltGo', m.el).onclick = async (e) => {
    const btn = e.currentTarget;
    if (!D.value) return toast('Elige el día', 'bad');
    if (D.value < today()) return toast('El día debe ser hoy o después', 'bad');
    if (D.value === today() && !T.value) return toast('Indica la hora acordada para hoy', 'bad');
    btn.disabled = true;
    try {
      const r = await POST(`/api/orders/${s.id}/client-reschedule`, { date: D.value, time: T.value || null, notes: $('#ltNotes', m.el).value.trim(), keep_mine: D.value !== today() && $('#ltKeep', m.el).checked });
      toast(r.same_day ? `Listo: entrega a las ${T.value}, quedó al final de tu ruta` : r.kept?.ok ? `Listo: quedó en tu ruta del ${lbl(D.value)}` : `Reprogramado para el ${lbl(D.value)}${r.kept && !r.kept.ok ? ' (la oficina lo asignará: ' + r.kept.reason + ')' : ''}`, 'ok');
      m.close(); after ? after() : render();
    } catch (er) { btn.disabled = false; toast(er.message, 'bad'); }
  };
}

// No entregado rápido (hoja inferior): motivo de un toque; "Cliente ausente" pide haber llamado y la foto de la fachada
function quickFail(s) {
  const ICON = { 'Cliente ausente': '🚪', 'Dirección incorrecta': '📍', 'Rechazado por cliente': '✋', 'No es cliente Telnor': '🚫', 'Zona de riesgo / sin acceso': '⚠️', 'Paquete dañado': '📦', 'Reprogramado por cliente': '📅', 'Otro': '…' };
  const m = modal('No entregado', `<div class="stack" id="qfBody">
    <small class="muted">${esc(s.customer_name)} · ${esc(s.tracking_code)}</small>
    <div class="grid g2" style="gap:8px">${FAIL_REASONS.map((r) => `<button type="button" class="btn lg" data-qr="${esc(r)}" style="height:auto;min-height:56px;white-space:normal;justify-content:flex-start;text-align:left">${ICON[r] || ''} ${esc(r === 'Reprogramado por cliente' ? 'Pidió otro día u hora' : r)}</button>`).join('')}</div>
    <div id="qfStep" class="stack" hidden></div>
    <a class="muted" href="#/fail/${s.id}" style="font-size:13px">Más opciones (formulario completo)</a></div>`, { sheet: true });
  let photo = null, reason = '';
  const pos = () => (GPS.last && Date.now() - GPS.at < 120000 ? GPS.last : null);
  const step = $('#qfStep', m.el);
  const pick = (r) => {
    reason = r; photo = null;
    $$('[data-qr]', m.el).forEach((b) => b.classList.toggle('primary', b.dataset.qr === r));
    const aus = r === 'Cliente ausente', re = r === 'Reprogramado por cliente';
    step.hidden = false;
    step.innerHTML = re ? `<div class="grid g2"><label class="f">Nuevo día<input type="date" id="qfDate" min="${today()}" value="${today()}" /></label><label class="f">Hora acordada (opcional)<input type="time" id="qfTime" /></label></div>
        <small class="muted">No cuenta como entrega fallida. Si es hoy, sigue en tu ruta con esa hora.</small>
        <button class="btn primary lg block" id="qfGo">📅 Reprogramar</button>`
      : `${aus ? `<div class="tels">${phonesLine(s)}</div><label style="display:flex;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" id="qfCall" style="width:24px;height:24px" /> <b>Llamé o envié mensaje y no respondió</b></label>` : ''}
        <label class="btn block ${aus ? 'primary' : ''}">${icon('camera')} ${aus ? 'Foto de la fachada *' : 'Foto (opcional)'}<input type="file" accept="image/*" capture="environment" id="qfPhoto" hidden /></label>
        <img id="qfPrev" class="photo-prev" hidden alt="Foto" />
        <input id="qfNotes" placeholder="Comentario (opcional)" autocomplete="off" />
        <div class="row" style="gap:8px;flex-wrap:wrap">${aus ? '<button class="btn" style="flex:1 1 auto" id="qfLater">🔁 Reintentar más tarde</button>' : ''}<button class="btn bad lg" style="flex:1 1 auto" id="qfGo">Registrar no entregado</button></div>`;
    wirePhoto($('#qfPhoto', step), (d) => { photo = d; $('#qfPrev', step).src = d; $('#qfPrev', step).hidden = false; }, { title: 'Foto del domicilio' });
    $('#qfLater', step)?.addEventListener('click', async (e) => {
      e.currentTarget.disabled = true;
      try { await POST(`/api/orders/${s.id}/retry-later`, { lat: pos()?.lat ?? null, lng: pos()?.lng ?? null }); toast('La parada pasó al final de tu ruta', 'ok'); m.close(); location.hash = '#/my'; }
      catch (er) { e.currentTarget.disabled = false; toast(er.message, 'bad'); }
    });
    $('#qfGo', step).onclick = async (e) => {
      const btn = e.currentTarget;
      if (re) {
        const d = $('#qfDate', step).value; if (!d) return toast('Elige el día', 'bad');
        btn.disabled = true;
        try { const x = await POST(`/api/orders/${s.id}/client-reschedule`, { date: d, time: $('#qfTime', step).value }); toast(x.same_day ? 'Hora acordada guardada' : `Reprogramado para el ${d}`, 'ok'); m.close(); location.hash = '#/my'; }
        catch (er) { btn.disabled = false; toast(er.message, 'bad'); }
        return;
      }
      if (aus && !$('#qfCall', step).checked) return toast('Primero llama o envía mensaje al cliente', 'bad');
      if (photoBusy) return toast('Espera: la foto se está procesando', 'bad');
      if (aus && !photo) return toast('Toma la foto de la fachada', 'bad');
      btn.disabled = true; btn.textContent = 'Registrando…';
      let p = pos(); if (!p) p = await getPosition(6000);
      if (!p && !photo) { btn.disabled = false; btn.textContent = 'Registrar no entregado'; return toast('Sin GPS: toma una foto del domicilio para registrar el intento', 'bad'); }
      const body = { reason, photo, notes: $('#qfNotes', step).value, lat: p?.lat ?? null, lng: p?.lng ?? null, acc: Math.round(p?.acc ?? p?.accuracy ?? 0) || null, contacted: aus || undefined, barcode_verified: false, captured_at: new Date().toISOString() };
      try {
        const x = await postOrQueue(`/api/orders/${s.id}/fail`, body, s.tracking_code);
        m.close();
        if (!x.queued) { toast('No entregado registrado', 'ok'); await notifyFromPhone(s, 'failed', reason).catch(() => {}); }
        location.hash = '#/my';
      } catch (er) { btn.disabled = false; btn.textContent = 'Registrar no entregado'; toast(er.message, 'bad'); }
    };
    step.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $$('[data-qr]', m.el).forEach((b) => (b.onclick = () => pick(b.dataset.qr)));
}

async function viewNavigate(v, id) {
  const r = await GET('/api/my/route');
  const stops = r?.stops || [];
  const open = stops.filter((s) => ['asignado', 'cargado'].includes(s.status));
  const s = stops.find((x) => String(x.id) === String(id)) || open[0];
  if (!s || s.lat == null) { v.innerHTML = topbar('Navegación', '<a href="#/my" class="btn sm">Volver</a>') + `<div class="card empty">${s ? `Este cliente no tiene ubicación en el mapa.<br><br><button class="btn primary" id="navAddrGo">${icon('nav')} Ir por dirección con ${NAV_NAME[navExt()]}</button> <a class="btn" target="_blank" rel="noopener" href="${esc(navUrl(s, navExt() === 'waze' ? 'google' : 'waze'))}">${navExt() === 'waze' ? 'Google Maps' : 'Waze'}</a>` : 'No hay paradas pendientes.'}</div>`; $('#navAddrGo')?.addEventListener('click', () => openNav(s, navExt())); return; }
  const after = open[open.indexOf(s) + 1];
  const dest = { lat: s.lat, lng: s.lng };
  v.innerHTML = `<div class="nav-wrap">
    <div id="navmap" class="navmap"></div>
    <div class="nav-top"><div class="nav-step"><span class="nav-ico" id="nIco">↑</span><div class="grow"><b id="nInstr">Buscando tu ubicación…</b><small id="nStepDist"></small></div></div>
      <div class="nav-sum"><b id="nDist">—</b><span id="nEta"></span></div></div>
    <button class="btn nav-fab" id="recenter" aria-label="Centrar en mi ubicación">${icon('target')}</button>
    <div class="nav-sheet">
      <div class="row between"><div class="grow"><small class="muted">Parada ${s.stop_seq} de ${stops.length} · ${esc(s.tracking_code)}</small>
        <h2 style="margin:2px 0">${esc(s.customer_name)}</h2><div>${esc(s.address)}</div><div class="tels">${phonesLine(s)}</div>${s.address_reference ? `<small class="muted">${esc(s.address_reference)}</small>` : ''}</div>
        <a href="#/my" class="btn sm ghost" aria-label="Cerrar navegación">${icon('x')}</a></div>
      ${s.cod_amount ? `<div class="offline-bar" style="margin:8px 0 0">Cobrar ${money(s.cod_amount)}</div>` : ''}
      <div class="arrive" id="arrive" hidden>${icon('live')} Llegaste al domicilio</div>
      <div class="row" style="margin-top:10px">
        <a class="btn ok lg grow" href="#/deliver/${s.id}">${icon('check')} Entregar</a>
        ${s.customer_phone ? `<a class="btn lg" href="tel:${esc(s.customer_phone)}" aria-label="Llamar">${icon('phone')}</a><a class="btn lg" target="_blank" rel="noopener" href="${esc(waLink(s.customer_phone, `Hola, soy ${firstName(store.user.name)} de ${SETTINGS.company_name}. Voy en camino con tu paquete ${s.tracking_code}.`))}" aria-label="WhatsApp">${icon('chat')}</a>${smsBtn(s, 'lg')}` : ''}
        ${s.customer_phone_alt ? `<a class="btn lg" href="tel:${esc(s.customer_phone_alt)}" aria-label="Llamar al teléfono adicional" title="Teléfono adicional: ${esc(s.customer_phone_alt)}">${icon('phone')} 2</a>` : ''}
      </div>
      <div class="row" style="margin-top:8px">
        ${(() => { const pref = navExt(); const apps = ['google', 'waze', ...(IS_IOS ? ['apple'] : [])].sort((a, b) => (b === pref) - (a === pref));
          return apps.map((a, i) => `<a class="btn ${i ? 'sm' : 'primary'} grow" data-open-nav="${a}" href="${a === 'apple' ? '#' : esc(navUrl(s, a))}"${a === 'apple' ? '' : ' target="_blank" rel="noopener"'}>${i ? '' : icon('nav') + ' Abrir en '}${NAV_NAME[a]}</a>`).join(''); })()}
        <button type="button" class="btn sm bad" id="qFail">✕ No entregado</button>${s.status === 'asignado' ? `<button class="btn sm ghost" data-decline="${s.id}" title="Puedes rechazar un servicio sin ninguna penalización">No tomar este servicio</button>` : ''}</div>
      <details class="nav-steps"><summary>Indicaciones paso a paso</summary><ol id="nSteps"><li class="muted">Calculando…</li></ol></details>
      ${after ? `<small class="muted">Después: ${esc(after.customer_name)} · ${esc(after.address)}</small>` : ''}
    </div></div>`;
  startTracking();
  GPS.fast = true;
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {}
  const map = makeMap($('#navmap'), [dest.lat, dest.lng], 15);
  L.marker([dest.lat, dest.lng], { icon: pinIcon(s.stop_seq || '★', '#e5612a') }).addTo(map);
  const lineLayer = L.layerGroup().addTo(map);
  let me = null;
  let meMk = null;
  let follow = true;
  let route = null;
  let routeFrom = null;
  let routeAt = 0;
  let arrived = false;
  let notified = false;
  $$('[data-open-nav]', v).forEach((a) => (a.onclick = (e) => { e.preventDefault(); openNav(s, a.dataset.openNav); }));
  $('#qFail', v).onclick = () => quickFail(s);
  map.on('dragstart', () => (follow = false));
  $('#recenter').onclick = () => { follow = true; if (me) map.setView([me.lat, me.lng], Math.max(map.getZoom(), 16)); };
  const osrm = (/router\.project-osrm\.org/.test(SETTINGS.osrm_url || '') || !SETTINGS.osrm_url ? 'https://routing.openstreetmap.de/routed-car' : SETTINGS.osrm_url).replace(/\/+$/, '');
  async function fetchRoute(p) {
    routeFrom = p; routeAt = Date.now();
    if (SETTINGS.google_maps === '1' || SETTINGS.road_engine === '1') {
      try {
        const g = await GET(`/api/directions/nav?from=${p.lat},${p.lng}&to=${dest.lat},${dest.lng}`);
        if (['google', 'osrm'].includes(g.source)) { route = g; return; }
      } catch {}
    }
    if (!osrm) { route = null; return; }
    try {
      const u = `${osrm}/route/v1/driving/${p.lng},${p.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson&steps=true`;
      const j = await fetch(u, { signal: AbortSignal.timeout(8000) }).then((x) => x.json());
      route = j.code === 'Ok' ? j.routes[0] : null;
    } catch { route = null; }
  }
  function paint() {
    if (!$('#navmap')) return;
    lineLayer.clearLayers();
    const straight = me ? haversineM(me, dest) : null;
    let dist, mins, steps = [];
    if (route) {
      L.polyline(route.geometry.coordinates.map(([x, y]) => [y, x]), { color: '#1d5a96', weight: 7, opacity: 0.85 }).addTo(lineLayer);
      steps = route.legs[0].steps;
      dist = route.distance;
      mins = Math.max(1, Math.round((route.duration / 60) * 1.25)); // tráfico urbano
    } else if (me) {
      L.polyline([[me.lat, me.lng], [dest.lat, dest.lng]], { color: '#1d5a96', weight: 5, opacity: 0.7, dashArray: '8 8' }).addTo(lineLayer);
      dist = straight * (Number(SETTINGS.road_factor) || 1.35);
      mins = Math.max(1, Math.round((dist / 1000 / (Number(SETTINGS.avg_speed_kmh) || 22)) * 60));
    }
    if (me) {
      $('#nDist').textContent = fmtDist(dist);
      $('#nEta').textContent = `${mins} min · llegada ${new Date(Date.now() + mins * 60000).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`;
      // siguiente indicación: la primera maniobra que está delante del repartidor sobre el camino
      let nx = steps[1] || steps[0];
      if (['google', 'osrm'].includes(route?.source) && steps.length > 1) {
        const cs = route.geometry.coordinates;
        const near = (pt) => { let bi = 0, bd = Infinity; for (let i = 0; i < cs.length; i++) { const d = (cs[i][0] - pt[0]) ** 2 + (cs[i][1] - pt[1]) ** 2; if (d < bd) { bd = d; bi = i; } } return bi; };
        const meI = near([me.lng, me.lat]);
        nx = steps.slice(1).find((st) => (st._i ??= near(st.maneuver.location)) > meI) || steps[steps.length - 1];
      }
      if (nx) {
        const d = haversineM(me, { lat: nx.maneuver.location[1], lng: nx.maneuver.location[0] });
        $('#nInstr').textContent = stepText(nx); $('#nIco').textContent = stepIcon(nx); $('#nStepDist').textContent = `en ${fmtDist(d)}`;
      } else { $('#nInstr').textContent = 'Dirígete al punto naranja'; $('#nIco').textContent = '↑'; $('#nStepDist').textContent = osrm ? 'Sin indicaciones por calles (sin conexión al servidor de rutas)' : 'Distancia en línea recta'; }
      $('#nSteps').innerHTML = steps.length ? steps.map((st) => `<li><span>${stepIcon(st)}</span> ${esc(stepText(st))} <small class="muted">${st.distance ? fmtDist(st.distance) : ''}</small></li>`).join('') : '<li class="muted">Sin indicaciones disponibles</li>';
      if (straight < 70 && !arrived) { arrived = true; $('#arrive').hidden = false; navigator.vibrate?.([120, 80, 120]); beep(true); }
      if (!notified && s.status === 'cargado') { notified = true; POST(`/api/orders/${s.id}/arriving`, { minutes: mins }).catch(() => {}); }
    }
  }
  const onPos = async (p) => {
    if (!$('#navmap')) return;
    me = p;
    if (meMk) { meMk.setLatLng([p.lat, p.lng]); meMk.setIcon(meIcon(p.heading)); } else meMk = L.marker([p.lat, p.lng], { icon: meIcon(p.heading), zIndexOffset: 1000 }).addTo(map);
    if (follow) {
      if (!routeFrom) map.fitBounds([[p.lat, p.lng], [dest.lat, dest.lng]], { padding: [60, 60], maxZoom: 17 });
      else map.panTo([p.lat, p.lng], { animate: true });
    }
    // Google: se recalcula solo si se sale del camino (> 80 m) o cada 10 min; sin Google, como antes
    const offRoute = ['google', 'osrm'].includes(route?.source) ? Math.min(...route.geometry.coordinates.map(([x, y]) => haversineM(p, { lat: y, lng: x }))) > 80 : false;
    if (['google', 'osrm'].includes(route?.source) ? offRoute || Date.now() - routeAt > 600000 : !routeFrom || haversineM(routeFrom, p) > 120 || Date.now() - routeAt > 60000) await fetchRoute(p);
    paint();
  };
  onPos.__nav = true;
  gpsListeners.add(onPos);
  if (GPS.last) onPos(GPS.last);
  else getPosition(8000).then((p) => p && !me && onPos(p));
}

async function viewLoad(v) {
  const r = await GET('/api/my/route');
  if (!r) { v.innerHTML = topbar('Cargar vehículo') + '<div class="card empty">No tienes ruta asignada hoy.</div>'; return; }
  const draw = () => {
    const loaded = r.stops.filter((s) => s.status !== 'asignado').length;
    $('#loadList').innerHTML = `<div class="row between" style="padding:12px 14px"><b>${loaded}/${r.stops.length} cargados</b><div class="progress grow" style="max-width:50%"><i style="width:${(loaded / r.stops.length) * 100}%;background:var(--ok)"></i></div></div>` +
      r.stops.map((s) => `<div class="stop ${s.status !== 'asignado' ? 'done' : ''}"><div class="n">${s.status !== 'asignado' ? '✓' : s.stop_seq}</div><div><b>${esc(s.tracking_code)}</b><br><small>${esc(s.customer_name)} · ${esc(s.address)}</small></div></div>`).join('');
  };
  checkBanner();
  v.innerHTML = topbar('Cargar vehículo') + `<div id="ckBanner"></div><p class="muted" style="margin-top:0">Escanea cada paquete al subirlo. El sistema avisa si un paquete no pertenece a tu ruta.</p>
    <button class="btn primary lg block" id="startScan">${icon('scan')} Escanear paquetes</button><div class="card" style="padding:0;margin-top:12px" id="loadList"></div>`;
  draw();
  let pendingSN = null;
  $('#startScan').onclick = () => openScanner({
    title: 'Carga de paquetes', continuous: true,
    hint: 'Escanea la guía o el número de serie del equipo. Si el pedido lleva equipos con S/N, escanéalos cuando se te pidan.',
    onCode: async (code) => {
      const load = async (c) => {
        const res = await POST('/api/scan/load', { code: c });
        const s = r.stops.find((x) => x.id === res.order.id);
        if (s) s.status = res.order.status;
        draw();
        return res.already ? 'ya estaba cargado' : `parada ${res.order.stop_seq} · ${res.order.customer_name}`;
      };
      if (pendingSN) {
        try {
          const a = await POST(`/api/orders/${pendingSN.order_id}/serials`, { serial: code });
          if (a.missing) return `S/N de ${a.product} ✓ · faltan ${a.missing}`;
          const t = pendingSN.tracking_code;
          pendingSN = null;
          return `S/N ✓ · ${await load(t)}`;
        } catch (eSN) {
          try { const res = await load(code); pendingSN = null; return res; } catch { throw eSN; }
        }
      }
      try { return await load(code); }
      catch (e) {
        if (e.data?.code === 'serials_required') { pendingSN = e.data; throw new Error(`${e.message}. Escanea ahora el S/N del equipo`); }
        throw e;
      }
    },
  });
}

async function viewScan(v) {
  v.innerHTML = topbar('Buscar', '', 'Busca tus pedidos por número de serie del equipo o, si lo tienes, por número de pedido.') + `<div class="stack">
    <div class="card"><form class="row" id="fsF"><input name="q" class="grow" placeholder="Número de serie o número de pedido" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase" /><button class="btn primary">${icon('search')} Buscar</button></form>
      <div id="fsRes" style="margin-top:8px"></div></div>
    <button class="btn lg block" id="sc1">${icon('scan')} Escanear S/N o guía</button></div>`;
  const open = (o) => (['asignado', 'cargado'].includes(o.status) ? (location.hash = '#/deliver/' + o.id + '?scanned=1') : orderDetail(o.id));
  const search = async (q) => {
    q = q.trim();
    if (q.length < 3) return ($('#fsRes').innerHTML = '<p class="muted">Escribe al menos 3 letras o números del S/N o del pedido.</p>');
    const r = await GET('/api/orders?limit=30&date=&q=' + encodeURIComponent(q));
    $('#fsRes').innerHTML = r.rows.map((o) => `<button class="live-row" data-o="${o.id}" style="width:100%;text-align:left"><span class="grow"><b>${esc(o.customer_name)}</b><br><small class="mono">${o.sn_list ? 'S/N ' + esc(o.sn_list) + ' · ' : ''}${esc(o.tracking_code)}</small><br><small class="muted">${esc(o.address || '')} · ${esc(o.scheduled_date || '')}</small>${o.telnor_phone ? `<br><small>Telnor: <b class="mono">${esc(fmtTel(o.telnor_phone))}</b></small>` : ''}</span>${badge(o.status)}</button>`).join('')
      || '<p class="muted">No tienes pedidos con ese número de serie o número de pedido. Para ver un equipo de tu inventario usa <a href="#/stock">Inventario</a>.</p>';
    $$('[data-o]', v).forEach((b) => (b.onclick = () => open(r.rows.find((o) => o.id === Number(b.dataset.o)))));
  };
  let t;
  $('#fsF').onsubmit = (e) => { e.preventDefault(); search(e.target.q.value); };
  $('#fsF').q.oninput = (e) => { clearTimeout(t); t = setTimeout(() => search(e.target.value), 400); };
  $('#sc1').onclick = () => openScanner({ title: 'Escanear S/N o guía', onCode: async (c) => open(await GET('/api/orders/tracking/' + encodeURIComponent(c))) });
}

// Repartidor: soporte inmediato con la oficina (lo contestan administración o el Inbox)
let supTimer = null;
async function viewSupport(v, orderId) {
  clearInterval(supTimer);
  const o = orderId ? await GET('/api/orders/' + orderId).catch(() => null) : null;
  v.innerHTML = topbar('Soporte', `<a href="${o ? '#/deliver/' + o.id : '#/my'}" class="btn sm">Volver</a>`, 'Escribe a la oficina: te contestan aquí mismo. Úsalo si no encuentras al cliente, falta el módem, el sistema no te deja registrar o cualquier problema en ruta.') + `
    ${o ? `<div class="info-bar" style="margin-bottom:8px">${icon('box')} Sobre el pedido <b class="mono">${esc(o.tracking_code)}</b> · ${esc(o.customer_name || '')}</div>` : ''}
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${['Terminé mi ruta: asígnenme más entregas', 'No encuentro el domicilio', 'El cliente no contesta', 'No tengo módem para entregar', 'La app no me deja registrar', 'El cliente dice que ya no lo quiere'].map((t) => `<button type="button" class="btn sm" data-qt="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="card" style="padding:0"><div class="ibx-thread" id="supThread" style="max-height:55vh;min-height:200px;overflow:auto;padding:10px"></div>
      <form class="ibx-compose" id="supForm" style="padding:8px"><textarea id="supTxt" rows="2" placeholder="Escribe tu mensaje para la oficina…"></textarea>
        <label class="btn" title="Adjuntar foto">📷<input type="file" id="supPh" accept="image/*" capture="environment" hidden /></label>
        <button class="btn primary" id="supSend">${icon('chat')} Enviar</button></form>
      <div id="supPhPrev" style="padding:0 10px 8px"></div></div>
    <div id="supCall"></div>`;
  let photo = null, lastSig = '';
  const draw = (r) => {
    const sig = r.messages.length + ':' + (r.messages.at(-1)?.id || 0);
    if (sig === lastSig) return;
    lastSig = sig;
    const th = $('#supThread', v);
    if (!th) return;
    th.innerHTML = r.messages.map((m) => `<div class="ibx-msg ${m.direction === 'IN' ? 'out' : 'in'}">
        ${m.media_path ? `<a href="/uploads/${esc(m.media_path)}" target="_blank"><img src="/uploads/${esc(m.media_path)}" alt="Foto" /></a>` : ''}${esc(m.body || '')}
        <small>${m.direction === 'IN' ? 'Tú' : '👤 ' + esc(m.user_name || 'Oficina')} · ${fmtDT(m.created_at)}</small></div>`).join('') || '<div class="ibx-empty">Aún no hay mensajes. Escribe y la oficina te contesta aquí.</div>';
    th.scrollTop = th.scrollHeight;
    const lastOut = r.messages.filter((m) => m.direction === 'OUT').at(-1);
    if (lastOut) localStorage.setItem('um_sup_seen', String(lastOut.id));
  };
  const load = async () => { try { const r = await GET('/api/my/support'); draw(r); const c = $('#supCall', v); if (c && !c.innerHTML) { c.innerHTML = `<button type="button" class="btn primary block" style="margin-top:8px" id="supAppCall">${icon('phone')} Llamar a soporte por la app</button>${r.phone ? `<a class="btn block" style="margin-top:6px" href="tel:${esc(r.phone)}">${icon('phone')} Llamar a la oficina por teléfono</a>` : ''}`; $('#supAppCall', v).onclick = () => callStart({ label: 'Soporte · oficina' }); } } catch {} };
  await load();
  supTimer = setInterval(() => { if (!location.hash.startsWith('#/support')) return clearInterval(supTimer); load(); }, 8000);
  $$('[data-qt]', v).forEach((b) => (b.onclick = () => { $('#supTxt', v).value = b.dataset.qt + ($('#supTxt', v).value ? '. ' + $('#supTxt', v).value : ''); $('#supTxt', v).focus(); }));
  wirePhoto($('#supPh', v), (d) => {
    photo = d;
    $('#supPhPrev', v).innerHTML = `<img src="${photo}" style="max-height:90px;border-radius:8px" /> <button type="button" class="btn sm ghost" id="supPhX">Quitar foto</button>`;
    $('#supPhX', v).onclick = () => { photo = null; $('#supPhPrev', v).innerHTML = ''; };
  }, { maxSide: 1280, quality: 0.7, alt: false });
  $('#supForm', v).onsubmit = async (e) => {
    e.preventDefault();
    const text = $('#supTxt', v).value.trim();
    if (!text && !photo) return toast('Escribe tu mensaje', 'bad');
    const btn = $('#supSend', v); btn.disabled = true;
    try {
      draw(await POST('/api/my/support', { text, photo, order_id: o?.id || null }));
      $('#supTxt', v).value = ''; photo = null; $('#supPhPrev', v).innerHTML = '';
      toast('Enviado a la oficina', 'ok');
    } catch (er) { toast(er.message, 'bad'); }
    btn.disabled = false;
  };
}
// Repartidor: tarjeta con su avance contra la meta diaria
async function goalCard(v) {
  try {
    const g = await GET('/api/my/goal');
    const el = $('#goalCard', v);
    if (!g || !el) return;
    const pct = Math.min(100, Math.round((g.delivered / g.goal) * 100));
    const msg = g.delivered >= g.goal ? `🏆 ¡Meta cumplida! Cada entrega extra suma.`
      : g.short_load ? `Tu ruta tiene ${g.open} pendiente(s): al terminarla pide más en <a href="#/support">Soporte</a> para llegar a ${g.goal}.`
      : g.per_hour ? `A tu ritmo (${g.per_hour}/h) terminarías con <b>${g.projected}</b>.` : `Te faltan <b>${g.left}</b> para la meta. ¡Vamos!`;
    el.innerHTML = `<div class="card" style="padding:12px;margin-bottom:12px">
      <div class="row" style="justify-content:space-between;align-items:baseline"><b>🎯 Meta del día</b><span><b style="font-size:22px">${g.delivered}</b> / ${g.goal}</span></div>
      <span class="dp-score" style="height:12px"><i style="width:${pct}%"></i></span>
      <small>${msg}</small>
      ${g.bonus ? `<br><small>🏆 ${g.bonus.earned ? `<b>¡Bono ganado hoy: ${money(g.bonus.earned)}!</b> Sigue sumando: cada entrega extra aumenta tu bono.` : `Llega a <b>${g.bonus.min}</b> entregas y ganas <b>${g.bonus.pct} %</b> extra sobre todas las del día (≈ ${money(g.bonus.amount_if)}).`}</small>` : ''}
      ${g.of > 1 && g.top > 0 ? `<br><small class="muted">Lugar #${g.rank} de ${g.of} en tu oficina hoy${g.top > g.delivered ? ` · el primero lleva ${g.top}` : ''}${g.avg7 != null ? ` · tu promedio (7 días): ${g.avg7}/día` : ''}</small>` : ''}</div>`;
  } catch {}
}

// Oficina: productividad del día por repartidor, con mensajes para empujarlos a la meta
const COACH_TXT = { meta: ['🏆 En meta', 'ok'], en_ritmo: ['En ritmo', 'ok'], atrasado: ['Atrasado', 'warn'], inactivo: ['Sin entregas recientes', 'bad'], sin_salir: ['No ha salido', 'warn'], termino: ['Terminó su ruta', 'warn'], sin_ruta: ['Sin ruta hoy', ''] };
const COACH_TPL = [
  ['Ánimo', '💪 {nombre}, llevas {entregas} de {meta}. Te faltan {faltan}, ¡tú puedes!'],
  ['¿Todo bien?', '⏱ {nombre}, no vemos entregas desde hace {min} min. ¿Todo bien? Si tienes un problema escríbenos aquí.'],
  ['Acelerar', '📊 {nombre}, a tu ritmo terminarías con {proyeccion} de {meta}. Necesitamos acelerar: te faltan {faltan}.'],
  ['Pedir más', '📦 {nombre}, cuando termines tus {pendientes} pendientes avísanos aquí para asignarte más. Meta: {meta} diarias.'],
  ['Felicitar', '🏆 ¡Excelente {nombre}! Ya llevas {entregas} entregas. Cada entrega extra suma.'],
];
let coachTimer = null;
async function viewCoach(v) {
  clearInterval(coachTimer);
  const sel = new Set();
  let data = null;
  const isAdmin = store.user.role === 'admin';
  v.innerHTML = topbar('Productividad', `<button class="btn sm" id="cfRef">Actualizar</button>`, 'Avance de hoy de cada repartidor contra la meta diaria. Elige repartidores y mándales un mensaje: les llega en su app (Soporte) y pueden contestar; la conversación queda en el Inbox.') + `
    <div id="cfTot" class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"></div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:6px">
        <button type="button" class="btn sm" data-pick="atrasado,inactivo,sin_salir">Elegir atrasados</button>
        <button type="button" class="btn sm" data-pick="termino">Elegir los que terminaron</button>
        <button type="button" class="btn sm" data-pick="all">Elegir todos</button>
        <button type="button" class="btn sm ghost" data-pick="none">Ninguno</button>
        <span class="muted" id="cfSel" style="align-self:center"></span></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:6px">${COACH_TPL.map(([l, t], i) => `<button type="button" class="btn sm" data-tpl="${i}" title="${esc(t)}">${esc(l)}</button>`).join('')}</div>
      <textarea id="cfTxt" rows="2" placeholder="Mensaje para los repartidores elegidos… Puedes usar {nombre} {entregas} {meta} {faltan} {pendientes} {min} {proyeccion}"></textarea>
      <div class="row" style="gap:8px;margin-top:6px;align-items:center"><label class="row" style="gap:4px"><input type="checkbox" id="cfWa" /> También por WhatsApp</label><span class="grow"></span><button class="btn primary" id="cfSend">${icon('chat')} Enviar</button></div>
    </div>
    <div id="cfList"></div>
    ${isAdmin ? `<details class="card" style="padding:10px;margin-top:10px"><summary><b>Meta y recordatorios automáticos</b></summary><div class="row" style="gap:10px;flex-wrap:wrap;margin-top:8px;align-items:end">
      <label>Meta diaria (entregas)<input type="number" id="cfGoal" min="1" max="300" style="width:90px" /></label>
      <label>Alerta sin entregas (min)<input type="number" id="cfIdle" min="10" style="width:90px" /></label>
      <label>Horas de corte automático<input id="cfHours" style="width:120px" placeholder="11,14,17" /></label>
      <label class="row" style="gap:4px"><input type="checkbox" id="cfAuto" /> Enviar recordatorios automáticos</label>
      <button class="btn" id="cfSave">Guardar</button></div>
      <small class="muted">A cada hora de corte el sistema manda a cada repartidor con ruta su avance (llevas X de la meta, te faltan Y, a tu ritmo terminarías con Z). A los que no han salido o llevan rato sin entregar, un aviso para que reporten.</small></details>` : ''}`;
  const tile = (n, l, cls = '') => `<div class="card" style="padding:8px 12px;min-width:110px"><b style="font-size:20px" class="${cls}">${n}</b><br><small class="muted">${l}</small></div>`;
  const ago = (x) => { if (!x) return '—'; const m = Math.round((Date.now() - Date.parse(x.replace(' ', 'T') + 'Z')) / 60000); return m < 60 ? `hace ${m} min` : `hace ${Math.floor(m / 60)} h ${m % 60} min`; };
  const draw = () => {
    const t = data.totals, c = data.cfg;
    $('#cfTot', v).innerHTML = tile(`${t.delivered}<small class="muted" style="font-size:13px"> / ${t.goal}</small>`, `entregas hoy (meta ${c.goal} c/u)`) + tile(t.at_goal, 'en meta', 'ok') + tile(t.behind, 'atrasados', 'warn') + tile(t.idle, `sin entregar ${c.idle_min}+ min`, 'bad') + tile(t.short_load, 'con ruta corta para la meta', 'warn');
    $('#cfList', v).innerHTML = data.rows.map((d) => {
      const [lbl, cls] = COACH_TXT[d.state] || [d.state, ''];
      return `<div class="card" style="padding:10px;margin-bottom:8px;${d.state === 'inactivo' ? 'border-left:4px solid #c0392b' : d.state === 'atrasado' ? 'border-left:4px solid #e5a12a' : ''}">
        <div class="row" style="gap:8px;align-items:center"><input type="checkbox" data-d="${d.id}" ${sel.has(d.id) ? 'checked' : ''} />
          <div class="grow" style="min-width:0"><b>${esc(d.name)}</b> <span class="badge ${cls ? 'b-' + (cls === 'ok' ? 'entregado' : cls === 'bad' ? 'fallido' : 'asignado') : ''}">${lbl}</span><br><small class="muted">${esc(d.office_name || '')}</small></div>
          <div style="text-align:right"><b style="font-size:20px">${d.delivered}</b><small class="muted"> / ${d.goal}</small></div></div>
        <span class="dp-score" style="height:10px"><i style="width:${d.pct}%"></i></span>
        <small>${d.open} en ruta · ${d.failed} fallidas · ritmo ${d.per_hour ?? '—'}/h · proyección <b>${d.projected}</b> · última entrega ${ago(d.last_at)}${d.avg7 != null ? ` · promedio 7 días ${d.avg7}/día (${d.goal_days7} en meta)` : ''}</small>
        ${d.short_load && d.state !== 'meta' && d.state !== 'sin_ruta' ? `<br><small class="warn">⚠ Aunque termine su ruta llega a ${d.delivered + d.open}: asígnale más entregas.</small>` : ''}
        ${d.waiting_since ? `<br><small class="bad">💬 Escribió ${ago(d.waiting_since)} y no se le ha contestado</small>` : ''}
        <div class="row" style="gap:6px;margin-top:6px"><button type="button" class="btn sm" data-one="${d.id}">${icon('chat')} Mensaje</button>${d.conv_id ? `<a class="btn sm ghost" href="#/inbox/${d.conv_id}">Ver chat${d.last_office_msg ? ' · último ' + ago(d.last_office_msg) : ''}</a>` : ''}</div></div>`;
    }).join('') || '<div class="card empty">No hay repartidores activos.</div>';
    $('#cfSel', v).textContent = sel.size ? `${sel.size} elegido(s)` : '';
    $$('[data-d]', v).forEach((b) => (b.onchange = () => { b.checked ? sel.add(Number(b.dataset.d)) : sel.delete(Number(b.dataset.d)); $('#cfSel', v).textContent = sel.size ? `${sel.size} elegido(s)` : ''; }));
    $$('[data-one]', v).forEach((b) => (b.onclick = () => { sel.clear(); sel.add(Number(b.dataset.one)); draw(); $('#cfTxt', v).focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
    if (isAdmin && !$('#cfGoal', v).value) { $('#cfGoal', v).value = c.goal; $('#cfIdle', v).value = c.idle_min; $('#cfHours', v).value = c.auto_hours.join(','); $('#cfAuto', v).checked = c.auto; }
  };
  const load = async () => { try { data = await GET('/api/coach/board'); if ($('#cfList', v)) draw(); } catch (e) { toast(e.message, 'bad'); } };
  await load();
  coachTimer = setInterval(() => { if (!location.hash.startsWith('#/coach')) return clearInterval(coachTimer); if (!$('#cfTxt', v)?.value) load(); }, 60000);
  $('#cfRef', v).onclick = load;
  $$('[data-pick]', v).forEach((b) => (b.onclick = () => {
    const k = b.dataset.pick; sel.clear();
    if (k !== 'none') data.rows.filter((d) => k === 'all' ? d.state !== 'sin_ruta' : k.split(',').includes(d.state)).forEach((d) => sel.add(d.id));
    draw();
  }));
  $$('[data-tpl]', v).forEach((b) => (b.onclick = () => { $('#cfTxt', v).value = COACH_TPL[Number(b.dataset.tpl)][1]; $('#cfTxt', v).focus(); }));
  $('#cfSend', v).onclick = async () => {
    const text = $('#cfTxt', v).value.trim();
    if (!sel.size) return toast('Elige al menos un repartidor', 'bad');
    if (!text) return toast('Escribe el mensaje', 'bad');
    const btn = $('#cfSend', v); btn.disabled = true;
    try {
      const r = await POST('/api/coach/message', { driver_ids: [...sel], text, whatsapp: $('#cfWa', v).checked });
      toast(`Enviado a ${r.sent} repartidor(es)${r.whatsapp_errors.length ? ` · WhatsApp falló en ${r.whatsapp_errors.length}` : ''}`, r.whatsapp_errors.length ? 'bad' : 'ok');
      $('#cfTxt', v).value = ''; sel.clear(); await load();
    } catch (e) { toast(e.message, 'bad'); }
    btn.disabled = false;
  };
  if (isAdmin) $('#cfSave', v).onclick = async () => {
    try {
      await PUT('/api/coach/config', { goal: Number($('#cfGoal', v).value), idle_min: Number($('#cfIdle', v).value), auto_hours: $('#cfHours', v).value, auto: $('#cfAuto', v).checked });
      toast('Guardado', 'ok'); $('#cfGoal', v).value = ''; await load();
    } catch (e) { toast(e.message, 'bad'); }
  };
}

// Aviso en la ruta cuando la oficina contestó y el repartidor no lo ha visto
async function supportNotice(v) {
  try {
    const r = await GET('/api/my/support');
    const lastOut = r.messages.filter((m) => m.direction === 'OUT').at(-1);
    if (lastOut && String(lastOut.id) !== localStorage.getItem('um_sup_seen')) {
      const el = $('#supNote', v);
      if (el) { const k = 'um_sup_vib_' + lastOut.id; if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); try { navigator.vibrate?.([200, 100, 200]); } catch {} } el.innerHTML = `<a class="info-bar" href="#/support" style="display:block;margin-bottom:12px;text-decoration:none;border-left:4px solid var(--brand, #e5612a)">📣 Mensaje de la oficina: <b>${esc((lastOut.body || 'foto').slice(0, 80))}</b> · Ver y contestar</a>`; }
    }
  } catch {}
}

async function viewDeliver(v, id, mode) {
  const saved = await draft.get(id, mode);
  // sin señal: si ya se había abierto esta entrega, se continúa con los datos guardados
  const o = await GET('/api/orders/' + id).catch((e) => { if (!e.status && saved?.o) return saved.o; throw e; });
  const scannedParam = new URLSearchParams(location.hash.split('?')[1] || '').get('scanned') === '1';
  // entrega armada en campo por el mismo repartidor: no trae etiqueta impresa; el equipo ya se eligió por su S/N
  let verified = scannedParam || !!saved?.verified || (o.created_by === store.user.id && driverMode());
  let photo = null;
  const isFail = mode === 'fail';
  const needPhoto = !isFail && SETTINGS.require_photo === '1';
  const needSig = !isFail && SETTINGS.require_signature === '1';
  // en ruta: foto del producto que se deja y de la fachada del domicilio
  // la foto del producto ya no se pide (11-dic-2026): basta la foto del paquete con el S/N y la de la fachada
  const needProd = false;
  const needFac = !isFail && driverMode() && SETTINGS.require_photo_facade !== '0';
  let prodPhoto = null, facPhoto = null;
  const needId = !isFail && driverMode() && SETTINGS.require_client_confirm !== '0';
  const telD = String(o.telnor_phone || '').replace(/\D/g, '').slice(-10);
  const hasTel = telD.length >= 4;
  startTracking();
  v.innerHTML = topbar(isFail ? 'Entrega no realizada' : 'Recepción del cliente', `<a href="#/support/${o.id}" class="btn sm">${icon('chat')} Soporte</a><a href="#/my" class="btn sm">Volver</a>`) + `
  <div class="card stack">
    <div><b>${esc(o.customer_name)}</b>${originChip(o.customer_origin)}${escChip(o.customer_escalated)} · <span class="mono">${esc(o.tracking_code)}</span><br><small>${esc(o.address)}</small><div class="tels">${phonesLine(o)}</div>
      ${o.items.length ? `<br><small class="muted">${o.items.map((i) => `${i.qty}× ${esc(i.name)}`).join(', ')}</small>` : ''}
      ${o.cod_amount && !isFail ? `<div class="offline-bar" style="margin:8px 0 0">Cobrar ${money(o.cod_amount)} al cliente</div>` : ''}</div>
    ${!isFail && (o.serial_needs || []).some((n) => n.missing) ? `<div class="card" id="snFind" style="padding:10px 12px;border:2px solid var(--brand,#1d5a96)"><b>${icon('search')} Elige el equipo que dejas al cliente</b>
      <br><small class="muted">Este pedido lleva: ${(o.serial_needs || []).filter((n) => n.missing).map((n) => `<b>${esc(n.name)}</b>${n.missing > 1 ? ' × ' + n.missing : ''}`).join(', ')}</small>
      <button type="button" class="btn primary block" id="snScan" style="margin-top:8px">${icon('scan')} Escanear Telmex S/N</button>
      <small class="muted">Escanea el código que dice <b>«Telmex S/N»</b> (empieza con HWTC). No uses el PROD ID ni el código de la caja.</small>
      <input id="snQ" inputmode="text" placeholder="…o escribe parte del S/N (ej. E4A3)" autocomplete="off" style="margin-top:6px" />
      <div id="snRes" class="stack" style="gap:4px;margin-top:6px;max-height:320px;overflow:auto"><small class="muted">Cargando equipos…</small></div><small class="muted">Primero aparecen los del producto del pedido y los que traes. También puedes tocar <b>Verificar</b> para escanearlo.</small></div>` : ''}
    <div class="row between" id="verifyRow"><span id="verifyTxt">${verified ? '✅ Paquete verificado por escaneo' : '⚠️ Escanea la etiqueta para verificar el paquete'}</span>${verified ? '' : `<button class="btn sm" id="verify">${icon('scan')} Verificar</button>`}</div>
    ${isFail ? `
      <label class="f">Motivo <b class="req">*</b><select id="reason"><option value="">Selecciona…</option>${FAIL_REASONS.map((r) => `<option>${r}</option>`).join('')}</select></label>
      <div id="reBox" class="card stack" hidden style="padding:10px 12px;border:2px solid var(--brand,#1d5a96)"><b>📅 El cliente pidió otro día u hora</b><small class="muted">No cuenta como entrega fallida. Si es hoy, la parada se queda en tu ruta con la hora acordada; si es otro día, queda lista para asignarse ese día.</small>
        <div class="grid g2"><label class="f">Nuevo día<input type="date" id="reDate" min="${today()}" /></label><label class="f">Hora acordada (opcional)<input type="time" id="reTime" /></label></div></div>
      <div id="ausBox" class="card stack" hidden style="padding:10px 12px"><b>Antes de cerrarlo como ausente</b><div class="tels">${phonesLine(o)}</div>
        <label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="contacted" style="width:22px;height:22px;flex:0 0 22px;margin:2px 0 0" /> <span>Llamé o envié mensaje al cliente y no respondió</span></label>
        <button type="button" class="btn block" id="retryLater" style="white-space:normal;height:auto;line-height:1.3;padding:10px 12px;flex-direction:column"><b>🔁 Reintentar más tarde hoy</b><small class="muted">La parada pasa al final de tu ruta</small></button>
        <small class="muted">Para registrarlo como ausente debes estar en el domicilio y tomar la foto de la fachada.</small></div>` : `
      ${needId ? `<div class="card stack" id="idBox" style="padding:10px 12px;border:2px solid var(--brand,#1d5a96)"><b>🪪 Confirma que es el cliente</b>
        ${hasTel ? `<label class="f">Pregúntale los <b>últimos 4 dígitos de su número Telnor</b> <b class="req">*</b><input id="idTel" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="Ej. 4821" style="font-size:22px;letter-spacing:4px;text-align:center" /></label><small id="idTxt" class="muted">Si coinciden, queda confirmada la entrega.</small>`
          : `<label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="idOk" style="width:22px;height:22px;flex:0 0 22px;margin:2px 0 0" /> <span>Confirmé que quien recibe es <b>${esc(o.customer_name)}</b> o alguien de su domicilio</span></label>`}</div>` : ''}
      <div class="grid g3"><label class="f">Nombre de quien recibe <b class="req">*</b><input id="rname" value="${esc(o.customer_name)}" autocomplete="off" /></label>
      <label class="f">Relación<select id="rrel"><option>Titular</option><option>Familiar</option><option>Vecino</option><option>Recepción / vigilancia</option><option>Otro</option></select></label>
      <label class="f">Identificación<input id="rdoc" placeholder="INE, gafete… (opcional)" autocomplete="off" /></label></div>`}
    <div><label class="f">Fotografía ${isFail ? '(fachada / lugar)' : '(paquete entregado)'} ${needPhoto ? '<b class="req">*</b>' : ''}</label>${isFail ? '' : '<small class="muted">📸 Que se vea la etiqueta con el <b>Telmex S/N</b> de la caja.</small>'}
      <label class="btn block" style="margin-top:4px">${icon('camera')} Tomar foto<input type="file" accept="image/*" capture="environment" id="photo" hidden /></label>
      <img id="photoPrev" class="photo-prev" hidden alt="Vista previa" /></div>
    ${isFail ? '' : `<div><label class="f">Foto de la fachada ${needFac ? '<b class="req">*</b>' : ''}</label><small class="muted">🏠 El frente del domicilio donde entregas.</small>
        <label class="btn block" style="margin-top:4px">${icon('camera')} Foto de la fachada<input type="file" accept="image/*" capture="environment" id="facPhoto" hidden /></label>
        <img id="facPrev" class="photo-prev" hidden alt="Foto de la fachada" /></div>`}
    ${isFail ? '' : `<div><label class="f">Firma de quien recibe ${needSig ? '<b class="req">*</b>' : ''}</label><div class="sig-wrap" style="margin-top:4px"><canvas id="sig"></canvas><button type="button" class="btn sm clear" id="sigClear">Borrar</button><span class="sig-hint" id="sigHint">Firme aquí</span></div></div>`}
    ${isFail ? '' : complianceFields(o)}
    <label class="f">Comentarios<textarea id="notes" placeholder="${isFail ? 'Detalle del intento…' : 'Se dejó en recepción…'}"></textarea></label>
    <small class="muted" id="gpsTxt">📍 Obteniendo ubicación…</small>
    <button class="btn ${isFail ? 'bad' : 'ok'} lg block" id="submit">${isFail ? 'Registrar intento fallido' : `${icon('check')} Confirmar recepción`}</button>
  </div>`;
  let pos = GPS.last && Date.now() - GPS.at < 60000 ? GPS.last : null;
  const showPos = () => $('#gpsTxt') && ($('#gpsTxt').textContent = pos ? `📍 Ubicación capturada (±${Math.round(pos.accuracy || pos.acc || 0)} m)` : '📍 Sin GPS: activa la ubicación');
  if (pos) showPos(); else getPosition().then((p) => { pos = p; showPos(); });
  const telOk = () => { const d = ($('#idTel')?.value || '').replace(/\D/g, ''); return d.length >= 4 && telD.endsWith(d.slice(-10)); };
  $('#idTel')?.addEventListener('input', () => { const d = $('#idTel').value.replace(/\D/g, ''); $('#idTxt').innerHTML = d.length < 4 ? 'Si coinciden, queda confirmada la entrega.' : telOk() ? '<b style="color:var(--ok,#1f8a4c)">✅ Cliente confirmado</b>' : '<b style="color:var(--bad,#c0392b)">✕ No coincide: pídele que lo repita</b>'; });
  const sig = isFail ? null : signaturePad($('#sig'));
  const getComp = isFail ? () => ({}) : wireCompliance(v, o);
  // motivo: reprogramar (con fecha) o ausente (llamar, reintentar más tarde o registrar con foto en el domicilio)
  const RE = 'Reprogramado por cliente';
  $('#reason')?.addEventListener('change', (e) => {
    const r = e.target.value;
    $('#reBox').hidden = r !== RE;
    $('#ausBox').hidden = r !== 'Cliente ausente';
    $('#submit').textContent = r === RE ? '📅 Reprogramar entrega' : 'Registrar intento fallido';
    $('#submit').className = r === RE ? 'btn primary lg block' : 'btn bad lg block';
  });
  $('#retryLater')?.addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true;
    try { await POST(`/api/orders/${o.id}/retry-later`, { lat: pos?.lat ?? null, lng: pos?.lng ?? null }); toast('Listo: la parada pasó al final de tu ruta para reintentar más tarde', 'ok'); location.hash = '#/my'; }
    catch (er) { b.disabled = false; toast(er.message, 'bad'); }
  });
  $('#sig')?.addEventListener('pointerdown', () => ($('#sigHint').hidden = true));
  $('#sigClear')?.addEventListener('click', () => { sig.clear(); $('#sigHint').hidden = false; });
  // Borrador: se guarda al tomar fotos, firmar o escribir; se restaura si la app se cerró
  const DF = ['rname', 'rrel', 'rdoc', 'notes', 'reason', 'contacted', 'reDate', 'reTime', 'idTel', 'idOk'];
  let sent = false, dT;
  const saveDraft = () => {
    clearTimeout(dT);
    if (sent || !$('#submit', v)) return;
    const f = {}; for (const k of DF) { const el = $('#' + k, v); if (el) f[k] = el.type === 'checkbox' ? el.checked : el.value; }
    return draft.save(id, mode, { photo, facPhoto, prodPhoto, sig: sig?.data() || null, verified, f, o });
  };
  const later = () => { clearTimeout(dT); dT = setTimeout(saveDraft, 500); };
  v.addEventListener('input', later); v.addEventListener('change', later);
  $('#sig', v)?.addEventListener('pointerup', later); $('#sigClear', v)?.addEventListener('click', later);
  const showPhoto = (sel, d) => { $(sel, v).src = d; $(sel, v).hidden = false; };
  const setMain = (d) => { photo = d; showPhoto('#photoPrev', d); }, setFac = (d) => { facPhoto = d; showPhoto('#facPrev', d); };
  if (saved) {
    for (const [k, x] of Object.entries(saved.f || {})) { const el = $('#' + k, v); if (el && x != null) el.type === 'checkbox' ? (el.checked = x) : (el.value = x); }
    if (saved.photo) setMain(saved.photo);
    if (saved.facPhoto && $('#facPrev', v)) setFac(saved.facPhoto);
    if (saved.sig && sig) { sig.load(saved.sig); $('#sigHint', v).hidden = true; }
    $('#reason', v)?.dispatchEvent(new Event('change')); $('#idTel', v)?.dispatchEvent(new Event('input'));
    if (saved.photo || saved.facPhoto || saved.sig) toast('Recuperamos lo que ya habías capturado de esta entrega', 'ok');
  }
  wirePhoto($('#photo', v), (d) => { setMain(d); saveDraft(); }, { title: isFail ? 'Foto del lugar' : 'Foto del paquete', before: saveDraft });
  wirePhoto($('#facPhoto', v), (d) => { setFac(d); saveDraft(); }, { title: 'Foto de la fachada', before: saveDraft });
  // Buscar el S/N por cualquier parte del número y elegirlo con un toque
  let snT;
  const snPick = async (sn, other) => {
    try {
      if (other && !(await confirmDlg(`Este pedido lleva ${(o.serial_needs || []).filter((n) => n.missing).map((n) => n.name).join(', ')}. ¿Entregar ${other} (S/N ${sn}) en su lugar?`))) return;
      const r = await POST(`/api/orders/${o.id}/serials`, { serial: sn, swap: !!other });
      o.serials = r.serials; o.serial_needs = (o.serial_needs || []).map((x) => ({ ...x, missing: r.missing }));
      verified = true;
      $('#verifyRow').innerHTML = `<span>✅ S/N <b class="mono">${esc(r.serial)}</b> asignado a este pedido</span>`;
      if (!r.missing) $('#snFind')?.remove(); else { $('#snQ').value = ''; toast(`Faltan ${r.missing}`, ''); snSearch(''); }
      toast(`S/N ${r.serial} asignado`, 'ok');
    } catch (e) { toast(e.message, 'bad'); }
  };
  // lista de equipos: por S/N, serie o descripción; sin texto, los disponibles (primero los que traes y los del producto del pedido)
  const snSearch = async (q) => {
    const list = await GET(`/api/my/serials?q=${encodeURIComponent(q)}&order=${o.id}`).catch(() => []);
    if (!$('#snRes')) return;
    const qq = q.toUpperCase();
    const hl = (t) => { const i = qq ? String(t).toUpperCase().indexOf(qq) : -1; return i < 0 ? esc(t) : `${esc(t.slice(0, i))}<mark>${esc(t.slice(i, i + q.length))}</mark>${esc(t.slice(i + q.length))}`; };
    $('#snRes').innerHTML = list.length ? list.map((x) => `<button type="button" class="btn block" data-snp="${esc(x.serial)}" data-other="${x.need ? '' : esc(x.product)}" style="justify-content:space-between;text-align:left;height:auto;padding:8px 10px;white-space:normal">
        <span style="min-width:0"><span class="mono" style="font-size:16px">${hl(x.serial)}</span><br><small>${hl(x.product)}${x.need ? '' : ' · <b style="color:var(--warn,#b26d00)">otro producto</b>'}</small></span>
        <small class="chip ${x.where === 'tuyo' ? 'ok' : ''}" style="flex:none">${x.where === 'tuyo' ? 'lo traes' : esc(x.where)}</small></button>`).join('')
      : `<small class="muted">${q ? `No hay equipos disponibles con "${esc(q)}". Revisa el número o escríbelo completo y toca Verificar.` : 'No hay equipos disponibles para este pedido: pide a tu oficina que te asigne uno.'}</small>`;
    $$('[data-snp]', $('#snRes')).forEach((b) => (b.onclick = () => snPick(b.dataset.snp, b.dataset.other)));
  };
  if ($('#snQ')) snSearch('');
  $('#snScan')?.addEventListener('click', () => openScanner({ title: 'Escanear Telmex S/N', hint: 'Apunta al código de barras que dice «Telmex S/N: HWTC…»', onCode: (c) => {
    const sn = String(c || '').toUpperCase().replace(/^.*S\/?N[:\s]*/, '').replace(/[^A-Z0-9]/g, '');
    if (/^2150080/.test(sn)) return toast('Ese es el PROD ID. Escanea el código que dice «Telmex S/N» (HWTC…)', 'bad');
    if (!/^HWTC/.test(sn)) toast('Ese código no parece un Telmex S/N (debe empezar con HWTC)', 'bad');
    $('#snQ').value = sn; snSearch(sn);
  } }));
  $('#snQ')?.addEventListener('input', (e) => {
    clearTimeout(snT);
    const q = e.target.value.trim();
    snT = setTimeout(() => snSearch(q.length >= 2 ? q : ''), 250);
  });
  // Verificar: la guía del paquete o el S/N del módem (si es un S/N disponible, se asigna a este pedido)
  $('#verify')?.addEventListener('click', () => openScanner({ title: 'Verificar paquete', hint: 'Escanea la guía o el número de serie del módem', onCode: async (c) => {
    const code = String(c).trim();
    if (code.toUpperCase() === String(o.tracking_code).toUpperCase()) {
      verified = true;
      $('#verifyRow').innerHTML = '<span>✅ Paquete verificado por escaneo</span>';
      return 'guía';
    }
    const sn = code.replace(/^S\/?N[:\s]*/i, '').toUpperCase();
    if ((o.serials || []).some((x) => String(x.serial).toUpperCase() === sn)) {
      verified = true;
      $('#verifyRow').innerHTML = `<span>✅ Verificado · S/N <b class="mono">${esc(sn)}</b></span>`;
      return 'S/N del pedido';
    }
    if (!(o.serial_needs || []).some((r) => r.missing)) throw new Error('El código no coincide con este pedido');
    const r = await POST(`/api/orders/${o.id}/serials`, { serial: sn });
    o.serials = r.serials;
    o.serial_needs = (o.serial_needs || []).map((x) => ({ ...x, missing: 0 }));
    verified = true;
    $('#verifyRow').innerHTML = `<span>✅ S/N <b class="mono">${esc(r.serial)}</b> asignado a este pedido</span>`;
    return `${r.product} asignado`;
  } }));
  $('#submit').onclick = async () => {
    const btn = $('#submit');
    if (photoBusy) return toast('Espera: la foto se está procesando', 'bad');
    const body = { photo, lat: pos?.lat ?? null, lng: pos?.lng ?? null, acc: Math.round(pos?.acc ?? pos?.accuracy ?? 0) || null, notes: $('#notes').value, barcode_verified: verified, captured_at: new Date().toISOString() };
    if (isFail) {
      body.reason = $('#reason').value;
      if (!body.reason) return toast('Selecciona el motivo', 'bad');
      if (body.reason === 'Reprogramado por cliente') {
        const d = $('#reDate').value;
        if (!d) return toast('Elige el nuevo día que pidió el cliente', 'bad');
        btn.disabled = true;
        try {
          const r = await POST(`/api/orders/${o.id}/client-reschedule`, { date: d, time: $('#reTime').value, notes: $('#notes').value });
          sent = true; clearTimeout(dT); await draft.del(id, mode); await outbox.clearOrder(id);
          toast(r.same_day ? 'Hora acordada guardada: la parada sigue en tu ruta' : `Reprogramado para el ${d}`, 'ok');
          location.hash = '#/my';
        } catch (er) { btn.disabled = false; toast(er.message, 'bad'); }
        return;
      }
      if (body.reason === 'Cliente ausente') {
        if (!$('#contacted').checked) return toast('Primero llama o envía mensaje al cliente', 'bad');
        if (!body.photo) return toast('Toma la foto de la fachada del domicilio', 'bad');
        body.contacted = true;
      }
    } else {
      body.receiver_name = $('#rname').value.trim();
      body.receiver_relation = $('#rrel').value;
      body.receiver_id_doc = $('#rdoc').value.trim();
      body.signature = sig.data();
      Object.assign(body, getComp());
      if (!body.receiver_name) return toast('Indica quién recibe', 'bad');
      if (needPhoto && !body.photo) return toast('Toma la fotografía de la entrega', 'bad');
      if (needSig && !body.signature) return toast('Falta la firma de quien recibe', 'bad');
      body.product_photo = prodPhoto; body.facade_photo = facPhoto; body.photo_set = 2;
      if (needProd && !prodPhoto) return toast('Toma la foto del producto que entregas', 'bad');
      if (needFac && !facPhoto) return toast('Toma la foto de la fachada del domicilio', 'bad');
      if (!body.photo && !body.signature) return toast('Toma una foto o captura la firma', 'bad');
      if (needId && hasTel) {
        if (!telOk()) return toast('Confirma con el cliente los últimos 4 dígitos de su número Telnor', 'bad');
        body.telnor_confirm = $('#idTel').value.replace(/\D/g, '').slice(-10);
      } else if (needId) {
        if (!$('#idOk').checked) return toast('Confirma que quien recibe es el cliente', 'bad');
        body.id_confirmed = true;
      }
      // GPS: un último intento rápido; si no hay señal, la entrega confirmada se registra igual
      if (body.lat == null) {
        const p = await getPosition(6000);
        if (p) { pos = p; showPos(); Object.assign(body, { lat: p.lat, lng: p.lng, acc: Math.round(p.acc ?? p.accuracy ?? 0) || null }); }
      }
    }
    // con el cliente confirmado no hace falta haber escaneado el paquete
    if (!verified && !(needId && (body.telnor_confirm || body.id_confirmed)) && !(await confirmDlg('No escaneaste el paquete. ¿Registrar de todos modos?'))) return;
    const label = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      const prev = (await outbox.list()).filter((x) => outbox.orderId(x) === o.id); // un envío anterior rechazado de este mismo pedido
      const r = await withSerials(() => postOrQueue(`/api/orders/${o.id}/${isFail ? 'fail' : 'deliver'}`, body, o.tracking_code), o.tracking_code);
      sent = true; clearTimeout(dT); await draft.del(id, mode);
      for (const x of prev) await outbox.drop(x.id);
      if (!r.queued) toast(isFail ? 'Intento registrado' : 'Recepción registrada ✅ Se avisó al cliente', 'ok');
      if (r.distance_to_customer_m > 300) toast(`Atención: registraste a ${Math.round(r.distance_to_customer_m)} m del domicilio`, '');
      if (!r.queued) await notifyFromPhone(o, isFail ? 'failed' : 'delivered', isFail ? body.reason : '');
      location.hash = '#/my';
    } catch (e) { btn.disabled = false; btn.innerHTML = label; toast(e.message, 'bad'); if (!e.status) saveDraft(); }
  };
}

async function viewHistory(v) {
  const r = await GET('/api/orders?status=entregado,fallido&limit=100');
  v.innerHTML = topbar('Historial') + `<div class="card" style="padding:0">${r.rows.map((o) => `<div class="stop ${o.status === 'entregado' ? 'done' : 'fail'}" data-id="${o.id}" style="cursor:pointer"><div class="n">${o.status === 'entregado' ? '✓' : '✕'}</div><div><div class="row between"><b>${esc(o.customer_name)}</b><small class="muted">${fmtDT(o.delivered_at)}</small></div><small>${esc(o.tracking_code)} · ${esc(o.address)}</small></div></div>`).join('') || '<div class="empty">Sin entregas aún</div>'}</div>`;
  $$('[data-id]', v).forEach((el) => (el.onclick = () => orderDetail(el.dataset.id)));
}

// Repartidor: buscar (o registrar) al cliente final y entregarle productos de lo que trae
function viewNewCustomer(v) {
  v.innerHTML = topbar('Cliente', '', 'Busca al cliente por cualquier dato: nombre, teléfono, Telnor, domicilio, colonia, S/N o guía. Si tiene un pedido pendiente de entregar (aunque esté en otra ruta), tómalo y entrégalo ahora con un módem tuyo.') + `
    <div class="card"><form class="row" id="dcq"><input name="q" class="grow" placeholder="Nombre, teléfono, Telnor, domicilio, colonia, S/N o guía" autocomplete="off" style="text-transform:uppercase" /><button class="btn primary">${icon('search')} Buscar</button></form>
      <div id="dcRes" style="margin-top:8px"></div></div>
    <div id="dcPick"></div>`;
  const search = async (q) => {
    if (q.trim().length < 2) return ($('#dcRes').innerHTML = '<p class="muted">Escribe al menos 2 letras o números.</p>');
    const r = await GET('/api/customers?limit=30&q=' + encodeURIComponent(q.trim()));
    // primero los que tienen pedido pendiente de entregar
    const rows = [...r.rows].sort((a, b) => (!a.baja_at && a.active_orders ? 0 : 1) - (!b.baja_at && b.active_orders ? 0 : 1));
    const chip = (c) => c.baja_at ? `<span class="chip" style="background:#fde2e2;color:#9b1c1c">Baja: no entregar</span>`
      : c.active_orders ? `<span class="chip" style="background:#dff3e4;color:#14532d">Pendiente de entregar${c.driver_name ? '<br><small>ruta de ' + esc(c.driver_name) + '</small>' : ''}</span>`
      : c.last_status === 'entregado' ? '<span class="chip">Ya entregado</span>' : '<span class="chip">Sin pedido</span>';
    $('#dcRes').innerHTML = rows.map((c) => `<button class="live-row" data-c="${c.id}" style="width:100%;text-align:left"><span class="grow"><b>${esc(c.name)}</b>${c.match_txt ? `<br><small class="mono" style="color:var(--ok)">${esc(c.match_txt)}</small>` : ''}<br><small class="muted">${esc(c.address || '')}${c.colonia ? ', ' + esc(c.colonia) : ''}${c.phone ? ' · ' + esc(c.phone) : ''}${c.external_id ? ' · Telnor ' + esc(c.external_id) : ''}</small></span>${chip(c)}</button>`).join('') || '<p class="muted">No se encontró. Revisa el número de serie, el pedido o el nombre; si es un cliente nuevo, pide al despacho que lo registre.</p>';
    $$('[data-c]', v).forEach((b) => (b.onclick = () => pickForCustomer(Number(b.dataset.c))));
  };
  let t;
  $('#dcq').onsubmit = (e) => { e.preventDefault(); search(e.target.q.value); };
  $('#dcq').q.oninput = (e) => { clearTimeout(t); t = setTimeout(() => search(e.target.value), 350); };

  async function pickForCustomer(cid) {
    const [c, mine, myRoute, av, co] = await Promise.all([GET('/api/customers/' + cid), GET('/api/my/custody'), GET('/api/my/route').catch(() => null), GET('/api/my/available').catch(() => ({ serialized: [], plain: [] })), GET('/api/my/customer-orders/' + cid).catch(() => ({ rows: [] }))]);
    // pedidos del cliente que no están en su ruta de hoy: se pueden reactivar / tomar y entregar ya
    const takeable = co.rows.filter((o) => !o.mine);
    const mineOpen = (myRoute?.stops || []).filter((s) => s.customer_id === c.id && ['asignado', 'cargado'].includes(s.status));
    // lo suyo + lo abierto (cualquier repartidor puede entregarlo)
    const items = (mine.items || []).map((it) => ({ ...it, serials: it.serials.map((x) => ({ ...x, pool: false })), own: it.qty, pool: 0 }));
    for (const op of mine.open_items || []) {
      let it = items.find((x) => x.product_id === op.product_id);
      if (!it) { it = { ...op, serials: [], qty: 0, own: 0, pool: 0 }; items.push(it); }
      it.serials.push(...op.serials.map((x) => ({ ...x, pool: true })));
      it.pool += op.qty; it.qty += op.qty;
    }
    // sin inventario asignado (o si le falta): puede elegir lo disponible en almacén que trae en su unidad
    const assigned = items.reduce((a, it) => a + it.qty, 0);
    for (const w of [...av.serialized.filter((x) => x.serials.length), ...av.plain]) {
      let it = items.find((x) => x.product_id === w.product_id);
      if (!it) { it = { product_id: w.product_id, name: w.name, sku: w.sku, serialized: !!w.serials, serials: [], qty: 0, own: 0, pool: 0 }; items.push(it); }
      it.wh = w.serials ? w.serials.length : w.available;
      it.qty += it.wh;
      if (w.serials) it.serials.push(...w.serials.map((x) => ({ serial: x, wh: true })));
    }
    const snProducts = av.serialized;
    const box = $('#dcPick');
    box.innerHTML = `<div class="card" style="margin-top:12px">
      <div class="row between"><div><b style="font-size:18px">${esc(c.name)}</b><br><small class="muted">${esc(c.address || '')}</small><br>
        <div class="row" style="margin-top:6px;gap:6px">${c.phone ? `<a class="btn sm" href="tel:${esc(c.phone)}">${icon('phone')} ${esc(c.phone)}</a>` : ''}${c.phone_alt ? `<a class="btn sm" href="tel:${esc(c.phone_alt)}">${icon('phone')} ${esc(c.phone_alt)}</a>` : ''}</div></div>
</div>
      ${mineOpen.length ? `<div class="info-bar" style="margin-top:10px">${icon('box')} Ya tienes ${mineOpen.length === 1 ? 'un pedido' : mineOpen.length + ' pedidos'} para este cliente en tu ruta: ${mineOpen.map((s) => `<button class="btn sm primary" data-dlv="${s.id}">Entregar ${esc(s.tracking_code)}</button>`).join(' ')}</div>` : ''}
      ${co.baja ? `<div class="info-bar" style="margin-top:10px;background:#fde2e2;color:#9b1c1c">${icon('info')} Cliente dado de baja (${esc(co.baja)}): <b>no se le entrega módem</b>. Si el cliente insiste, avisa a la oficina.</div>` : ''}
      ${takeable.length ? `<div class="card" style="margin-top:10px;border:2px solid var(--brand,#1d5a96);padding:12px"><b>${icon('box')} Este cliente tiene pedido pendiente de entregar</b>
        <small class="muted" style="display:block;margin:2px 0 8px">Tómalo y entrégalo ahora con un módem tuyo: pasa a tu ruta de hoy y se conserva su número de guía${takeable.some((o) => o.other) ? '. Si estaba en la ruta de otro repartidor, sale de su ruta' : ''}.</small>
        ${takeable.map((o) => `<div class="row between" style="gap:8px;padding:6px 0;border-top:1px solid var(--border)"><span class="grow"><b class="mono">${esc(o.tracking_code)}</b> ${badge(o.status)}<br><small class="muted">${esc(o.items || '')}${o.other ? ' · <b>en la ruta de ' + esc(o.driver_name) + '</b>' : ''} · ${esc(o.scheduled_date || '')}</small></span>
          <button class="btn primary" data-react="${o.id}">${icon('check')} Tomar y entregar ahora</button></div>`).join('')}</div>` : ''}
      <h3>${takeable.length || mineOpen.length ? '¿O le entregas algo distinto?' : 'Activar entrega inmediata: ¿qué le vas a entregar?'}</h3>
      ${!assigned ? `<div class="info-bar" style="margin-bottom:8px">${icon('info')} No tienes inventario asignado. Elige lo que traes en tu unidad de lo disponible en almacén 📦, o escribe/escanea el S/N del equipo.</div>` : ''}
      ${items.length ? `<div class="row" style="margin-bottom:8px"><input id="dcPq" class="grow" placeholder="Buscar producto o S/N" autocomplete="off" /></div>
        <div id="dcSel" class="muted" style="margin-bottom:6px">Nada seleccionado</div>` : ''}
      ${items.length ? items.map((it) => `<div class="card dc-item" data-name="${esc(normH(it.name + ' ' + it.sku))}" style="padding:10px 12px;margin-bottom:8px"><div class="row between"><b>${esc(it.name)}</b><small class="muted">${[it.own ? `traes ${it.own}` : '', it.pool ? `🔓 abiertos ${it.pool}` : '', it.wh ? `📦 almacén ${it.wh}` : ''].filter(Boolean).join(' · ')}</small></div>
        ${it.serialized ? (it.serials.filter((s) => !s.order).map((s) => `<label class="row dc-sn" data-s="${esc(normH(s.serial))}" style="padding:6px 0;border-top:1px solid var(--border)"><input type="checkbox" data-sn="${esc(s.serial)}" /> <span class="mono">${esc(s.serial)}</span>${s.pool ? ' <small class="chip">🔓 abierto</small>' : s.wh ? ' <small class="chip">📦 almacén</small>' : ''}</label>`).join('') || '<small class="muted">Todos los que traes ya están ligados a pedidos.</small>')
          : `<div class="row" style="margin-top:6px"><label class="row"><input type="checkbox" data-pp="${it.product_id}" /> Entregar</label><input type="number" min="1" max="${it.qty}" value="1" data-pq="${it.product_id}" style="width:90px" /></div>`}</div>`).join('')
        : '<div class="card empty">No hay inventario disponible. Escribe o escanea el S/N del equipo que traes.</div>'}
      <div class="card" id="dcNewBox" style="padding:10px 12px;margin-bottom:8px" ${snProducts.length ? '' : 'hidden'}><b>¿Traes un equipo que no aparece?</b>
        <div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap"><input id="dcNew" class="grow" placeholder="Escribe el S/N (ej. HWTCDE3CE28A)" autocomplete="off" style="text-transform:uppercase" />
          ${snProducts.length > 1 ? `<select id="dcNewP">${snProducts.map((x) => `<option value="${x.product_id}">${esc(x.name)}</option>`).join('')}</select>` : ''}
          <button type="button" class="btn" id="dcAdd">${icon('plus')} Agregar</button></div>
        <div id="dcNewList"></div><small class="muted">Se registra en el inventario al crear la entrega.</small></div>
      ${snProducts.length ? `<button class="btn block" id="dcScan">${icon('scan')} Escanear el S/N del equipo</button>` : ''}
      <label class="f" style="margin-top:8px">Nota<input id="dcNote" maxlength="300" placeholder="Ej. instalación, cambio de equipo…" /></label>
      <button class="btn primary lg block" id="dcGo" style="margin-top:10px">${icon('sign')} ${takeable.length || mineOpen.length ? 'Crear entrega nueva y registrar' : 'Activar entrega inmediata'}</button></div>`;
    box.scrollIntoView({ behavior: 'smooth' });
    $$('[data-dlv]', box).forEach((b) => (b.onclick = () => (location.hash = '#/deliver/' + b.dataset.dlv)));
    $$('[data-react]', box).forEach((b) => (b.onclick = async () => {
      const o = takeable.find((x) => String(x.id) === b.dataset.react);
      if (!(await confirmDlg(`¿Tomar el pedido ${o.tracking_code} y entregarlo ahora? Pasa a tu ruta de hoy${o.other ? ` y sale de la ruta de ${o.driver_name}` : ''}.`))) return;
      b.disabled = true;
      try { const x = await POST(`/api/my/orders/${o.id}/reactivate`, {}); toast(`Pedido ${x.tracking_code} listo para entregar${x.from_driver ? ' (se quitó de la ruta de ' + x.from_driver + ')' : ''}`, 'ok'); location.hash = '#/deliver/' + x.id; }
      catch (er) { toast(er.message, 'bad'); b.disabled = false; }
    }));
    // buscar dentro de lo que trae: por nombre / SKU del producto o por número de serie
    const updSel = () => {
      const nSn = $$('[data-sn]', box).filter((x) => x.checked).length;
      const nP = $$('[data-pp]', box).filter((x) => x.checked).reduce((a, x) => a + (Number($(`[data-pq="${x.dataset.pp}"]`, box).value) || 1), 0);
      const el = $('#dcSel', box);
      if (el) el.innerHTML = nSn || nP ? `<b>Seleccionado: ${[nSn ? `${nSn} equipo${nSn === 1 ? '' : 's'} con S/N` : '', nP ? `${nP} pieza${nP === 1 ? '' : 's'}` : ''].filter(Boolean).join(' + ')}</b>` : 'Nada seleccionado';
    };
    $$('[data-sn], [data-pp], [data-pq]', box).forEach((x) => x.addEventListener(x.matches('[data-pq]') ? 'input' : 'change', () => {
      if (x.matches('[data-pq]')) { const cb = $(`[data-pp="${x.dataset.pq}"]`, box); if (cb) cb.checked = true; }
      updSel();
    }));
    $('#dcPq')?.addEventListener('input', (e) => {
      const q = normH(e.target.value);
      $$('.dc-item', box).forEach((card) => {
        const byName = !q || card.dataset.name.includes(q);
        const sns = $$('.dc-sn', card);
        let anySn = false;
        sns.forEach((l) => { const hit = byName || l.dataset.s.includes(q); l.hidden = !hit; anySn ||= hit; });
        card.hidden = !(byName || anySn);
      });
    });
    // equipos que trae y no estaban registrados
    let newProduct = null;
    const addNew = (raw) => {
      const sn = String(raw || '').trim().replace(/^S\/?N[:\s]*/i, '').toUpperCase();
      if (!/^[A-Z0-9][A-Z0-9._/-]{3,63}$/.test(sn)) return toast('Escribe un S/N válido', 'bad');
      if ($$('[data-sn]', box).some((x) => x.dataset.sn === sn)) { const cb = $$('[data-sn]', box).find((x) => x.dataset.sn === sn); cb.checked = true; updSel(); return; }
      newProduct = Number($('#dcNewP', box)?.value || snProducts[0]?.product_id) || null;
      $('#dcNewList', box).insertAdjacentHTML('beforeend', `<label class="row dc-sn" style="padding:6px 0;border-top:1px solid var(--border)"><input type="checkbox" data-sn="${esc(sn)}" checked /> <span class="mono">${esc(sn)}</span> <small class="chip warn">nuevo</small></label>`);
      $$('[data-sn]', $('#dcNewList', box)).forEach((x) => (x.onchange = updSel));
      $('#dcNew', box).value = '';
      updSel();
    };
    $('#dcAdd', box)?.addEventListener('click', () => addNew($('#dcNew', box).value));
    $('#dcNew', box)?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addNew(e.target.value); } });
    $('#dcScan')?.addEventListener('click', () => openScanner({
      title: 'Escanear S/N a entregar',
      onCode: async (code) => {
        const sn = String(code).trim().replace(/^S\/?N[:\s]*/i, '').toUpperCase();
        const cb = $$('[data-sn]', box).find((x) => x.dataset.sn.toUpperCase() === sn);
        if (!cb) { addNew(sn); return sn + ' agregado (equipo nuevo)'; }
        cb.checked = true;
        cb.closest('.dc-item')?.removeAttribute('hidden'); cb.closest('.dc-sn')?.removeAttribute('hidden');
        updSel();
        return sn + ' seleccionado';
      },
    }));
    $('#dcGo').onclick = async (e) => {
      const btn = e.currentTarget;
      const serials = $$('[data-sn]', box).filter((x) => x.checked).map((x) => x.dataset.sn);
      const its = $$('[data-pp]', box).filter((x) => x.checked).map((x) => ({ product_id: Number(x.dataset.pp), qty: Number($(`[data-pq="${x.dataset.pp}"]`, box).value) || 1 }));
      if (!serials.length && !its.length) return toast('Marca lo que vas a entregar', 'bad');
      btn.disabled = true;
      try {
        const o = await POST('/api/my/orders', { customer_id: c.id, serials, items: its, notes: $('#dcNote').value, new_serial_product_id: newProduct });
        toast(`Entrega ${o.tracking_code} creada`, 'ok');
        location.hash = '#/deliver/' + o.id;
      } catch (er) { toast(er.message, 'bad'); btn.disabled = false; }
    };
  }
}

// Seguimiento: pedidos con varias visitas sin entregar; la oficina verifica cliente y datos y los regresa a planificación
async function viewFollowup(v) {
  const rows = await GET('/api/followup');
  const n = Number(SETTINGS.followup_visits) || 3;
  v.innerHTML = topbar('Seguimiento', '', `Pedidos con ${n} o más visitas sin entregar. Verifica con el cliente su domicilio y teléfonos, corrige los datos y regrésalo a planificación (o cancélalo). Mientras está aquí no se planifica ni se asigna.`) +
    (rows.length ? rows.map((o) => `<div class="card" style="margin-bottom:12px" data-fu="${o.id}">
      <div class="row between" style="align-items:flex-start;gap:10px;flex-wrap:wrap"><div class="grow" style="min-width:220px">
        <div class="row" style="gap:6px;flex-wrap:wrap"><b style="font-size:17px">${esc(o.customer_name)}</b><span class="chip warn">${o.visits} visitas sin entregar</span>${badge(o.status)}</div>
        <small class="muted"><span class="mono">${esc(o.tracking_code)}</span>${o.sn_list ? ' · S/N ' + esc(o.sn_list) : ''} · en seguimiento desde ${fmtDT(o.followup_at)}</small>
        <div style="margin-top:4px">${esc(o.address || '')}${o.customer_colonia ? ', ' + esc(o.customer_colonia) : ''}${o.customer_city ? ', ' + esc(o.customer_city) : ''}</div>
        ${o.address_reference ? `<small class="muted">${esc(o.address_reference)}</small>` : ''}${geoWarn(o.geo_quality)}
        <div class="tels">${phonesLine(o)}</div></div>
        <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-fucust="${o.customer_id}">${icon('edit')} Corregir datos</button><button class="btn sm" data-fuord="${o.id}">Ver pedido</button><button class="btn sm bad" data-fucancel="${o.id}">Cancelar pedido</button><button class="btn sm primary" data-fuok="${o.id}">${icon('check')} Verificado</button></div></div>
      <div class="table-wrap" style="margin-top:8px"><table><thead><tr><th>Visita</th><th>Repartidor</th><th>Motivo</th><th>Comentario</th><th class="r">Distancia</th><th></th></tr></thead><tbody>
        ${o.visits_list.map((e) => `<tr><td>${fmtDT(e.created_at)}</td><td>${esc(e.driver || '')}</td><td>${esc(e.reason || '')}</td><td>${esc(e.notes || '')}</td><td class="r">${e.dist != null ? (e.dist >= 1000 ? fmtN(e.dist / 1000, 1) + ' km' : e.dist + ' m') : '—'}</td><td>${e.photo_path ? `<a href="/uploads/${esc(e.photo_path)}" target="_blank" rel="noopener">Foto</a>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`).join('')
    : '<div class="card empty">No hay pedidos en seguimiento. Aquí llegan los que suman varias visitas sin entregar.</div>');
  $$('[data-fucust]', v).forEach((b) => (b.onclick = async () => customerForm(await GET('/api/customers/' + b.dataset.fucust), () => render())));
  $$('[data-fuord]', v).forEach((b) => (b.onclick = () => orderDetail(b.dataset.fuord)));
  $$('[data-fucancel]', v).forEach((b) => (b.onclick = () => bulkStatus('cancelado', 'orders', [Number(b.dataset.fucancel)], () => render())));
  $$('[data-fuok]', v).forEach((b) => (b.onclick = () => {
    const o = rows.find((x) => x.id === Number(b.dataset.fuok));
    const m = modal(`Verificado · ${o.customer_name}`, `<div class="stack"><label class="f">¿Qué verificaste? *<textarea id="fuNote" placeholder="Ej. Se confirmó domicilio y horario con el cliente; corregí la colonia"></textarea></label>
      <label class="f">Volver a programar para<input type="date" id="fuDate" value="${today()}" min="${today()}" /></label><small class="muted">Regresa a Rutas como pendiente para asignarlo.</small></div>`,
      { footer: '<button class="btn" data-close>Cancelar</button><button class="btn primary" id="fuGo">Regresar a planificación</button>' });
    $('#fuGo', m.el).onclick = async (e) => {
      e.currentTarget.disabled = true;
      try { await POST(`/api/followup/${o.id}/verify`, { note: $('#fuNote', m.el).value, date: $('#fuDate', m.el).value }); toast('Listo: regresó a planificación', 'ok'); m.close(); render(); }
      catch (er) { toast(er.message, 'bad'); e.currentTarget.disabled = false; }
    };
  }));
}

// ================= Router =================
// aviso de privacidad, términos o tarifario publicados que la persona aún no acepta: se muestran al entrar
let legalAsked = 0;
async function pendingLegal() {
  if (Date.now() - legalAsked < 10 * 60000 || $('.modal-bg[data-legal]')) return;
  legalAsked = Date.now();
  const list = await GET('/api/my/legal').catch(() => []);
  for (const d of list) {
    await new Promise((done) => {
      const m = modal(d.title, `<div class="doc-legal" style="max-height:55vh;overflow:auto;border:1px solid var(--border);border-radius:8px;padding:12px 14px;font-size:13.5px;line-height:1.55;text-align:justify">${d.html}</div>
        <label class="row" style="gap:8px;margin-top:10px"><input type="checkbox" id="lgOk" /> <span>Leí y acepto <b>${esc(d.title)}</b> (versión ${d.version}).</span></label>`,
        { wide: true, footer: '<button class="btn primary" id="lgGo">Aceptar</button>', onClose: done });
      m.el.dataset.legal = '1';
      $('#lgGo', m.el).onclick = async () => {
        if (!$('#lgOk', m.el).checked) return toast('Marca que lo leíste y lo aceptas', 'bad');
        const pos = await getPosition().catch(() => null);
        try { await POST(`/api/my/legal/${d.id}/accept`, { gps: pos ? { lat: pos.lat, lng: pos.lng } : null, device: navigator.userAgent.slice(0, 150) }); toast('Aceptado', 'ok'); m.close(); }
        catch (e) { toast(e.message, 'bad'); }
      };
    });
  }
}
async function render() {
  clearInterval(liveTimer);
  stopNav();
  if (!store.token || !store.user) return viewLogin();
  if (store.user.must_change_password) return viewForcePassword();
  callsStart();
  try { if (!SETTINGS.depot_lat) SETTINGS = await GET('/api/settings'); } catch { if (!store.token) return; }
  const [path] = location.hash.slice(2).split('?');
  const [view, param] = path.split('/');
  if (store.user.can_deliver === undefined) { try { store.user = { ...store.user, ...(await GET('/api/me')) }; } catch {} }
  const driver = driverMode();
  const routes = driver
    ? { profile: viewProfile, check: viewCheck, my: viewMyRoute, nav: (v) => viewNavigate(v, param), load: viewLoad, stock: viewMyStock, scan: viewScan, deliver: (v) => viewDeliver(v, param, 'deliver'), fail: (v) => viewDeliver(v, param, 'fail'), history: viewHistory, liq: viewMySettlement, 'new-customer': viewNewCustomer, receipts: viewReceipts, support: (v) => viewSupport(v, param) }
    : { profile: viewProfile, guide: viewGuide, activity: viewActivity, compliance: viewCompliance, serials: viewSerials, accounts: viewAccounts, receipts: viewReceipts, followup: viewFollowup, inbox: (v) => viewInbox(v, param), coach: viewCoach, meetings: viewMeetings, messages: viewMessages, dashboard: viewDashboard, orders: viewOrders, routes: viewRoutes, live: viewLive, offices: (v) => (param ? viewOffice(v, Number(param)) : viewOffices(v)), inventory: viewInventory, customers: viewCustomers, analytics: viewAnalytics, users: viewUsers, hr: viewHR, settle: viewSettlements, settings: viewSettings };
  // el aviso legal no debe tapar una entrega en curso: sale en Mi ruta y en las demás pantallas
  if (store.user.role !== 'admin' && !(driver && ['deliver', 'fail', 'nav'].includes(view))) pendingLegal();
  const key = routes[view] ? view : driver ? 'my' : 'dashboard';
  const navKey = ['deliver', 'fail', 'nav', 'check'].includes(key) ? 'my' : key;
  const v = shell(navKey, skeleton());
  if (!driver) startInboxBadge();
  window.scrollTo(0, 0);
  try { await routes[key](v); } catch (e) { if (store.token) v.innerHTML = `<div class="card empty">⚠️ ${esc(e.message)}<br><br><button class="btn" onclick="render()">Reintentar</button></div>`; }
}
window.addEventListener('hashchange', () => { $$('.modal-bg').forEach((m) => m.querySelector('[data-close]')?.click()); render(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.modal-bg').pop()?.querySelector('[data-close]')?.click(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
camRecover();
detectLogo().finally(render);
outbox.flush();
draft.clean();
if (store.user) navigator.storage?.persist?.().catch(() => {}); // que el teléfono no borre entregas pendientes

function baseTiles(map) {
  // Mosaicos servidos por nuestro servidor (caché de OpenStreetMap). Si nuestro servidor no responde, directo de OSM.
  const own = L.tileLayer('/tiles/{z}/{x}/{y}.png' + (SETTINGS.google_tiles === '1' ? '?g=1' : ''), { maxZoom: 19, attribution: SETTINGS.google_tiles === '1' ? 'Mapa © Google' : '© OpenStreetMap' });
  let fails = 0;
  own.on('tileload', () => { fails = 0; });
  own.on('tileerror', () => {
    if (++fails !== 8) return;
    map.removeLayer(own);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin', attribution: '© OpenStreetMap' }).addTo(map);
  });
  return own.addTo(map);
}

// ---------- Llamadas de voz internas (oficina ↔ repartidores) ----------
// Voz por internet dentro de la app (WebRTC). El servidor avisa que entra una llamada y pasa los datos de conexión.
const CALLS = { started: false, ctl: null, cur: null, ring: null, backoff: 1000 };
function callsStart() {
  if (CALLS.started || !store.token || !window.RTCPeerConnection) return;
  CALLS.started = true;
  callsListen();
}
async function callsListen() {
  while (store.token) {
    try {
      CALLS.ctl = new AbortController();
      const res = await fetch('/api/calls/stream', { headers: { Authorization: 'Bearer ' + store.token }, signal: CALLS.ctl.signal, cache: 'no-store' });
      const renew = res.headers.get('X-Renew-Token'); if (renew) store.token = renew;
      if (res.status === 401) break;
      if (!res.ok || !res.body) throw new Error('canal');
      CALLS.backoff = 1000;
      const rd = res.body.getReader(), dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await rd.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let k;
        while ((k = buf.indexOf('\n\n')) >= 0) {
          const block = buf.slice(0, k); buf = buf.slice(k + 2);
          let ev = 'message', data = '';
          for (const line of block.split('\n')) { if (line.startsWith('event: ')) ev = line.slice(7); else if (line.startsWith('data: ')) data += line.slice(6); }
          if (data) { try { callEvent(ev, JSON.parse(data)); } catch (e) { console.warn('llamada', e); } }
        }
      }
    } catch {}
    await new Promise((r) => setTimeout(r, CALLS.backoff));
    CALLS.backoff = Math.min(CALLS.backoff * 2, 20000);
  }
  CALLS.started = false;
}
// tono: timbre (entrante) o tono de llamando (saliente), con vibración
function callTone(kind) {
  callToneStop();
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const beep = () => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = kind === 'in' ? 880 : 440; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(kind === 'in' ? 0.35 : 0.12, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (kind === 'in' ? 0.9 : 1.2));
      o.start(); o.stop(ctx.currentTime + 1.3);
      if (kind === 'in') navigator.vibrate?.([400, 200, 400]);
    };
    beep();
    CALLS.ring = { ctx, t: setInterval(beep, kind === 'in' ? 2000 : 3000) };
  } catch {}
}
function callToneStop() { if (CALLS.ring) { clearInterval(CALLS.ring.t); try { CALLS.ring.ctx.close(); } catch {} CALLS.ring = null; } navigator.vibrate?.(0); }
function callBox(html) {
  let el = document.getElementById('callBox');
  if (!html) { el?.remove(); return null; }
  if (!el) { el = document.createElement('div'); el.id = 'callBox'; el.setAttribute('role', 'dialog'); el.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;background:#12324f;color:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35);width:min(92vw,380px)'; document.body.appendChild(el); }
  el.innerHTML = html;
  return el;
}
const callFmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function callUi() {
  const c = CALLS.cur;
  if (!c) return callBox(null);
  const who = `<div style="font-size:1.05rem"><b>📞 ${esc(c.label || 'Llamada')}</b></div>`;
  const btn = (id, txt, bg) => `<button type="button" id="${id}" style="flex:1;border:0;border-radius:12px;padding:11px 8px;font-weight:700;color:#fff;background:${bg}">${txt}</button>`;
  let body;
  if (c.state === 'incoming') body = `${who}<small style="opacity:.85">Te está llamando por la app</small><div style="display:flex;gap:8px;margin-top:10px">${btn('cAcc', 'Contestar', '#16a34a')}${btn('cRej', 'Rechazar', '#dc2626')}</div>`;
  else if (c.state === 'outgoing') body = `${who}<small style="opacity:.85">Llamando…</small><div style="display:flex;gap:8px;margin-top:10px">${btn('cHang', 'Colgar', '#dc2626')}</div>`;
  else body = `${who}<small style="opacity:.85" id="cSt">${c.state === 'active' ? 'En llamada · <span id="cT">0:00</span>' : 'Conectando…'}</small><div style="display:flex;gap:8px;margin-top:10px">${btn('cMute', c.muted ? '🔇 Activar micrófono' : '🎙️ Silenciar', '#334155')}${btn('cHang', 'Colgar', '#dc2626')}</div>`;
  const el = callBox(body + '<audio id="cAudio" autoplay playsinline></audio>');
  if (c.remote) $('#cAudio', el).srcObject = c.remote;
  $('#cAcc', el)?.addEventListener('click', callAccept);
  $('#cRej', el)?.addEventListener('click', () => callHangup('rechazar'));
  $('#cHang', el)?.addEventListener('click', () => callHangup());
  $('#cMute', el)?.addEventListener('click', () => { c.muted = !c.muted; c.local?.getAudioTracks().forEach((t) => (t.enabled = !c.muted)); callUi(); });
}
async function callMic() {
  try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }); }
  catch { throw new Error('Permite el uso del micrófono para hacer llamadas'); }
}
function callPeer(c, ice) {
  const pc = new RTCPeerConnection({ iceServers: ice });
  c.pc = pc; c.pending = [];
  c.local.getTracks().forEach((t) => pc.addTrack(t, c.local));
  pc.onicecandidate = (e) => { if (e.candidate) POST(`/api/calls/${c.id}/signal`, { data: { ice: e.candidate } }).catch(() => {}); };
  pc.ontrack = (e) => { c.remote = e.streams[0]; const a = $('#cAudio'); if (a) { a.srcObject = c.remote; a.play?.().catch(() => {}); } };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'connected' && c.state !== 'active') {
      c.state = 'active'; c.t0 = Date.now(); callUi();
      c.tick = setInterval(() => { const t = $('#cT'); if (t) t.textContent = callFmt(Math.round((Date.now() - c.t0) / 1000)); }, 1000);
    }
    if (pc.connectionState === 'failed') { toast('No se pudo conectar la llamada (red)', 'bad'); callHangup(); }
  };
  return pc;
}
async function callStart({ to = null, label = '' } = {}) {
  if (CALLS.cur || CALLS.meet) return toast('Ya estás en una llamada o reunión', 'bad');
  if (!window.RTCPeerConnection) return toast('Este teléfono no permite llamadas por la app', 'bad');
  let local;
  try { local = await callMic(); } catch (e) { return toast(e.message, 'bad'); }
  try {
    const r = await POST('/api/calls', to ? { to_user_id: to } : {});
    CALLS.cur = { id: r.id, ice: r.ice, label, state: 'outgoing', local, caller: true };
    callTone('out'); callUi();
  } catch (e) { local.getTracks().forEach((t) => t.stop()); toast(e.message, 'bad'); }
}
async function callAccept() {
  const c = CALLS.cur; if (!c || c.state !== 'incoming') return;
  callToneStop();
  try {
    c.local = await callMic();
    const r = await POST(`/api/calls/${c.id}/accept`, {});
    c.state = 'connecting'; callUi();
    callPeer(c, r.ice); // espera la oferta de quien llamó
  } catch (e) { toast(e.message, 'bad'); callClean(); }
}
async function callHangup(kind) {
  const c = CALLS.cur; if (!c) return;
  POST(`/api/calls/${c.id}/${kind === 'rechazar' ? 'reject' : 'hangup'}`, {}).catch(() => {});
  callClean();
}
function callClean() {
  const c = CALLS.cur;
  callToneStop();
  if (c) { clearInterval(c.tick); try { c.pc?.close(); } catch {} c.local?.getTracks().forEach((t) => t.stop()); }
  CALLS.cur = null; callUi();
  const inv = CALLS.pendingInvite; CALLS.pendingInvite = null;
  if (inv && !CALLS.meet) meetInviteUi(inv);
}
async function callEvent(ev, d) {
  if (ev.startsWith('meet-')) return meetEvent(ev, d);
  const c = CALLS.cur;
  if (ev === 'ring') {
    if (c || CALLS.meet || CALLS.invite) return; // ocupado: le sigue sonando a los demás
    CALLS.cur = { id: d.id, label: d.from?.name || 'Llamada', state: 'incoming' };
    callTone('in'); callUi();
    try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('📞 Llamada de ' + (d.from?.name || 'la app'), { tag: 'call', renotify: true }); } catch {}
    return;
  }
  if (!c || c.id !== d.id) return;
  if (ev === 'accepted') {
    callToneStop(); c.state = 'connecting'; c.label = d.by?.name ? `${c.label ? c.label + ' · ' : ''}${d.by.name}` : c.label; callUi();
    const pc = callPeer(c, c.ice);
    const offer = await pc.createOffer({ offerToReceiveAudio: true });
    await pc.setLocalDescription(offer);
    await POST(`/api/calls/${c.id}/signal`, { data: { sdp: pc.localDescription } });
  } else if (ev === 'signal') {
    const pc = c.pc; if (!pc) return;
    if (d.data?.sdp) {
      await pc.setRemoteDescription(d.data.sdp);
      for (const x of c.pending.splice(0)) await pc.addIceCandidate(x).catch(() => {});
      if (d.data.sdp.type === 'offer') { const ans = await pc.createAnswer(); await pc.setLocalDescription(ans); await POST(`/api/calls/${c.id}/signal`, { data: { sdp: pc.localDescription } }); }
    } else if (d.data?.ice) {
      if (pc.remoteDescription) await pc.addIceCandidate(d.data.ice).catch(() => {}); else c.pending.push(d.data.ice);
    }
  } else if (ev === 'end') {
    const why = { perdida: 'No contestaron', rechazada: 'Llamada rechazada', contestada: `La contestó ${d.by || 'otra persona'}`, cancelada: 'Llamada cancelada', completada: 'Llamada terminada' }[d.reason] || 'Llamada terminada';
    toast(why, d.reason === 'completada' || d.reason === 'contestada' ? '' : 'bad');
    callClean();
  }
}

// ---------- Reuniones de voz (la oficina con uno, varios o todos los repartidores) ----------
// Quien convoca es el centro: recibe la voz de cada participante y a cada uno le manda la mezcla de los demás (sin su propia voz).
function meetBox(html, wide) {
  let el = document.getElementById('meetBox');
  if (!html) { el?.remove(); return null; }
  if (!el) { el = document.createElement('div'); el.id = 'meetBox'; el.setAttribute('role', 'dialog'); document.body.appendChild(el); }
  el.style.cssText = `position:fixed;right:14px;bottom:14px;z-index:9998;background:#12324f;color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);width:min(94vw,${wide ? 420 : 340}px);max-height:80vh;display:flex;flex-direction:column`;
  el.innerHTML = html;
  return el;
}
const meetBtn = (id, txt, bg, extra = '') => `<button type="button" id="${id}" ${extra} style="flex:1;border:0;border-radius:10px;padding:9px 8px;font-weight:700;color:#fff;background:${bg};white-space:nowrap">${txt}</button>`;
const MEET_ST = { invited: ['Invitado', '#eab308'], joined: ['En la reunión', '#22c55e'], declined: ['No puede', '#ef4444'], left: ['Salió', '#94a3b8'] };
function meetUi() {
  const m = CALLS.meet;
  if (!m) return meetBox(null);
  const t = m.t0 ? callFmt(Math.round((Date.now() - m.t0) / 1000)) : '0:00';
  const roster = m.roster?.people || [];
  const inN = roster.filter((p) => p.st === 'joined').length;
  const head = `<div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font-size:1.02rem">👥 ${esc(m.title)}</b><span id="mT" style="opacity:.85">${t}</span><button type="button" id="mMin" title="${m.min ? 'Mostrar' : 'Minimizar'}" style="border:0;background:transparent;color:#fff;font-size:1.1rem">${m.min ? '▴' : '▾'}</button></div>`;
  if (m.min) return wireMeet(meetBox(`${head}<small style="opacity:.85">${inN} en la reunión${m.muted ? ' · 🔇 micrófono apagado' : ''}</small>`));
  let body;
  if (m.host) {
    const rows = roster.map((p) => {
      const [lbl, col] = MEET_ST[p.st] || ['', '#94a3b8'];
      const peer = m.peers.get(p.id);
      const conn = p.st === 'joined' && peer && peer.state !== 'on' ? 'Conectando…' : lbl;
      return `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.12)"><i data-spk="${p.id}" style="width:10px;height:10px;border-radius:50%;background:${col};flex:none"></i><span style="flex:1;min-width:0"><b>${esc(p.name)}</b><br><small style="opacity:.8">${conn}${p.muted ? ' · silenciado' : ''}</small></span>
        ${p.st === 'joined' ? `<button type="button" data-mute="${p.id}" style="border:0;border-radius:8px;padding:6px 8px;background:#334155;color:#fff">${p.muted ? '🔇' : '🎙️'}</button>` : p.st !== 'invited' ? `<button type="button" data-reinv="${p.id}" style="border:0;border-radius:8px;padding:6px 8px;background:#334155;color:#fff">Invitar</button>` : ''}</div>`;
    }).join('');
    body = `${head}<small style="opacity:.85">${inN} de ${roster.length} en la reunión · tú convocas</small>
      <div style="overflow:auto;margin:8px 0;flex:1">${rows}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${meetBtn('mMe', m.muted ? '🔇 Activar mi micrófono' : '🎙️ Silenciarme', '#334155')}${meetBtn('mAll', '🔇 Silenciar a todos', '#334155')}</div>
      <div style="display:flex;gap:6px;margin-top:6px">${meetBtn('mAdd', '➕ Invitar más', '#2563eb')}${meetBtn('mEnd', 'Terminar reunión', '#dc2626')}</div>`;
  } else {
    const names = roster.filter((p) => p.st === 'joined').map((p) => esc(p.name)).join(', ');
    body = `${head}<small style="opacity:.85">${m.state === 'on' ? `Convoca ${esc(m.hostUser?.name || 'la oficina')} · ${inN} en la reunión` : 'Conectando…'}</small>
      ${names ? `<small style="opacity:.7;margin-top:4px;max-height:5.5em;overflow:auto">${names}</small>` : ''}
      ${m.hostMuted ? '<small style="margin-top:6px;color:#fde047">La oficina te silenció: te escuchan cuando te dé la palabra</small>' : ''}
      <div style="display:flex;gap:6px;margin-top:10px">${meetBtn('mMe', m.muted ? '🔇 Activar micrófono' : '🎙️ Silenciarme', '#334155')}${meetBtn('mLeave', 'Salir', '#dc2626')}</div>`;
  }
  return wireMeet(meetBox(body + '<audio id="mAudio" autoplay playsinline></audio>', m.host));
}
function wireMeet(el) {
  const m = CALLS.meet; if (!el || !m) return el;
  if (!m.host && m.remote) { const a = $('#mAudio', el); if (a) { a.srcObject = m.remote; a.play?.().catch(() => {}); } }
  $('#mMin', el)?.addEventListener('click', () => { m.min = !m.min; meetUi(); });
  $('#mMe', el)?.addEventListener('click', () => { m.muted = !m.muted; m.local?.getAudioTracks().forEach((t) => (t.enabled = !m.muted)); meetUi(); });
  $('#mLeave', el)?.addEventListener('click', () => { POST(`/api/meetings/${m.id}/leave`, {}).catch(() => {}); meetClean(); });
  $('#mEnd', el)?.addEventListener('click', () => { if (!confirm('¿Terminar la reunión para todos?')) return; POST(`/api/meetings/${m.id}/end`, {}).catch(() => {}); meetClean(); toast('Reunión terminada', 'ok'); });
  $('#mAll', el)?.addEventListener('click', () => meetMute((m.roster?.people || []).filter((p) => p.st === 'joined').map((p) => p.id), true));
  $('#mAdd', el)?.addEventListener('click', () => meetPicker({ invite: true }));
  $$('[data-mute]', el).forEach((b) => b.addEventListener('click', () => { const id = Number(b.dataset.mute); const p = m.roster.people.find((x) => x.id === id); meetMute([id], !p?.muted); }));
  $$('[data-reinv]', el).forEach((b) => b.addEventListener('click', () => POST(`/api/meetings/${m.id}/invite`, { user_ids: [Number(b.dataset.reinv)] }).then(() => toast('Invitación enviada', 'ok')).catch((e) => toast(e.message, 'bad'))));
  return el;
}
// silenciar participantes: se les quita de la mezcla (nadie los escucha) y se les avisa
function meetMute(ids, muted) {
  const m = CALLS.meet; if (!m?.host || !ids.length) return;
  for (const id of ids) { const p = m.peers.get(id); if (p) { p.muted = muted; if (p.gain) p.gain.gain.value = muted ? 0 : 1; } const r = m.roster?.people.find((x) => x.id === id); if (r) r.muted = muted; }
  meetUi();
  POST(`/api/meetings/${m.id}/mute`, { user_ids: ids, muted }).catch(() => {});
}
function meetTick() {
  const m = CALLS.meet; if (!m) return;
  const t = $('#mT'); if (t && m.t0) t.textContent = callFmt(Math.round((Date.now() - m.t0) / 1000));
  if (!m.host) return;
  // quién está hablando: punto verde brillante junto a su nombre
  const buf = new Uint8Array(256);
  for (const [id, p] of m.peers) {
    const dot = document.querySelector(`[data-spk="${id}"]`); if (!dot || !p.an) continue;
    p.an.getByteTimeDomainData(buf);
    let sum = 0; for (const v of buf) sum += (v - 128) ** 2;
    const lvl = Math.sqrt(sum / buf.length);
    dot.style.boxShadow = lvl > 6 && !p.muted ? '0 0 0 4px rgba(34,197,94,.55)' : 'none';
  }
}
async function meetStart(title, ids) {
  if (CALLS.cur || CALLS.meet) return toast('Termina primero la llamada o reunión en curso', 'bad');
  if (!window.RTCPeerConnection) return toast('Este equipo no permite llamadas por la app', 'bad');
  let local;
  try { local = await callMic(); } catch (e) { return toast(e.message, 'bad'); }
  try {
    const r = await POST('/api/meetings', { title, user_ids: ids });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const mic = ctx.createGain(); ctx.createMediaStreamSource(local).connect(mic);
    CALLS.meet = { id: r.id, title: r.title, host: true, ice: r.ice, local, ctx, mic, peers: new Map(), roster: r, t0: Date.now() };
    CALLS.meet.tick = setInterval(meetTick, 300);
    meetUi();
    toast(`Reunión iniciada: ${r.online} de ${r.people.length} tienen la app abierta; a los demás les llega al abrirla`, 'ok');
  } catch (e) { local.getTracks().forEach((t) => t.stop()); toast(e.message, 'bad'); }
}
// quien convoca: una conexión por participante; le envía la mezcla de los demás y su voz se suma a la mezcla de los otros
async function meetHostPeer(uid) {
  const m = CALLS.meet; if (!m?.host) return;
  meetHostDrop(uid, true);
  const pc = new RTCPeerConnection({ iceServers: m.ice });
  const dest = m.ctx.createMediaStreamDestination();
  const p = { pc, dest, pending: [], state: 'conn', muted: !!m.roster?.people.find((x) => x.id === uid)?.muted };
  m.peers.set(uid, p);
  m.mic.connect(dest);
  for (const [id, q] of m.peers) if (id !== uid && q.gain) q.gain.connect(dest);
  pc.addTrack(dest.stream.getAudioTracks()[0], dest.stream);
  pc.onicecandidate = (e) => { if (e.candidate) POST(`/api/meetings/${m.id}/signal`, { to: uid, data: { ice: e.candidate } }).catch(() => {}); };
  pc.ontrack = (e) => {
    const st = e.streams[0] || new MediaStream([e.track]);
    p.el = new Audio(); p.el.muted = true; p.el.srcObject = st; p.el.play?.().catch(() => {}); // Chrome necesita el audio "reproduciéndose" para pasarlo a la mezcla
    p.src = m.ctx.createMediaStreamSource(st);
    p.gain = m.ctx.createGain(); p.gain.gain.value = p.muted ? 0 : 1;
    p.an = m.ctx.createAnalyser(); p.an.fftSize = 256;
    p.src.connect(p.an); p.src.connect(p.gain);
    p.gain.connect(m.ctx.destination);
    for (const [id, q] of m.peers) if (id !== uid && q.dest) p.gain.connect(q.dest);
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'connected') { p.state = 'on'; m.ctx.resume?.(); meetUi(); }
    if (pc.connectionState === 'failed') { p.state = 'fail'; meetUi(); }
  };
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  await POST(`/api/meetings/${m.id}/signal`, { to: uid, data: { sdp: pc.localDescription } }).catch(() => {});
}
function meetHostDrop(uid, quiet) {
  const m = CALLS.meet; const p = m?.peers.get(uid); if (!p) return;
  try { p.gain?.disconnect(); } catch {}
  try { m.mic.disconnect(p.dest); } catch {}
  for (const q of m.peers.values()) if (q !== p && q.gain) { try { q.gain.disconnect(p.dest); } catch {} }
  try { p.pc.close(); } catch {}
  if (p.el) p.el.srcObject = null;
  m.peers.delete(uid);
  if (!quiet) meetUi();
}
function meetClean() {
  const m = CALLS.meet;
  callToneStop();
  if (m) {
    clearInterval(m.tick);
    if (m.host) { for (const id of [...m.peers.keys()]) meetHostDrop(id, true); try { m.ctx.close(); } catch {} }
    else try { m.pc?.close(); } catch {}
    m.local?.getTracks().forEach((t) => t.stop());
  }
  CALLS.meet = null; CALLS.invite = null; meetUi();
}
// invitado: aviso con Unirse / Ahora no
function meetInviteUi(d) {
  CALLS.invite = d;
  callTone('in');
  const el = meetBox(`<b style="font-size:1.05rem">👥 Reunión: ${esc(d.title)}</b><small style="opacity:.85">Te invita ${esc(d.host?.name || 'la oficina')} a una reunión de voz</small>
    <div style="display:flex;gap:8px;margin-top:10px">${meetBtn('mJoin', 'Unirme', '#16a34a')}${meetBtn('mNo', 'Ahora no', '#dc2626')}</div>`);
  $('#mJoin', el).onclick = () => meetJoin(d);
  $('#mNo', el).onclick = () => { callToneStop(); POST(`/api/meetings/${d.id}/decline`, {}).catch(() => {}); CALLS.invite = null; meetBox(null); };
  try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('👥 Reunión: ' + d.title, { tag: 'meet', renotify: true }); } catch {}
}
async function meetJoin(d) {
  callToneStop(); CALLS.invite = null;
  let local;
  try { local = await callMic(); } catch (e) { meetBox(null); return toast(e.message, 'bad'); }
  try {
    const r = await POST(`/api/meetings/${d.id}/join`, {});
    const m = CALLS.meet = { id: d.id, title: r.title, host: false, hostUser: r.host, local, roster: r, state: 'conn', pending: [], hostMuted: !!r.people.find((p) => p.id === store.user.id)?.muted };
    const pc = m.pc = new RTCPeerConnection({ iceServers: r.ice });
    local.getTracks().forEach((t) => pc.addTrack(t, local));
    pc.onicecandidate = (e) => { if (e.candidate) POST(`/api/meetings/${m.id}/signal`, { data: { ice: e.candidate } }).catch(() => {}); };
    pc.ontrack = (e) => { m.remote = e.streams[0] || new MediaStream([e.track]); const a = $('#mAudio'); if (a) { a.srcObject = m.remote; a.play?.().catch(() => {}); } };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected' && m.state !== 'on') { m.state = 'on'; m.t0 = Date.now(); meetUi(); }
      if (pc.connectionState === 'failed') { toast('Se perdió la conexión con la reunión; reintentando…', 'bad'); setTimeout(() => { if (CALLS.meet === m) { try { pc.close(); } catch {} m.local.getTracks().forEach((t) => t.stop()); CALLS.meet = null; meetJoin({ id: m.id, title: m.title, host: m.hostUser }); } }, 2000); }
    };
    m.tick = setInterval(meetTick, 1000);
    meetUi();
  } catch (e) { local.getTracks().forEach((t) => t.stop()); meetBox(null); toast(e.message, 'bad'); }
}
async function meetEvent(ev, d) {
  const m = CALLS.meet;
  if (ev === 'meet-invite') {
    if (m?.id === d.id) return;
    if (CALLS.cur || m) { CALLS.pendingInvite = d; return toast(`Te invitan a la reunión «${d.title}»; te aparece al terminar`, ''); }
    return d.rejoin ? meetJoin(d) : meetInviteUi(d);
  }
  if (ev === 'meet-host') { if (!m || m.id !== d.id) POST(`/api/meetings/${d.id}/end`, {}).catch(() => {}); return; } // se recargó la página de quien convocaba
  if (ev === 'meet-end') {
    if (CALLS.invite?.id === d.id) { callToneStop(); CALLS.invite = null; meetBox(null); }
    if (CALLS.pendingInvite?.id === d.id) CALLS.pendingInvite = null;
    if (m?.id === d.id) { toast(d.reason === 'host' ? 'La reunión terminó: quien convocó se desconectó' : 'La reunión terminó', ''); meetClean(); }
    return;
  }
  if (!m || m.id !== d.id) return;
  if (ev === 'meet-roster') { m.roster = d; if (!m.host) m.hostMuted = !!d.people.find((p) => p.id === store.user.id)?.muted; meetUi(); }
  else if (ev === 'meet-join' && m.host) { try { await meetHostPeer(d.user.id); } catch (e) { console.warn('reunión', e); } }
  else if (ev === 'meet-leave' && m.host) meetHostDrop(d.user_id);
  else if (ev === 'meet-muted' && !m.host) { m.hostMuted = d.muted; meetUi(); toast(d.muted ? 'La oficina te silenció' : 'Ya puedes hablar', ''); }
  else if (ev === 'meet-signal') {
    const pc = m.host ? m.peers.get(d.from)?.pc : m.pc; if (!pc) return;
    const bag = m.host ? m.peers.get(d.from) : m;
    if (d.data?.sdp) {
      await pc.setRemoteDescription(d.data.sdp);
      for (const x of bag.pending.splice(0)) await pc.addIceCandidate(x).catch(() => {});
      if (d.data.sdp.type === 'offer') { const ans = await pc.createAnswer(); await pc.setLocalDescription(ans); await POST(`/api/meetings/${m.id}/signal`, { data: { sdp: pc.localDescription } }); }
    } else if (d.data?.ice) {
      if (pc.remoteDescription) await pc.addIceCandidate(d.data.ice).catch(() => {}); else bag.pending.push(d.data.ice);
    }
  }
}
// elegir participantes: para iniciar una reunión o invitar a más en la reunión en curso
async function meetPicker({ invite = false, preset = [] } = {}) {
  const [users, on, offices] = await Promise.all([GET('/api/users?role=repartidor&active=1').catch(() => []), GET('/api/calls/online').catch(() => ({ users: [] })), GET('/api/warehouses').catch(() => [])]);
  const online = new Set(on.users || []);
  const inMeet = new Set((CALLS.meet?.roster?.people || []).filter((p) => p.st === 'joined' || p.st === 'invited').map((p) => p.id));
  const list = (Array.isArray(users) ? users : users.rows || []).filter((u) => u.active && u.id !== store.user.id && !inMeet.has(u.id)).sort((a, b) => online.has(b.id) - online.has(a.id) || a.name.localeCompare(b.name));
  const offName = new Map((Array.isArray(offices) ? offices : []).map((w) => [w.id, w.name]));
  const m = modal(invite ? 'Invitar a la reunión' : '👥 Nueva reunión de voz', `
    ${invite ? '' : `<label class="f">Tema<input id="mpT" maxlength="80" value="Revisión de productividad y rutas" /></label>`}
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0"><select id="mpOff" style="width:auto"><option value="">Todas las oficinas</option>${[...offName].map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select>
      <label class="row" style="gap:4px"><input type="checkbox" id="mpOn" /> Solo con la app abierta</label><span class="grow"></span>
      <button type="button" class="btn sm" id="mpAll">Marcar todos</button><button type="button" class="btn sm" id="mpNone">Ninguno</button></div>
    <div class="table-wrap" style="max-height:46vh"><table><tbody>${list.map((u) => `<tr data-off="${u.office_id || ''}" data-on="${online.has(u.id) ? 1 : 0}"><td style="width:30px"><input type="checkbox" class="mp" value="${u.id}" ${preset.includes(u.id) ? 'checked' : ''} /></td><td><b>${esc(u.name)}</b><br><small class="muted">${esc(offName.get(u.office_id) || '')}${u.phone ? ' · ' + esc(fmtTel(u.phone)) : ''}</small></td><td class="r"><small style="color:${online.has(u.id) ? 'var(--ok)' : 'var(--muted)'}">${online.has(u.id) ? '● app abierta' : '○ sin app abierta'}</small></td></tr>`).join('') || '<tr><td class="muted">No hay repartidores</td></tr>'}</tbody></table></div>
    <small class="muted">Suena a quien tiene la app abierta; a los demás les aparece la invitación al abrirla mientras la reunión siga. Tú hablas con todos y ellos se escuchan entre sí; puedes silenciar a cualquiera.</small>`,
    { wide: true, footer: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="mpGo">${invite ? 'Invitar' : '👥 Iniciar reunión'} (<span id="mpN">0</span>)</button>` });
  const rows = () => $$('tbody tr[data-off]', m.el).filter((tr) => !tr.hidden);
  const count = () => { $('#mpN', m.el).textContent = $$('.mp:checked', m.el).length; };
  const filt = () => { const o = $('#mpOff', m.el).value, onl = $('#mpOn', m.el).checked; $$('tbody tr[data-off]', m.el).forEach((tr) => { tr.hidden = (o && tr.dataset.off !== o) || (onl && tr.dataset.on !== '1'); }); };
  $('#mpOff', m.el).onchange = filt; $('#mpOn', m.el).onchange = filt;
  $('#mpAll', m.el).onclick = () => { rows().forEach((tr) => ($('.mp', tr).checked = true)); count(); };
  $('#mpNone', m.el).onclick = () => { $$('.mp', m.el).forEach((x) => (x.checked = false)); count(); };
  m.el.addEventListener('change', (e) => { if (e.target.classList.contains('mp')) count(); });
  count();
  $('#mpGo', m.el).onclick = async () => {
    const ids = $$('.mp:checked', m.el).filter((x) => !x.closest('tr').hidden).map((x) => Number(x.value));
    if (!ids.length) return toast('Elige al menos un participante', 'bad');
    if (invite) { try { const r = await POST(`/api/meetings/${CALLS.meet.id}/invite`, { user_ids: ids }); toast(`${r.invited} invitado(s)`, 'ok'); m.close(); } catch (e) { toast(e.message, 'bad'); } return; }
    m.close();
    await meetStart(($('#mpT', m.el)?.value || '').trim(), ids);
  };
}
// pantalla Reuniones: iniciar una reunión, llamar 1 a 1 y ver el historial
async function viewMeetings(v) {
  const [hist, users, on] = await Promise.all([GET('/api/meetings/history').catch(() => []), GET('/api/users?role=repartidor&active=1').catch(() => []), GET('/api/calls/online').catch(() => ({ users: [] }))]);
  const online = new Set(on.users || []);
  const drv = (Array.isArray(users) ? users : users.rows || []).filter((u) => u.active && u.id !== store.user.id).sort((a, b) => online.has(b.id) - online.has(a.id) || a.name.localeCompare(b.name));
  v.innerHTML = `
    <div class="card"><div class="row between" style="flex-wrap:wrap;gap:8px"><div><h3 style="margin:0">👥 Reuniones de voz</h3><small class="muted">Con uno, varios o todos los repartidores, por la app y sin costo. ${online.size ? `<b style="color:var(--ok)">${drv.filter((u) => online.has(u.id)).length} con la app abierta ahora</b>` : ''}</small></div>
      <div class="row" style="gap:6px"><button class="btn primary" id="mtNew">👥 Nueva reunión</button><button class="btn" id="mtAllOn">Reunión con todos los que están en línea</button></div></div></div>
    <div class="card"><h3>Llamada 1 a 1</h3><div class="table-wrap" style="max-height:40vh"><table><tbody>${drv.map((u) => `<tr><td><b>${esc(u.name)}</b><br><small class="muted">${u.phone ? `<a href="tel:${esc(String(u.phone).replace(/[^\d+]/g, ''))}">${esc(fmtTel(u.phone))}</a>` : ''}${u.email ? ` · <a href="mailto:${esc(u.email)}">${esc(u.email)}</a>` : ''}</small></td><td><small style="color:${online.has(u.id) ? 'var(--ok)' : 'var(--muted)'}">${online.has(u.id) ? '● app abierta' : '○ sin app abierta'}</small></td><td class="r"><button class="btn sm" data-call="${u.id}" data-name="${esc(u.name)}" ${online.has(u.id) ? '' : 'disabled title="No tiene la app abierta"'}>📞 Llamar</button></td></tr>`).join('') || '<tr><td class="muted">No hay repartidores</td></tr>'}</tbody></table></div></div>
    <div class="card"><h3>Historial</h3><div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Tema</th><th>Convocó</th><th class="r">Duración</th><th>Participantes</th></tr></thead><tbody>${hist.map((h) => `<tr><td>${fmtDT(h.started_at)}</td><td>${esc(h.title)}</td><td>${esc(h.host_name || '')}</td><td class="r num">${callFmt(h.seconds || 0)}</td><td><small title="${esc(h.participants.map((p) => `${p.name} (${callFmt(p.seconds || 0)})`).join(', '))}">${h.participants.length} de ${h.invited}: ${esc(h.participants.slice(0, 4).map((p) => p.name.split(' ')[0]).join(', '))}${h.participants.length > 4 ? '…' : ''}</small></td></tr>`).join('') || '<tr><td colspan="5" class="muted">Aún no hay reuniones</td></tr>'}</tbody></table></div></div>`;
  $('#mtNew', v).onclick = () => meetPicker();
  $('#mtAllOn', v).onclick = () => { const ids = drv.filter((u) => online.has(u.id)).map((u) => u.id); if (!ids.length) return toast('Nadie tiene la app abierta ahora', 'bad'); meetPicker({ preset: ids }); };
  $$('[data-call]', v).forEach((b) => (b.onclick = () => callStart({ to: Number(b.dataset.call), label: b.dataset.name })));
}
