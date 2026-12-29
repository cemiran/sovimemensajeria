// Capa de datos: SQLite embebido (node:sqlite) en modo WAL.
// Para >500 usuarios concurrentes o varias instancias, migrar a PostgreSQL (ver README).
const { DatabaseSync, StatementSync } = require('node:sqlite');
const path = require('path');

// Listas rápidas: node:sqlite arma cada fila como objeto con un camino lento cuando hay muchas columnas.
// Se leen las filas como arreglos y se arma el objeto con una clase de forma fija (mismo resultado, ~3-4 veces más rápido y JSON más ligero de generar).
if (StatementSync && typeof StatementSync.prototype.setReturnArrays === 'function' && typeof StatementSync.prototype.columns === 'function') {
  const nativeAll = StatementSync.prototype.all;
  const ROW_CLASSES = new Map();
  const rowClass = (names) => {
    const key = names.join('\u0001');
    let R = ROW_CLASSES.get(key);
    if (!R) {
      R = new Function('a', names.map((n, i) => `this[${JSON.stringify(n)}] = a[${i}];`).join('\n'));
      R.prototype = Object.prototype; // objetos simples: JSON y Object.keys iguales que antes
      if (ROW_CLASSES.size > 2000) ROW_CLASSES.clear();
      ROW_CLASSES.set(key, R);
    }
    return R;
  };
  StatementSync.prototype.all = function (...args) {
    let cols;
    try { cols = this.columns(); } catch { cols = null; }
    if (!cols || !cols.length) return nativeAll.apply(this, args);
    this.setReturnArrays(true);
    let out;
    try { out = nativeAll.apply(this, args); } finally { this.setReturnArrays(false); }
    const R = rowClass(cols.map((c) => c.name));
    for (let i = 0; i < out.length; i++) out[i] = new R(out[i]);
    return out;
  };
}
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'ultimamilla.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 5000;
`);

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','despachador','repartidor')),
  phone TEXT,
  vehicle TEXT,
  capacity INTEGER DEFAULT 40,
  active INTEGER NOT NULL DEFAULT 1,
  last_lat REAL, last_lng REAL, last_seen TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  barcode TEXT UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  unit TEXT DEFAULT 'pza',
  stock INTEGER NOT NULL DEFAULT 0,
  min_stock INTEGER NOT NULL DEFAULT 0,
  location TEXT,
  weight_kg REAL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inventory_movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  type TEXT NOT NULL CHECK (type IN ('entrada','salida','ajuste','devolucion')),
  qty INTEGER NOT NULL,
  stock_after INTEGER NOT NULL,
  reference TEXT,
  user_id INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_mov_product ON inventory_movements(product_id, created_at);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT NOT NULL,
  reference TEXT,
  city TEXT,
  zip TEXT,
  lat REAL,
  lng REAL,
  window_start TEXT,
  window_end TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);

CREATE TABLE IF NOT EXISTS routes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  driver_id INTEGER REFERENCES users(id),
  date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'planificada' CHECK (status IN ('planificada','en_curso','completada')),
  depot_lat REAL, depot_lng REAL,
  distance_km REAL, original_distance_km REAL, est_minutes REAL,
  started_at TEXT, finished_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_routes_date ON routes(date, driver_id);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tracking_code TEXT NOT NULL UNIQUE,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  status TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (status IN ('pendiente','asignado','cargado','entregado','fallido','cancelado')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal','alta')),
  scheduled_date TEXT NOT NULL,
  driver_id INTEGER REFERENCES users(id),
  route_id INTEGER REFERENCES routes(id) ON DELETE SET NULL,
  stop_seq INTEGER,
  eta TEXT,
  leg_km REAL,
  cod_amount REAL DEFAULT 0,
  notes TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  loaded_at TEXT, delivered_at TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_orders_route ON orders(route_id, stop_seq);
CREATE INDEX IF NOT EXISTS idx_orders_driver ON orders(driver_id, scheduled_date);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS evidences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  driver_id INTEGER REFERENCES users(id),
  result TEXT NOT NULL CHECK (result IN ('entregado','fallido')),
  receiver_name TEXT,
  receiver_relation TEXT,
  reason TEXT,
  photo_path TEXT,
  signature_path TEXT,
  barcode_verified INTEGER DEFAULT 0,
  lat REAL, lng REAL,
  distance_to_customer_m REAL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_evid_order ON evidences(order_id);

CREATE TABLE IF NOT EXISTS driver_locations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  driver_id INTEGER NOT NULL REFERENCES users(id),
  lat REAL NOT NULL, lng REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_loc_driver ON driver_locations(driver_id, created_at);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
`);

