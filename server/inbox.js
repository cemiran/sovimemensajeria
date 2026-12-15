// Inbox de atención a clientes por WhatsApp (Evolution API, como el CRM de crm.sovime.com).
// - Evolution manda cada mensaje entrante (MESSAGES_UPSERT) al webhook /api/inbox/webhook?token=…
// - La conversación se liga sola al cliente y su pedido por el teléfono (móvil, adicional o número Telnor)
//   o por un número / guía que el cliente escriba.
// - La oficina contesta desde la app; la IA (Claude) puede contestar sola dudas del estado del pedido
//   y pasa a una persona lo que no sabe (se pausa en esa conversación y queda como pendiente).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { db, getSettings, UPLOAD_DIR } = require('./db');

db.exec(`
CREATE TABLE IF NOT EXISTS inbox_conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT NOT NULL UNIQUE,          -- 10 dígitos (clave de la conversación)
  number TEXT,                         -- número completo para contestar (52…)
  name TEXT,                           -- nombre de perfil de WhatsApp
  customer_id INTEGER,
  order_id INTEGER,
  status TEXT NOT NULL DEFAULT 'abierta',  -- abierta | cerrada
  ai_active INTEGER NOT NULL DEFAULT 1,
  ai_note TEXT,                        -- por qué la IA pasó la conversación a una persona
  unread INTEGER NOT NULL DEFAULT 0,
  last_message_at TEXT,
  last_preview TEXT,
  last_inbound_at TEXT,
  last_agent_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS inbox_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL,
  direction TEXT NOT NULL,             -- IN | OUT
  author TEXT NOT NULL,                -- CLIENTE | IA | HUMANO
  user_id INTEGER,
  body TEXT,
  media_path TEXT,
  media_mime TEXT,
  wa_id TEXT,
  status TEXT,                         -- enviado | fallido
  error TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_inbox_msgs ON inbox_messages(conversation_id, id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_inbox_waid ON inbox_messages(wa_id) WHERE wa_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_inbox_last ON inbox_conversations(last_message_at);
`);

// Dirección interna de WhatsApp (…@lid) del chat: a ella se contesta, porque al número ya no siempre se entrega
try { db.exec('ALTER TABLE inbox_conversations ADD COLUMN jid TEXT'); } catch {}
// Soporte de repartidores desde la app: misma bandeja del Inbox, pero no va por WhatsApp (driver_id = repartidor)
try { db.exec('ALTER TABLE inbox_conversations ADD COLUMN driver_id INTEGER'); } catch {}

const DEFAULT_EVO_URL = 'http://evolution-api:8080';
// Nombre de la instancia en Evolution. Sin dígitos y distinto de las empresas del CRM,
// para que el webhook global del CRM la ignore ("instancia no ligada") y no conteste dos veces.
const DEFAULT_INSTANCE = 'atencion-ultimamilla';
// El modelo más económico de Claude: alcanza para contestar el estado de los pedidos
const AI_MODEL = 'claude-haiku-5-5';

const cfg = () => {
  const s = getSettings();
  return {
    s,
    url: String(s.inbox_evo_url || DEFAULT_EVO_URL).replace(/\/$/, ''),
    key: s.inbox_evo_key || '',
    instance: s.inbox_instance || DEFAULT_INSTANCE,
    token: s.inbox_hook_token || '',
    aiKey: s.inbox_ai_key || '',
    aiOn: s.inbox_ai !== '0',
  };
};
function hookToken() {
  let t = getSettings().inbox_hook_token;
  if (!t) {
    t = crypto.randomBytes(24).toString('hex');
    db.prepare("INSERT INTO settings (key, value) VALUES ('inbox_hook_token', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(t);
  }
  return t;
}
const ten = (x) => String(x || '').replace(/\D/g, '').slice(-10);

// ---------- Evolution API ----------
async function evo(p, init = {}) {
  const c = cfg();
  if (!c.key) throw new Error('Falta la llave de Evolution API (Configuración › Inbox WhatsApp)');
  const res = await fetch(c.url + p, {
    ...init,
    headers: { 'Content-Type': 'application/json', apikey: c.key, ...(init.headers || {}) },
    signal: AbortSignal.timeout(init.timeout || 20000),
  });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch {}
  if (!res.ok) {
    const e = new Error(`Evolution ${res.status}: ${String(typeof data === 'string' ? data : JSON.stringify(data)).slice(0, 200)}`);
    e.status = res.status;
    throw e;
  }
  return data;
}
const inst = () => encodeURIComponent(cfg().instance);
const webhookUrl = () => `${process.env.INBOX_HOOK_BASE || 'http://sovime:3000'}/api/inbox/webhook?token=${hookToken()}`;

async function setWebhook() {
  return evo(`/webhook/set/${inst()}`, {
    method: 'POST',
    body: JSON.stringify({ webhook: { enabled: true, url: webhookUrl(), byEvents: false, base64: true, events: ['MESSAGES_UPSERT'] } }),
  });
}
async function status() {
  const c = cfg();
  const out = { configured: !!c.key, instance: c.instance, url: c.url, ai: c.aiOn, ai_key: !!c.aiKey, state: 'sin_configurar' };
  if (!c.key) return out;
  try {
    // Evolution responde 404 cuando la instancia todavía no existe
    const list = await evo(`/instance/fetchInstances?instanceName=${inst()}`).catch((e) => { if (e.status === 404) return []; throw e; });
    const i = (Array.isArray(list) ? list : []).find((x) => x.name === c.instance);
    if (!i) return { ...out, state: 'sin_instancia' };
    out.state = i.connectionStatus || 'close';
    out.number = i.ownerJid ? '+' + String(i.ownerJid).split('@')[0] : null;
    out.profile = i.profileName || null;
  } catch (e) {
    out.state = 'error';
    out.error = e.message;
  }
  return out;
}
// Crea la instancia (si falta), apunta su webhook a esta app y devuelve el QR para vincular el teléfono
async function connect() {
  const c = cfg();
  const st = await status();
  if (st.state === 'error') throw new Error(st.error);
  if (st.state === 'sin_instancia') {
    await evo('/instance/create', { method: 'POST', body: JSON.stringify({ instanceName: c.instance, integration: 'WHATSAPP-BAILEYS', qrcode: true, groupsIgnore: true }) });
  }
  await setWebhook();
  if (st.state === 'open') return { state: 'open' };
  const q = await evo(`/instance/connect/${inst()}`);
  return { state: 'esperando_qr', qr: q?.base64 || null, code: q?.pairingCode || null };
}
async function logout() {
  return evo(`/instance/logout/${inst()}`, { method: 'DELETE' });
}
async function sendText(number, text) {
  const r = await evo(`/message/sendText/${inst()}`, { method: 'POST', body: JSON.stringify({ number, text }) });
  return r?.key?.id || null;
}

// ---------- Cliente y pedido ----------
function findCustomer(phone10) {
  if (!phone10 || phone10.length < 10) return null;
  return db
    .prepare(
      `SELECT id FROM customers WHERE (
         substr(replace(replace(replace(phone,' ',''),'-',''),'+',''), -10) = ?
         OR substr(replace(replace(replace(phone_alt,' ',''),'-',''),'+',''), -10) = ?
         OR substr(replace(replace(replace(external_id,' ',''),'-',''),'+',''), -10) = ?)
       ORDER BY (SELECT MAX(id) FROM orders WHERE customer_id = customers.id) DESC LIMIT 1`
    )
    .get(phone10, phone10, phone10)?.id || null;
}
function latestOrder(customerId) {
  if (!customerId) return null;
  return (
    db.prepare("SELECT id FROM orders WHERE customer_id = ? AND status IN ('pendiente','asignado','cargado','fallido') ORDER BY id DESC LIMIT 1").get(customerId)?.id ||
    db.prepare('SELECT id FROM orders WHERE customer_id = ? ORDER BY id DESC LIMIT 1').get(customerId)?.id ||
    null
  );
}
// Si el cliente escribe un número de 10 dígitos o su guía, se intenta ligar con eso
function linkFromText(text) {
  const t = String(text || '');
  const guide = t.toUpperCase().match(/\bUM[A-Z0-9]{8,12}\b/);
  if (guide) {
    const o = db.prepare('SELECT id, customer_id FROM orders WHERE tracking_code = ?').get(guide[0]);
    if (o) return { customer_id: o.customer_id, order_id: o.id };
  }
  for (const m of t.replace(/[\s().-]/g, '').match(/\d{10,13}/g) || []) {
    const c = findCustomer(m.slice(-10));
    if (c) return { customer_id: c, order_id: latestOrder(c) };
  }
  return null;
}

const STATUS_TXT = { pendiente: 'pendiente de programar', asignado: 'programado en ruta', cargado: 'en el vehículo del repartidor, en camino', entregado: 'entregado', fallido: 'visita sin entrega, por reprogramar', cancelado: 'cancelado' };
function orderContext(conv) {
  if (!conv.customer_id) return null;
  const c = db.prepare('SELECT id, name, phone, phone_alt, external_id, address, colonia, city, baja_at FROM customers WHERE id = ?').get(conv.customer_id);
  if (!c) return null;
  const o = conv.order_id
    ? db.prepare('SELECT o.*, u.name driver_name FROM orders o LEFT JOIN users u ON u.id = o.driver_id WHERE o.id = ?').get(conv.order_id)
    : null;
  const ev = o ? db.prepare('SELECT result, reason, receiver_name, created_at FROM evidences WHERE order_id = ? ORDER BY id DESC LIMIT 1').get(o.id) : null;
  const serials = o ? db.prepare("SELECT GROUP_CONCAT(serial, ', ') sn FROM serials WHERE order_id = ?").get(o.id)?.sn : null;
  return { c, o, ev, serials };
}

// ---------- Registro de mensajes ----------
function convByPhone(phone10, number, name, lid) {
  let conv = db.prepare('SELECT * FROM inbox_conversations WHERE phone = ?').get(phone10);
  if (!conv) {
    const customer_id = findCustomer(phone10);
    const r = db
      .prepare('INSERT INTO inbox_conversations (phone, number, name, customer_id, order_id, ai_active) VALUES (?,?,?,?,?,?)')
      .run(phone10, number, name || null, customer_id, latestOrder(customer_id), cfg().aiOn ? 1 : 0);
    conv = db.prepare('SELECT * FROM inbox_conversations WHERE id = ?').get(r.lastInsertRowid);
  }
  if (lid && lid !== conv.jid) {
    db.prepare('UPDATE inbox_conversations SET jid = ? WHERE id = ?').run(lid, conv.id);
    conv.jid = lid;
  }
  if ((name && name !== conv.name) || (number && number !== conv.number)) {
    db.prepare('UPDATE inbox_conversations SET name = COALESCE(?, name), number = COALESCE(?, number) WHERE id = ?').run(name || null, number || null, conv.id);
  }
  return conv;
}
function addMessage(convId, m) {
  const r = db
    .prepare('INSERT OR IGNORE INTO inbox_messages (conversation_id, direction, author, user_id, body, media_path, media_mime, wa_id, status, error) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(convId, m.direction, m.author, m.user_id || null, m.body || null, m.media_path || null, m.media_mime || null, m.wa_id || null, m.status || null, m.error || null);
  if (!r.changes) return null;
  const preview = (m.body || (m.media_mime ? '📎 Adjunto' : '')).slice(0, 140);
  if (m.direction === 'IN') {
    db.prepare("UPDATE inbox_conversations SET unread = unread + 1, status = 'abierta', last_message_at = datetime('now'), last_inbound_at = datetime('now'), last_preview = ? WHERE id = ?").run(preview, convId);
  } else if (m.status !== 'fallido') {
    db.prepare("UPDATE inbox_conversations SET last_message_at = datetime('now'), last_agent_at = datetime('now'), last_preview = ? WHERE id = ?").run(preview, convId);
  }
  return Number(r.lastInsertRowid);
}

// Envía un texto a la conversación y lo deja registrado (enviado o fallido)
async function reply(convId, text, author, userId) {
  const conv = db.prepare('SELECT * FROM inbox_conversations WHERE id = ?').get(convId);
  if (!conv) throw new Error('Conversación no encontrada');
  const body = String(text || '').trim().slice(0, 4000);
  if (!body) throw new Error('Escribe el mensaje');
  // conversación de soporte de un repartidor: la respuesta le llega en la app, no por WhatsApp
  if (conv.driver_id) return addMessage(convId, { direction: 'OUT', author, user_id: userId, body, status: 'enviado' });
  if (getSettings().practice_mode === '1' && !process.env.INBOX_ALLOW_PRACTICE) {
    return addMessage(convId, { direction: 'OUT', author, user_id: userId, body, status: 'enviado', error: 'Copia de práctica: no se envió por WhatsApp' });
  }
  try {
    // México: WhatsApp entrega a 52 + 10 dígitos; el formato viejo 521… (como llega en algunos mensajes) no se entrega
    const num = String(conv.number || '');
    const to = conv.jid || (!num || num.startsWith('52') ? '52' + conv.phone : num);
    const waId = await sendText(to, body);
    return addMessage(convId, { direction: 'OUT', author, user_id: userId, body, wa_id: waId, status: 'enviado' });
  } catch (e) {
    addMessage(convId, { direction: 'OUT', author, user_id: userId, body, status: 'fallido', error: e.message.slice(0, 300) });
    throw e;
  }
}

// ---------- Webhook ----------
function extractText(m = {}) {
  return (
    m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || m.documentMessage?.caption ||
    m.documentWithCaptionMessage?.message?.documentMessage?.caption || m.buttonsResponseMessage?.selectedDisplayText || m.listResponseMessage?.title || ''
  );
}
function mediaInfo(m = {}) {
  if (m.imageMessage) return { kind: 'Imagen', mime: m.imageMessage.mimetype || 'image/jpeg' };
  if (m.documentMessage || m.documentWithCaptionMessage) {
    const d = m.documentMessage || m.documentWithCaptionMessage.message.documentMessage;
    return { kind: 'Documento', mime: d.mimetype || 'application/octet-stream', fileName: d.fileName };
  }
  if (m.audioMessage) return { kind: 'Audio', mime: (m.audioMessage.mimetype || 'audio/ogg').split(';')[0] };
  if (m.videoMessage) return { kind: 'Video', mime: m.videoMessage.mimetype || 'video/mp4' };
  if (m.stickerMessage) return { kind: 'Sticker', mime: 'image/webp' };
  if (m.locationMessage) return { kind: 'Ubicación' };
  return null;
}
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'video/mp4': 'mp4' };
async function saveMedia(item, info) {
  if (!info?.mime) return null;
  let b64 = item.message?.base64 || item.base64 || null;
  if (!b64) {
    try { b64 = (await evo(`/chat/getBase64FromMediaMessage/${inst()}`, { method: 'POST', body: JSON.stringify({ message: { key: item.key, message: item.message }, convertToMp4: false }) }))?.base64; } catch {}
  }
  if (!b64) return null;
  const buf = Buffer.from(String(b64).replace(/^data:[^,]+,/, ''), 'base64');
  if (!buf.length || buf.length > 15 * 1024 * 1024) return null;
  const name = `inbox_${Date.now()}_${crypto.randomBytes(8).toString('hex')}.${EXT[info.mime] || 'bin'}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return name;
}

const queue = new Map(); // una respuesta de IA a la vez por conversación
async function handleWebhook(payload) {
  if (payload?.instance && payload.instance !== cfg().instance) return { ignored: 'otra instancia' };
  const event = String(payload?.event || '').toLowerCase().replace(/_/g, '.');
  if (event && event !== 'messages.upsert') return { ignored: event };
  const items = Array.isArray(payload?.data) ? payload.data : payload?.data ? [payload.data] : [];
  let handled = 0;
  for (const it of items) {
    const key = it.key || {};
    let jid = key.remoteJid || '';
    const lid = jid.endsWith('@lid') ? jid : null;
    if (lid) jid = key.senderPn || key.remoteJidAlt || key.participantPn || '';
    if (!jid || jid.includes('@g.us') || jid.includes('broadcast') || jid.includes('newsletter')) continue;
    const number = jid.split('@')[0].split(':')[0].replace(/\D/g, '');
    const phone10 = ten(number);
    if (phone10.length < 10) continue;
    const m = it.message || {};
    const text = extractText(m);
    const info = mediaInfo(m);
    if (!text && !info) continue;
    const conv = convByPhone(phone10, number, key.fromMe ? null : it.pushName, lid);
    if (key.fromMe) {
      // contestado directo desde el teléfono vinculado: se registra para que la oficina lo vea
      if (key.id && db.prepare('SELECT 1 FROM inbox_messages WHERE wa_id = ?').get(key.id)) continue;
      addMessage(conv.id, { direction: 'OUT', author: 'HUMANO', body: text || `[${info.kind}]`, wa_id: key.id, status: 'enviado' });
      handled++;
      continue;
    }
    const media = info ? await saveMedia(it, info) : null;
    const body = text || (media ? '' : `[${info.kind}]`);
    const id = addMessage(conv.id, { direction: 'IN', author: 'CLIENTE', body, media_path: media, media_mime: media ? info.mime : null, wa_id: key.id });
    if (!id) continue;
    handled++;
    if (!conv.customer_id && text) {
      const link = linkFromText(text);
      if (link) db.prepare('UPDATE inbox_conversations SET customer_id = ?, order_id = ? WHERE id = ?').run(link.customer_id, link.order_id, conv.id);
    }
    scheduleAi(conv.id);
  }
  return { ok: true, handled };
}
function scheduleAi(convId) {
  // espera unos segundos por si el cliente manda varios mensajes seguidos
  clearTimeout(queue.get(convId));
  queue.set(convId, setTimeout(() => { queue.delete(convId); aiRespond(convId).catch((e) => console.error('[Inbox IA]', e.message)); }, Number(process.env.INBOX_AI_DELAY_MS ?? 6000)));
}

// ---------- IA (Claude) ----------
const SYSTEM = `Eres el asistente de atención por WhatsApp de una empresa de mensajería que entrega módems de Telnor (Proveedor Autorizado Telnor) a domicilio en Baja California.
Contestas en español de México, breve (1 a 3 frases), cordial y claro, sin emojis de más.
Usa SOLO los datos del pedido que te da el sistema. No inventes fechas, horarios, nombres ni estados. Si no hay pedido ligado, pide amablemente el número de teléfono Telnor (10 dígitos) o la guía para ubicarlo.
Puedes: decir el estado del pedido, la fecha programada, quién recibió si ya se entregó, compartir la liga de rastreo, y explicar que un repartidor lo visitará.
No puedes cambiar nada (ni dirección, ni fecha, ni cancelar): en esos casos, quejas, pagos, aclaraciones de servicio de Telnor, temas legales, enojo o cualquier cosa que no sepas, contesta que una persona del equipo lo atenderá en breve y marca needs_human = true.
Nunca pidas contraseñas, datos bancarios ni códigos.`;
const SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: 'Mensaje para el cliente' },
    needs_human: { type: 'boolean', description: 'true si una persona del equipo debe atender' },
    reason: { type: 'string', description: 'Motivo breve para el equipo cuando needs_human es true' },
  },
  required: ['reply', 'needs_human', 'reason'],
  additionalProperties: false,
};
function contextText(conv) {
  const x = orderContext(conv);
  const s = getSettings();
  const lines = [`Empresa: ${s.company_name || 'Sovime Mensajería'}. Fecha de hoy: ${new Date().toLocaleDateString('es-MX', { timeZone: 'America/Tijuana', dateStyle: 'full' })}.`];
  if (!x) return lines.concat('No hay cliente ni pedido ligado a este número.').join('\n');
  const { c, o, ev, serials } = x;
  lines.push(`Cliente: ${c.name}. Número Telnor: ${c.external_id || 'sin dato'}. Domicilio: ${[c.address, c.colonia, c.city].filter(Boolean).join(', ')}.${c.baja_at ? ' (Cliente dado de baja.)' : ''}`);
  if (!o) return lines.concat('El cliente no tiene pedidos.').join('\n');
  const notify = require('./notify');
  lines.push(`Pedido ${o.tracking_code}: ${STATUS_TXT[o.status] || o.status}.` + (o.scheduled_date ? ` Fecha programada: ${o.scheduled_date}.` : '') + (o.eta ? ` Llegada estimada: ${o.eta}.` : '') + (o.driver_name ? ` Repartidor: ${String(o.driver_name).split(/\s+/)[0]}.` : ''));
  if (serials) lines.push(`Módem (S/N): ${serials}.`);
  if (o.delivered_at) lines.push(`Entregado el ${o.delivered_at} a ${ev?.receiver_name || 'quien recibió'}.`);
  if (o.status === 'fallido' && ev?.reason) lines.push(`Última visita sin entrega: ${ev.reason}.`);
  if (o.status === 'cancelado' && o.cancel_reason) lines.push(`Motivo de cancelación: ${o.cancel_reason}.`);
  if (o.public_token) lines.push(`Liga de rastreo y comprobante: ${notify.trackLink(s, o.public_token)}`);
  return lines.join('\n');
}
let aiImpl = null; // para pruebas
async function callClaude(system, messages) {
  if (aiImpl) return aiImpl(system, messages);
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new (Anthropic.default || Anthropic)({ apiKey: cfg().aiKey, maxRetries: 2, timeout: 60000 });
  const r = await client.beta.messages.create({
    model: AI_MODEL,
    max_tokens: 2000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    system,
    messages,
  });
  if (r.stop_reason === 'refusal') return { reply: '', needs_human: true, reason: 'La IA no pudo contestar este mensaje' };
  const t = r.content.find((b) => b.type === 'text')?.text || '';
  return JSON.parse(t);
}
async function aiRespond(convId) {
  const c = cfg();
  const conv = db.prepare('SELECT * FROM inbox_conversations WHERE id = ?').get(convId);
  if (!conv || conv.driver_id || !conv.ai_active || !c.aiOn || (!c.aiKey && !aiImpl)) return null;
  // solo si lo último es del cliente (nadie contestó mientras tanto)
  const last = db.prepare('SELECT direction FROM inbox_messages WHERE conversation_id = ? ORDER BY id DESC LIMIT 1').get(convId);
  if (last?.direction !== 'IN') return null;
  const hist = db.prepare("SELECT direction, author, body, media_mime FROM inbox_messages WHERE conversation_id = ? AND (status IS NULL OR status != 'fallido') ORDER BY id DESC LIMIT 20").all(convId).reverse();
  const messages = [];
  for (const h of hist) {
    const role = h.direction === 'IN' ? 'user' : 'assistant';
    const text = (h.body || (h.media_mime ? '[El cliente mandó un archivo adjunto]' : '')).trim() || '…';
    if (messages.length && messages.at(-1).role === role) messages.at(-1).content += '\n' + text;
    else messages.push({ role, content: text });
  }
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages.at(-1).role !== 'user') return null;
  const system = `${SYSTEM}\n\nDatos del sistema para esta conversación:\n${contextText(conv)}`;
  let out;
  try {
    out = await callClaude(system, messages);
  } catch (e) {
    console.error('[Inbox IA]', e.message);
    db.prepare('UPDATE inbox_conversations SET ai_active = 0, ai_note = ? WHERE id = ?').run('La IA falló al contestar; atiende tú', convId);
    return null;
  }
  if (out?.reply) await reply(convId, out.reply, 'IA', null).catch((e) => console.error('[Inbox IA] envío', e.message));
  if (out?.needs_human) db.prepare('UPDATE inbox_conversations SET ai_active = 0, ai_note = ?, last_agent_at = NULL WHERE id = ?').run((out.reason || 'Requiere atención de una persona').slice(0, 200), convId);
  return out;
}

module.exports = {
  DEFAULT_INSTANCE, DEFAULT_EVO_URL, AI_MODEL,
  status, connect, logout, setWebhook, handleWebhook, reply, aiRespond, addMessage, sendText, hookToken, orderContext, findCustomer, latestOrder,
  _setAi(fn) { aiImpl = fn; },
};