const defaults = {
  company_name: 'Sovime Mensajería',
  depot_name: 'Almacén central',
  depot_lat: '19.4326',
  depot_lng: '-99.1332',
  avg_speed_kmh: '22',
  service_minutes: '6',
  road_factor: '1.35',
  start_time: '09:00',
};
const ins = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
for (const [k, v] of Object.entries(defaults)) ins.run(k, v);

// ---- Migraciones ligeras (bases creadas con versiones anteriores) ----
const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
for (const [col, def] of [
  ['last_login', 'TEXT'],
  ['must_change_password', 'INTEGER NOT NULL DEFAULT 0'],
  ['token_version', 'INTEGER NOT NULL DEFAULT 0'],
  ['notes', 'TEXT'],
]) if (!userCols.includes(col)) db.exec(`ALTER TABLE users ADD COLUMN ${col} ${def}`);

db.exec(`
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  action TEXT NOT NULL,
  detail TEXT,
  ip TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_log(created_at);
`);
db.prepare("UPDATE settings SET value='Sovime Mensajería' WHERE key='company_name' AND value='Última Milla'").run();
// ---- Notificaciones, Google Sheets, rastreo y recepción ----
function addCols(table, cols) {
  const have = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  for (const [col, def] of cols) if (!have.includes(col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
}
addCols('customers', [['notify_sms', 'INTEGER NOT NULL DEFAULT 1'], ['notify_email', 'INTEGER NOT NULL DEFAULT 1'], ['notify_whatsapp', 'INTEGER NOT NULL DEFAULT 1']]);
addCols('orders', [['public_token', 'TEXT']]);
addCols('evidences', [['kind', "TEXT NOT NULL DEFAULT 'ruta'"], ['receiver_id_doc', 'TEXT']]);
addCols('driver_locations', [['accuracy', 'REAL'], ['speed', 'REAL'], ['heading', 'REAL']]);
db.exec(`
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_token ON orders(public_token);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  customer_id INTEGER REFERENCES customers(id),
  event TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('sms','email','whatsapp')),
  recipient TEXT NOT NULL,
  subject TEXT,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente','enviado','simulado','error')),
  provider_ref TEXT,
  error TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_try_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  sent_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_msg_status ON messages(status, next_try_at);
CREATE INDEX IF NOT EXISTS idx_msg_order ON messages(order_id);
CREATE TABLE IF NOT EXISTS sheet_sync (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  evidence_id INTEGER NOT NULL UNIQUE REFERENCES evidences(id) ON DELETE CASCADE,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente','enviado','error','desactivado')),
  error TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_try_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  sent_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_sheet_status ON sheet_sync(status, next_try_at);
`);
{
  const crypto = require('crypto');
  const up = db.prepare('UPDATE orders SET public_token=? WHERE id=?');
  for (const r of db.prepare('SELECT id FROM orders WHERE public_token IS NULL').all()) up.run(crypto.randomBytes(12).toString('hex'), r.id);
}
// ---- Inventario en manos de repartidores (custodia) ----
// Se crea después de la tabla serials (ver más abajo): serials.holder_id = repartidor que trae el equipo; NULL = en almacén.
// ---- Control por número de serie (cada equipo por su S/N) ----
addCols('products', [['serialized', 'INTEGER NOT NULL DEFAULT 0']]);
// estado real del SMS en el teléfono (SMS Gateway): Pending, Processed, Sent, Delivered, Failed
addCols('messages', [['gw_state', 'TEXT'], ['gw_checked_at', 'TEXT'], ['gw_device', 'TEXT'], ['gw_channel', 'TEXT']]);
db.exec(`
CREATE TABLE IF NOT EXISTS serials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  serial TEXT NOT NULL UNIQUE COLLATE NOCASE,
  status TEXT NOT NULL DEFAULT 'disponible' CHECK (status IN ('disponible','asignado','entregado','baja')),
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  reference TEXT,
  notes TEXT,
  received_at TEXT NOT NULL DEFAULT (datetime('now')),
  assigned_at TEXT,
  delivered_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_serials_product ON serials(product_id, status);
CREATE INDEX IF NOT EXISTS idx_serials_order ON serials(order_id);
CREATE TABLE IF NOT EXISTS serial_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  serial_id INTEGER NOT NULL REFERENCES serials(id) ON DELETE CASCADE,
  event TEXT NOT NULL,
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  user_id INTEGER REFERENCES users(id),
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_serial_events ON serial_events(serial_id, id);
`);

// ---- Cumplimiento: unidades, recurso confiable, checklists, cadena de frío, certificados ----
db.exec(`
CREATE TABLE IF NOT EXISTS vehicles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'van',
  plates TEXT NOT NULL,
  brand TEXT, model TEXT, year INTEGER, color TEXT,
  insurer TEXT, policy_no TEXT, insurance_expires TEXT, insurance_file TEXT,
  circulation_card TEXT, circulation_file TEXT,
  fumigation_date TEXT, fumigation_expires TEXT, fumigation_provider TEXT, fumigation_cert TEXT, fumigation_file TEXT,
  branded INTEGER NOT NULL DEFAULT 0,
  refrigerated INTEGER NOT NULL DEFAULT 0,
  temp_min REAL, temp_max REAL,
  thermometer_id TEXT, thermometer_calibrated TEXT, thermometer_file TEXT,
  driver_id INTEGER REFERENCES users(id),
  active INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_vehicles_plates ON vehicles(plates);
CREATE TABLE IF NOT EXISTS vehicle_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),
  driver_id INTEGER REFERENCES users(id),
  route_id INTEGER REFERENCES routes(id) ON DELETE SET NULL,
  date TEXT NOT NULL,
  fuel TEXT,
  odometer INTEGER,
  temp_c REAL,
  items_json TEXT NOT NULL,
  passed INTEGER NOT NULL DEFAULT 1,
  photo_path TEXT, signature_path TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_checks_date ON vehicle_checks(date, vehicle_id);
CREATE TABLE IF NOT EXISTS certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  folio TEXT NOT NULL UNIQUE,
  token TEXT NOT NULL UNIQUE,
  data_json TEXT NOT NULL,
  issued_by INTEGER REFERENCES users(id),
  issued_at TEXT NOT NULL DEFAULT (datetime('now')),
  valid_until TEXT NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0
);
`);
addCols('users', [['trusted_cert_folio', 'TEXT'], ['trusted_cert_issuer', 'TEXT'], ['trusted_cert_expires', 'TEXT'], ['trusted_cert_file', 'TEXT'],
  ['trainings_json', 'TEXT'], ['vehicle_id', 'INTEGER']]);
addCols('routes', [['vehicle_id', 'INTEGER'], ['check_id', 'INTEGER']]);
// usuario eliminado que tenía historial: la cuenta ya no existe para operar, su nombre se conserva en pedidos y entregas
addCols('users', [['deleted_at', 'TEXT']]);
addCols('customers', [['external_id', 'TEXT'], ['phone_alt', 'TEXT'], ['colonia', 'TEXT'], ['geo_quality', 'TEXT']]);
// Cliente de alta prioridad: sus pedidos nacen con prioridad alta y se suman a la ruta cercana al armarla
addCols('customers', [['priority', 'INTEGER DEFAULT 0']]);
// fecha en que Telnor escaló al cliente (lista de escalados): prioridad 1, los más atrasados primero
addCols('customers', [['escalated_at', 'TEXT']]);
db.exec(`CREATE TRIGGER IF NOT EXISTS orders_prio_from_customer AFTER INSERT ON orders
  WHEN (SELECT priority FROM customers WHERE id = NEW.customer_id) = 1 AND COALESCE(NEW.priority, '') <> 'alta'
  BEGIN UPDATE orders SET priority = 'alta' WHERE id = NEW.id; END`);
db.exec('CREATE INDEX IF NOT EXISTS idx_orders_priority ON orders(priority, status)');
// registro de la pestaña "Alta prioridad" en Google Sheets (qué fila ya se mandó)
db.exec('CREATE TABLE IF NOT EXISTS prio_sheet (order_id INTEGER PRIMARY KEY, hash TEXT, sent_at TEXT)');
// teléfonos siempre corridos (sin guiones, espacios ni paréntesis), una sola vez para lo que ya estaba
{
  const flat = (v) => { if (v == null) return v; const t = String(v).trim(); const d = t.replace(/[\s\-().\/]/g, ''); return /^\+?\d+$/.test(d) ? d : t; };
  if (!db.prepare("SELECT 1 FROM settings WHERE key='phones_flat_done'").get()) {
    for (const [tbl, cols] of [['customers', ['phone', 'phone_alt', 'external_id']], ['users', ['phone']]]) {
      const have = db.prepare(`PRAGMA table_info(${tbl})`).all().map((c) => c.name);
      for (const col of cols.filter((c) => have.includes(c))) {
        const up = db.prepare(`UPDATE ${tbl} SET ${col} = ? WHERE id = ?`);
        for (const r of db.prepare(`SELECT id, ${col} v FROM ${tbl} WHERE ${col} GLOB '*[^0-9+]*'`).all()) { const n = flat(r.v); if (n !== r.v) up.run(n, r.id); }
      }
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('phones_flat_done', '1')").run();
  }
}
db.exec('CREATE INDEX IF NOT EXISTS idx_customers_ext ON customers(external_id)');
db.exec('CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone)');
db.exec('CREATE INDEX IF NOT EXISTS idx_orders_cust_date ON orders(customer_id, scheduled_date)');
addCols('orders', [['shipment_type', "TEXT NOT NULL DEFAULT 'general'"], ['temp_min', 'REAL'], ['temp_max', 'REAL'], ['requires_seal', 'INTEGER NOT NULL DEFAULT 0'], ['seal_number', 'TEXT']]);
addCols('evidences', [['compliance_json', 'TEXT']]);
// evidencia de entrega: foto del producto entregado y foto de la fachada del domicilio (además de la foto de la recepción y la firma)
addCols('evidences', [['product_photo_path', 'TEXT'], ['facade_photo_path', 'TEXT']]);
addCols('orders', [['retry_at', 'TEXT']]);
// baja: motivo de la cancelación del pedido; cliente dado de baja (fecha y motivo)
addCols('orders', [['cancel_reason', 'TEXT']]);
// ruta en cuyo cierre se canceló el pedido: permite reabrirlos juntos si el problema fue del repartidor
addCols('orders', [['closed_route_id', 'INTEGER']]);
addCols('customers', [['baja_at', 'TEXT'], ['baja_reason', 'TEXT']]);
// seguimiento administrativo: entra al llegar a N visitas sin entregar; sale cuando la oficina verifica cliente y datos
addCols('orders', [['followup_at', 'TEXT'], ['followup_base', 'INTEGER NOT NULL DEFAULT 0'], ['followup_done_at', 'TEXT'], ['followup_by', 'INTEGER'], ['followup_note', 'TEXT']]);
addCols('users', [['route_mode', "TEXT NOT NULL DEFAULT 'continua'"]]);
// domicilio del repartidor: punto de salida opcional de sus rutas
addCols('users', [['home_lat', 'REAL'], ['home_lng', 'REAL'], ['home_address', 'TEXT']]);

const moreDefaults = {
  public_url: '',
  phone_country: '52',
  support_whatsapp: '526645866897',
  inbox_ai: '1',
  inbox_alert_min: '10',
  require_photo: '1',
  require_signature: '1',
  require_photo_product: '1',
  require_photo_facade: '1',
  require_client_confirm: '1',
  followup_visits: '3',
  delivery_pdf: '',
  delivery_pdf_name: '',
  fail_geofence_m: '300',
  workday_minutes: '540',
  osrm_url: 'https://routing.openstreetmap.de/routed-car',
  notif_enabled: '1',
  notif_matrix: JSON.stringify({
    registrado: { sms: 0, email: 1, whatsapp: 1 },
    en_camino: { sms: 1, email: 0, whatsapp: 1 },
    proximo: { sms: 1, email: 0, whatsapp: 1 },
    entregado: { sms: 1, email: 1, whatsapp: 1 },
    fallido: { sms: 1, email: 1, whatsapp: 1 },
  }),
  tpl_registrado: 'Hola {cliente}, {empresa} registró tu envío {guia} para el {fecha}. Número de servicio Telnor: {telnor}. Síguelo aquí: {link}',
  tpl_en_camino: '{cliente}, tu paquete {guia} ya va en camino. Número de servicio Telnor: {telnor}. Llegada estimada: {eta}. Rastreo en vivo: {link}',
  tpl_proximo: '{cliente}, {repartidor} llega en aprox. {minutos} min con tu paquete {guia}. Número de servicio Telnor: {telnor}. Rastreo: {link}',
  tpl_entregado: '¡Listo, {cliente}! Tu paquete {guia} fue entregado a {recibio} ({fecha_entrega}). Número de servicio Telnor: {telnor}. Comprobante con firma y foto: {link} Gracias por elegir {empresa}.',
  tpl_fallido: 'No pudimos entregar tu paquete {guia}: {motivo}. Número de servicio Telnor: {telnor}. Te contactaremos para reprogramar. {link}',
  sms_provider: 'simulacion',
  twilio_sid: '', twilio_token: '', twilio_from: '', twilio_wa_from: '',
  wa_provider: 'simulacion',
  wa_token: '', wa_phone_id: '',
  email_provider: 'simulacion',
  smtp_host: '', smtp_port: '587', smtp_secure: '0', smtp_user: '', smtp_pass: '', smtp_from: '',
  inventory_sheet_url: '',
  company_legal_name: '', company_rfc: '', company_address: '', company_phone: '', company_email: '', company_responsible: '',
  company_responsible_title: 'Representante legal', company_sanitary_license: '',
  compliance_in_delivery: '1',
  require_vehicle_check: '0',
  medical_practices: '[]',
  cert_validity_days: '90',
  sheets_enabled: '0',
  sheets_url: '',
  sheets_secret: '',
};
for (const [k, v] of Object.entries(moreDefaults)) ins.run(k, v);
db.prepare("UPDATE settings SET value=? WHERE key='tpl_entregado' AND value=?").run(moreDefaults.tpl_entregado,
  'Tu paquete {guia} fue entregado a {recibio} el {fecha_entrega}. Comprobante con firma y foto: {link} ¡Gracias por elegir {empresa}!');


function getSettings() {
  const out = {};
  for (const r of db.prepare('SELECT key, value FROM settings').all()) out[r.key] = r.value;
  return out;
}

// Transacción simple (node:sqlite no trae helper)
function tx(fn) {
  // anidada (p. ej. persistRoute dentro de otra transacción): corre dentro de la transacción de afuera
  if (db.isTransaction) return fn();
  db.exec('BEGIN IMMEDIATE');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

// ---- Inventario asignado a repartidores ----
addCols('serials', [['holder_id', 'INTEGER REFERENCES users(id)'], ['held_at', 'TEXT']]);
db.exec(`
CREATE INDEX IF NOT EXISTS idx_serials_holder ON serials(holder_id);
CREATE TABLE IF NOT EXISTS driver_stock (
  user_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, product_id)
);
CREATE TABLE IF NOT EXISTS custody_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  driver_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL,
  serial TEXT,
  action TEXT NOT NULL CHECK (action IN ('asignado','devuelto','entregado')),
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  by_user INTEGER REFERENCES users(id),
  reference TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_custody_driver ON custody_log(driver_id, created_at);
`);
// Inventario "abierto": salió del almacén y lo puede entregar cualquier repartidor
addCols('serials', [['open_pool', 'INTEGER NOT NULL DEFAULT 0']]);
db.exec(`
CREATE TABLE IF NOT EXISTS open_stock (
  product_id INTEGER PRIMARY KEY REFERENCES products(id),
  qty INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

// ---- Clientes mayoristas (empresas a las que Sovime da el servicio de entrega) ----
db.exec(`
CREATE TABLE IF NOT EXISTS accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  legal_name TEXT,
  rfc TEXT,
  contact_name TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  rate_delivery REAL NOT NULL DEFAULT 0,
  rate_failed REAL NOT NULL DEFAULT 0,
  payment_terms TEXT,
  notes TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);
addCols('orders', [['account_id', 'INTEGER REFERENCES accounts(id)']]);
addCols('orders', [['appointment_time', 'TEXT']]); // hora de entrega acordada con el cliente (HH:MM)
db.exec('CREATE INDEX IF NOT EXISTS idx_orders_account ON orders(account_id, scheduled_date)');
// Estados de cuenta generados (cortes de facturación): cada pedido se factura una sola vez
db.exec(`
CREATE TABLE IF NOT EXISTS account_invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id INTEGER NOT NULL REFERENCES accounts(id),
  folio TEXT NOT NULL,
  period_from TEXT, period_to TEXT,
  delivered INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0,
  subtotal REAL NOT NULL DEFAULT 0, iva REAL NOT NULL DEFAULT 0, total REAL NOT NULL DEFAULT 0,
  rate_delivery REAL, rate_failed REAL,
  invoice_ref TEXT, notes TEXT, paid_at TEXT,
  status TEXT NOT NULL DEFAULT 'generado',
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS account_invoice_items (
  invoice_id INTEGER NOT NULL REFERENCES account_invoices(id) ON DELETE CASCADE,
  order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id),
  result TEXT NOT NULL,
  done_at TEXT,
  amount REAL NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_inv_items ON account_invoice_items(invoice_id);
`);
// Si solo hay un mayorista activo (Telnor), todo pedido nuevo queda ligado a él para cobrarlo
db.exec(`CREATE TRIGGER IF NOT EXISTS trg_orders_default_account AFTER INSERT ON orders
  WHEN NEW.account_id IS NULL AND (SELECT COUNT(*) FROM accounts WHERE active = 1) = 1
  BEGIN UPDATE orders SET account_id = (SELECT id FROM accounts WHERE active = 1) WHERE id = NEW.id; END`);

// ---- Expediente del personal (interno o externo): datos personales, fiscales, bancarios y pago ----
db.exec(`
CREATE TABLE IF NOT EXISTS staff_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  hire_type TEXT NOT NULL DEFAULT 'externo' CHECK (hire_type IN ('interno','externo')),
  hire_date TEXT, end_date TEXT, birth_date TEXT,
  address TEXT, emergency_name TEXT, emergency_phone TEXT,
  rfc TEXT, curp TEXT, nss TEXT,
  bank_name TEXT, clabe TEXT, account_number TEXT, account_holder TEXT,
  pay_per_delivery REAL NOT NULL DEFAULT 0, pay_per_failed REAL NOT NULL DEFAULT 0, pay_period TEXT DEFAULT 'semanal',
  photo_path TEXT, docs_json TEXT, notes TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);
// ---- Varios almacenes: los equipos con S/N saben en qué almacén están ----
db.exec(`
CREATE TABLE IF NOT EXISTS warehouses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  address TEXT, lat REAL, lng REAL, phone TEXT, manager TEXT,
  is_default INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);
addCols('serials', [['warehouse_id', 'INTEGER REFERENCES warehouses(id)']]);
addCols('routes', [['warehouse_id', 'INTEGER']]);
if (!db.prepare('SELECT 1 FROM warehouses LIMIT 1').get()) {
  const g = (k) => db.prepare('SELECT value FROM settings WHERE key=?').get(k)?.value;
  const id = Number(db.prepare('INSERT INTO warehouses (name, lat, lng, is_default) VALUES (?,?,?,1)')
    .run(g('depot_name') || 'Almacén central', Number(g('depot_lat')) || null, Number(g('depot_lng')) || null).lastInsertRowid);
  db.prepare('UPDATE serials SET warehouse_id=? WHERE warehouse_id IS NULL').run(id);
}
// Oficinas foráneas por ciudad: cada almacén es la oficina de una ciudad, con sus clientes finales y su personal
addCols('warehouses', [['city', 'TEXT']]);
addCols('customers', [['office_id', 'INTEGER REFERENCES warehouses(id)']]);
addCols('users', [['office_id', 'INTEGER REFERENCES warehouses(id)']]);
addCols('warehouses', [['supervisor_id', 'INTEGER REFERENCES users(id)']]);
// Supervisor / despachador que también reparte: aparece como repartidor y puede usar la app en modo repartidor
addCols('users', [['can_deliver', 'INTEGER NOT NULL DEFAULT 0']]);
// Supervisor por ciudad: despachador limitado a una o varias ciudades (lista separada por comas)
addCols('users', [['cities', 'TEXT']]);
// Personal a cargo: a qué supervisor reporta cada repartidor o despachador (varios supervisores por ciudad)
addCols('users', [['reports_to', 'INTEGER REFERENCES users(id)']]);
// última vez que se intentó mejorar la ubicación del cliente (para no repetir la búsqueda cada pocos minutos)
addCols('customers', [['geo_tried', 'TEXT']]);
// Expediente: datos para el contrato y pago del supervisor por lo que hace su equipo
addCols('staff_profiles', [['persona_tipo', 'TEXT'], ['regimen_fiscal', 'TEXT'], ['id_tipo', 'TEXT'], ['id_numero', 'TEXT'], ['rep_legal_nombre', 'TEXT'], ['escritura_dato', 'TEXT'],
  ['vehiculo_tipo', 'TEXT'], ['vehiculo_marca_modelo', 'TEXT'], ['vehiculo_placas', 'TEXT'], ['licencia_numero', 'TEXT'], ['licencia_vigencia', 'TEXT'],
  ['seguro_aseguradora', 'TEXT'], ['seguro_poliza', 'TEXT'], ['team_pay_per_delivery', 'REAL NOT NULL DEFAULT 0'], ['team_pay_pct', 'REAL NOT NULL DEFAULT 0']]);
// Contratos con firma electrónica: OTP, prueba de vida y documentos, metadatos y constancia NOM-151
db.exec(`CREATE TABLE IF NOT EXISTS contracts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  folio TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'enviado' CHECK (status IN ('enviado','firmado','sellado','anulado')),
  token TEXT NOT NULL UNIQUE,
  vars_json TEXT, html TEXT, text_sha256 TEXT,
  issued_by INTEGER REFERENCES users(id), issued_at TEXT NOT NULL DEFAULT (datetime('now')), company_sha256 TEXT,
  otp_hash TEXT, otp_channel TEXT, otp_sent_at TEXT, otp_tries INTEGER NOT NULL DEFAULT 0, otp_sends INTEGER NOT NULL DEFAULT 0, otp_verified_at TEXT,
  kyc_json TEXT, meta_json TEXT, signed_at TEXT,
  pdf_file TEXT, pdf_sha256 TEXT,
  nom151_status TEXT, nom151_folio TEXT, nom151_file TEXT, nom151_at TEXT, nom151_error TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_contracts_user ON contracts(user_id, id);`);
addCols('contracts', [['is_test', 'INTEGER NOT NULL DEFAULT 0'], ['identity_ok_by', 'INTEGER REFERENCES users(id)'], ['identity_ok_at', 'TEXT']]);
// prestador con empleados propios (pide REPSE) y suspensión por documentos vencidos
addCols('staff_profiles', [['tiene_empleados', 'TEXT']]);
addCols('users', [['suspended_reason', 'TEXT']]);
// nombre de la célula que coordina este usuario (opcional)
addCols('users', [['cell_name', 'TEXT']]);
// 1 = los integrantes de la célula que coordina comparten el inventario que traen
addCols('users', [['cell_stock', 'INTEGER NOT NULL DEFAULT 0']]);
// Liquidación semanal (lunes a domingo) del prestador con su CFDI
db.exec(`CREATE TABLE IF NOT EXISTS settlements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  week_from TEXT NOT NULL, week_to TEXT NOT NULL,
  delivered INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0,
  services REAL NOT NULL DEFAULT 0, team REAL NOT NULL DEFAULT 0, bonos REAL NOT NULL DEFAULT 0, incidencias REAL NOT NULL DEFAULT 0, anticipos REAL NOT NULL DEFAULT 0,
  amount REAL NOT NULL DEFAULT 0, to_pay REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'cerrada' CHECK (status IN ('cerrada','facturada','validada','rechazada','pagada')),
  closed_at TEXT NOT NULL DEFAULT (datetime('now')),
  cfdi_xml TEXT, cfdi_pdf TEXT, cfdi_uuid TEXT, cfdi_subtotal REAL, cfdi_total REAL, cfdi_json TEXT, cfdi_issues TEXT, sat_estado TEXT, sat_at TEXT, uploaded_at TEXT,
  paid_at TEXT, pay_ref TEXT,
  UNIQUE (user_id, week_from)
);
CREATE INDEX IF NOT EXISTS idx_settle_week ON settlements(week_from, status);`);
// Documentos legales del prestador (Anexo A, Aviso de privacidad, Términos) con versiones y aceptaciones
db.exec(`CREATE TABLE IF NOT EXISTS legal_docs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, version INTEGER NOT NULL, title TEXT NOT NULL, html TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'borrador' CHECK (status IN ('borrador','vigente','reemplazado')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')), published_at TEXT, published_by INTEGER REFERENCES users(id), UNIQUE (kind, version)
);
CREATE TABLE IF NOT EXISTS legal_acceptances (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id), doc_id INTEGER NOT NULL REFERENCES legal_docs(id),
  accepted_at TEXT NOT NULL DEFAULT (datetime('now')), sha256 TEXT, ip TEXT, ua TEXT, gps TEXT, device TEXT, via TEXT, contract_id INTEGER, UNIQUE (user_id, doc_id)
);`);
if (!db.prepare('SELECT COUNT(*) n FROM legal_docs').get().n) for (const [k, t, h] of require('./legal').DEFAULTS) db.prepare('INSERT INTO legal_docs (kind, version, title, html) VALUES (?, 1, ?, ?)').run(k, t, h);
ins.run('privacy_email', '');
ins.run('cfdi_receptor_rfc', 'ASI050304FIA');
ins.run('psc_name', ''); ins.run('psc_url', ''); ins.run('psc_api_key', ''); ins.run('contract_company_signer', 'C. César Andrés Miranda Valadez');
// Capital Humano: pagos, anticipos, bonos y descuentos de cada colaborador
// comisión del coordinador por cada persona a su cargo (de cualquier ciudad u oficina): $ por entrega y/o $ fijo por periodo
db.exec('CREATE TABLE IF NOT EXISTS team_commissions (leader_id INTEGER NOT NULL, member_id INTEGER NOT NULL, per_delivery REAL, per_period REAL, PRIMARY KEY (leader_id, member_id))');
db.exec(`CREATE TABLE IF NOT EXISTS staff_payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  kind TEXT NOT NULL CHECK (kind IN ('pago','anticipo','bono','descuento')),
  amount REAL NOT NULL,
  date TEXT NOT NULL,
  period_from TEXT, period_to TEXT,
  method TEXT, reference TEXT, notes TEXT,
  by_user INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_staff_pay_user ON staff_payments(user_id, date);`);
// Índices para 1,000 entregas diarias: evidencias por repartidor y fecha (pagos, análisis), entregas por fecha, rutas por estado
db.exec(`CREATE INDEX IF NOT EXISTS idx_evid_driver_time ON evidences(driver_id, created_at);
CREATE INDEX IF NOT EXISTS idx_evid_time ON evidences(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_delivered ON orders(delivered_at);
CREATE INDEX IF NOT EXISTS idx_orders_st_deliv ON orders(status, delivered_at);
CREATE INDEX IF NOT EXISTS idx_orders_sched ON orders(scheduled_date, status);
CREATE INDEX IF NOT EXISTS idx_items_product ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_routes_status ON routes(status, date);
CREATE INDEX IF NOT EXISTS idx_customers_geo ON customers(geo_quality);
CREATE INDEX IF NOT EXISTS idx_sheet_order ON sheet_sync(order_id);
CREATE INDEX IF NOT EXISTS idx_custody_product ON custody_log(product_id, driver_id);`);
// estadísticas para que SQLite elija bien los índices (con miles de pedidos al día): la primera vez completas, luego las ajusta sola
try { if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='sqlite_stat1'").get()) db.exec('ANALYZE'); else db.exec('PRAGMA optimize'); } catch {}
// Pedidos por surtir: piezas de cada artículo ya descontadas del inventario (lo demás espera existencia)
if (!db.prepare('PRAGMA table_info(order_items)').all().some((c) => c.name === 'filled')) {
  db.exec('ALTER TABLE order_items ADD COLUMN filled INTEGER NOT NULL DEFAULT 0');
  // los pedidos que ya tuvieron su salida de inventario cuentan como surtidos
  db.exec(`UPDATE order_items SET filled = qty WHERE order_id IN (SELECT o.id FROM orders o WHERE EXISTS (SELECT 1 FROM inventory_movements m WHERE m.type = 'salida' AND m.reference LIKE 'Pedido ' || o.tracking_code || '%'))`);
}
ins.run('auto_fill', '1');
// Índices para bases grandes (miles de clientes y pedidos)
db.exec(`CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id, status);
CREATE INDEX IF NOT EXISTS idx_customers_office ON customers(office_id);
CREATE INDEX IF NOT EXISTS idx_customers_city ON customers(city);
CREATE INDEX IF NOT EXISTS idx_customers_external ON customers(external_id);`);
if (!db.prepare("SELECT 1 FROM settings WHERE key='offices_migrated'").get()) {
  // el principal toma la ciudad más común de los clientes; los demás, su propio nombre
  const top = db.prepare("SELECT city FROM customers WHERE TRIM(COALESCE(city,'')) <> '' GROUP BY lower(TRIM(city)) ORDER BY COUNT(*) DESC LIMIT 1").get();
  db.prepare("UPDATE warehouses SET city = ? WHERE is_default = 1 AND (city IS NULL OR city = '')").run(top ? top.city.trim() : null);
  db.prepare("UPDATE warehouses SET city = name WHERE is_default = 0 AND (city IS NULL OR city = '')").run();
  db.prepare(`UPDATE customers SET office_id = (SELECT w.id FROM warehouses w WHERE w.active = 1 AND lower(TRIM(w.city)) = lower(TRIM(customers.city)) ORDER BY w.is_default DESC LIMIT 1)
    WHERE office_id IS NULL`).run();
  db.prepare("INSERT INTO settings (key, value) VALUES ('offices_migrated', '1')").run();
}

module.exports = { db, tx, getSettings, DATA_DIR, UPLOAD_DIR };
