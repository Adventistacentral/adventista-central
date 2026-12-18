// Servidor: sesión por contraseña (variables de Render), datos en MongoDB Atlas y notificaciones push.
const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const webpush = require('web-push');
const { MongoClient, ObjectId, GridFSBucket } = require('mongodb');

const { PORT = 3000, SESSION_SECRET, MONGODB_URI, MONGODB_DB, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT = 'mailto:admin@example.com', CRON_SECRET } = process.env;
const pushOn = !!(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
if (pushOn) webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

// --- MongoDB Atlas (los PDF y Word de las rutas se guardan en GridFS) ---
let dbx = null, bucket = null, dbError = null;
const dbHint = (m) => (/auth/i.test(m) ? 'Usuario o contraseña de MongoDB incorrectos'
  : /timed out|ReplicaSetNoPrimary|ETIMEOUT|ENOTFOUND|ECONNREFUSED|querySrv/i.test(m) ? 'No alcanza el cluster: revisa Network Access (0.0.0.0/0) y el nombre del cluster en MONGODB_URI'
  : 'Revisa los Logs en Render');
// Conecta a Atlas y, si falla, reintenta cada 15 segundos hasta lograrlo.
async function connectMongo() {
  let client;
  try {
    client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 }); // puede fallar si la cadena está mal escrita
    await client.connect();
    dbx = client.db(MONGODB_DB || undefined);
    bucket = new GridFSBucket(dbx, { bucketName: 'rutas' });
    await dbx.collection('push_subs').createIndex({ endpoint: 1 }, { unique: true });
    dbError = null;
    console.log('MongoDB Atlas conectado');
  } catch (e) {
    dbError = dbHint(e.message);
    console.error('MongoDB no pudo conectar:', e.message);
    if (client) client.close().catch(() => {});
    setTimeout(connectMongo, 15000);
  }
}
// Un error de base de datos nunca debe tumbar el servidor (si se cae, el login se queda cargando).
process.on('unhandledRejection', (e) => console.error('Error no controlado:', e && e.message ? e.message : e));
process.on('uncaughtException', (e) => console.error('Excepción no controlada:', e && e.message ? e.message : e));
if (MONGODB_URI) connectMongo();
const col = (n) => dbx.collection(n);
const oid = (s) => (ObjectId.isValid(s) ? new ObjectId(s) : null);
const out = (d) => { if (!d) return d; const { _id, ...r } = d; return { ...r, id: String(_id) }; };
const iso = () => new Date().toISOString();

// Contraseñas en variables de entorno de Render (distinguen mayúsculas).
const PROFILES = [
  { env: 'Password_admin', role: 'admin' },
  { env: 'Password_iglesia', role: 'iglesia' },
  { env: 'Password_admin_Clubes', role: 'admin_clubes' },
  { env: 'Password_aventurero', role: 'miembro', club: 'aventureros' },
  { env: 'Password_conquistador', role: 'miembro', club: 'conquistadores' },
  { env: 'Password_guia', role: 'miembro', club: 'guias' },
  { env: 'Password_director_aventurero', role: 'director', club: 'aventureros' },
  { env: 'Password_director_conquistador', role: 'director', club: 'conquistadores' },
  { env: 'Password_director_guia', role: 'director', club: 'guias' },
];
const CLUBS = ['aventureros', 'conquistadores', 'guias'];
const DESTINOS = ['aventureros', 'conquistadores', 'guias', 'iglesia'];
const TZ = 'America/Mexico_City';

// Cambia solo si cambias SESSION_SECRET: así se invalidan de golpe todas las sesiones y suscripciones.
const SV = crypto.createHash('sha256').update(String(SESSION_SECRET || '')).digest('hex').slice(0, 10);
const same = (a, b) => { const h = (s) => crypto.createHash('sha256').update(String(s)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const clean = (s, n = 4000) => String(s == null ? '' : s).trim().slice(0, n);
const isClubUser = (u) => u.role === 'miembro' || u.role === 'director';

// --- Permisos ---
const canViewRuta = (u, d) => u.role === 'admin' || (u.role === 'iglesia' && d === 'iglesia') || (u.role === 'admin_clubes' && d !== 'iglesia') || (isClubUser(u) && u.club === d);
const canEditRuta = (u, d) => u.role === 'admin' || (u.role === 'admin_clubes' && d === 'guias');
const canViewClub = (u, c) => u.role === 'admin' || u.role === 'admin_clubes' || (isClubUser(u) && u.club === c);
const canAddClub = (u, c) => u.role === 'admin' || u.role === 'admin_clubes' || (u.role === 'director' && u.club === c);
// ¿Esta persona debe ver un aviso o junta?
const sees = (rol, club, it) => {
  if (rol === 'admin' || it.destino === 'todos') return true;
  if (it.destino === 'iglesia') return rol === 'iglesia';
  if (rol === 'admin_clubes') return true;
  return (rol === 'miembro' || rol === 'director') && (!it.club || it.club === club);
};
// ¿Debe recibir el recordatorio de una actividad de la ruta?
const seesRuta = (rol, club, d) => rol === 'admin' || (d === 'iglesia' ? rol === 'iglesia' : rol === 'admin_clubes' || ((rol === 'miembro' || rol === 'director') && club === d));

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const h = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: e.message || 'Error del servidor' }); });
const db = (_req, res, next) => (dbx ? next() : res.status(503).json({ error: MONGODB_URI ? 'La base de datos todavía no conecta' : 'Falta configurar MONGODB_URI en Render' }));
const auth = (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SESSION_SECRET); next(); }
  catch { res.status(401).json({ error: 'Sesión inválida' }); }
};

// --- Sesión ---
const fails = new Map();
const blocked = (ip) => { const f = fails.get(ip); return f && Date.now() - f.t < 600000 && f.n >= 8; };
const fail = (ip) => { const f = fails.get(ip); fails.set(ip, f && Date.now() - f.t < 600000 ? { n: f.n + 1, t: f.t } : { n: 1, t: Date.now() }); };

app.get('/api/health', (_req, res) => res.json({ ok: true, db: !!dbx, push: pushOn, dbHint: dbx ? null : (MONGODB_URI ? dbError : 'Falta MONGODB_URI en Render') }));
app.post('/api/login', (req, res) => {
  if (!SESSION_SECRET) return res.status(500).json({ error: 'Falta SESSION_SECRET en Render' });
  if (blocked(req.ip)) return res.status(429).json({ error: 'Demasiados intentos' });
  const password = String((req.body && req.body.password) || '');
  const hit = password && PROFILES.find((p) => process.env[p.env] && same(password, process.env[p.env]));
  if (!hit) { fail(req.ip); return res.status(401).json({ error: 'Contraseña incorrecta' }); }
  const data = { role: hit.role, club: hit.club || null };
  // Cada inicio de sesión (cada dispositivo) tiene su propio identificador `sid`.
  res.json({ ...data, token: jwt.sign({ ...data, sid: crypto.randomUUID() }, SESSION_SECRET, { expiresIn: '30d' }) });
});
app.get('/api/me', auth, (req, res) => res.json({ role: req.user.role, club: req.user.club }));

// --- Notificaciones push ---
async function notify(pred, payload) {
  if (!pushOn || !dbx) return;
  const subs = await col('push_subs').find().toArray();
  const now = iso();
  await Promise.all(subs.map(async (s) => {
    // Sin sesión vigente no hay notificaciones: se borran las suscripciones vencidas o de sesiones invalidadas.
    if (s.v !== SV || (s.expira_en && s.expira_en < now)) { await col('push_subs').deleteOne({ _id: s._id }); return; }
    const [rol, club] = s.audiencia.split(':');
    if (!pred(rol, club || null)) return;
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: s.claves }, JSON.stringify(payload)); }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await col('push_subs').deleteOne({ endpoint: s.endpoint }); }
  }));
}
app.get('/api/push/key', (_req, res) => res.json({ key: VAPID_PUBLIC_KEY || null }));
app.post('/api/push/subscribe', auth, db, h(async (req, res) => {
  const s = req.body && req.body.subscription;
  if (!s || !s.endpoint || !s.keys) return res.status(400).json({ error: 'Suscripción inválida' });
  await col('push_subs').updateOne({ endpoint: s.endpoint }, { $set: { claves: s.keys, audiencia: req.user.role + ':' + (req.user.club || ''), sid: req.user.sid || null, v: SV, expira_en: new Date((req.user.exp || 0) * 1000).toISOString(), creado_en: iso() } }, { upsert: true });
  res.json({ ok: true });
}));
// Al cerrar sesión, este dispositivo deja de recibir notificaciones.
app.post('/api/push/unsubscribe', auth, db, h(async (req, res) => {
  const q = [{ sid: req.user.sid || '__ninguno__' }];
  if (req.body && req.body.endpoint) q.push({ endpoint: String(req.body.endpoint) });
  await col('push_subs').deleteMany({ $or: q });
  res.json({ ok: true });
}));

// --- Rutas (archivo + lista de actividades) ---
const byFecha = (a, b) => ((a.fecha || '9999') + String(a.numero || 0).padStart(3, '0')).localeCompare((b.fecha || '9999') + String(b.numero || 0).padStart(3, '0'));
app.get('/api/rutas', auth, db, h(async (req, res) => {
  const u = req.user, ds = DESTINOS.filter((d) => canViewRuta(u, d));
  const [rs, as] = await Promise.all([col('rutas').find({ destino: { $in: ds } }).toArray(), col('actividades').find({ destino: { $in: ds } }).toArray()]);
  res.json(ds.map((d) => {
    const r = rs.find((x) => x.destino === d);
    const id = r && r.archivo_id ? String(r.archivo_id) : null;
    return {
      destino: d, canEdit: canEditRuta(u, d),
      archivo: id ? { nombre: r.archivo_nombre, url: `/api/archivo/${id}?t=` + jwt.sign({ a: id }, SESSION_SECRET, { expiresIn: '1h' }) } : null,
      actividades: as.filter((a) => a.destino === d).sort(byFecha).map(out),
    };
  }));
}));
// Descarga del archivo con enlace temporal (1 hora) firmado por el servidor.
app.get('/api/archivo/:id', db, h(async (req, res) => {
  let t; try { t = jwt.verify(req.query.t || '', SESSION_SECRET); } catch { return res.status(401).send('El enlace venció. Vuelve a abrir la ruta.'); }
  const id = oid(req.params.id);
  if (!id || t.a !== req.params.id) return res.status(403).send('No permitido');
  const f = await col('rutas.files').findOne({ _id: id });
  if (!f) return res.status(404).send('No existe');
  res.setHeader('Content-Type', (f.metadata && f.metadata.contentType) || 'application/octet-stream');
  res.setHeader('Content-Disposition', "inline; filename*=UTF-8''" + encodeURIComponent(f.filename));
  bucket.openDownloadStream(id).on('error', () => res.end()).pipe(res);
}));
app.put('/api/rutas/:destino/archivo', auth, db, express.raw({ type: () => true, limit: '25mb' }), h(async (req, res) => {
  const d = req.params.destino;
  if (!DESTINOS.includes(d) || !canEditRuta(req.user, d)) return res.status(403).json({ error: 'No tienes permiso' });
  const nombre = clean(decodeURIComponent(req.headers['x-filename'] || 'ruta'), 120);
  if (!/\.(pdf|docx?)$/i.test(nombre) || !Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Sube un archivo PDF o Word' });
  const up = bucket.openUploadStream(nombre, { metadata: { contentType: req.headers['content-type'] || 'application/octet-stream', destino: d } });
  await new Promise((ok, ko) => { up.on('finish', ok); up.on('error', ko); up.end(req.body); });
  const old = await col('rutas').find({ destino: d }).toArray();
  for (const o of old) { try { await bucket.delete(o.archivo_id); } catch (_) {} }
  await col('rutas').deleteMany({ destino: d });
  await col('rutas').insertOne({ destino: d, archivo_id: up.id, archivo_nombre: nombre, creado_en: iso() });
  res.json({ ok: true });
}));
app.post('/api/rutas/:destino/actividades', auth, db, h(async (req, res) => {
  const d = req.params.destino, b = req.body || {};
  if (!DESTINOS.includes(d) || !canEditRuta(req.user, d)) return res.status(403).json({ error: 'No tienes permiso' });
  if (!clean(b.actividad)) return res.status(400).json({ error: 'Escribe la actividad' });
  await col('actividades').insertOne({ destino: d, numero: null, fecha: /^\d{4}-\d{2}-\d{2}$/.test(b.fecha) ? b.fecha : null, actividad: clean(b.actividad, 200), descripcion: clean(b.descripcion, 200) || null, puntos: parseInt(b.puntos, 10) || null, recordado: false });
  res.json({ ok: true });
}));
app.post('/api/rutas/:destino/importar', auth, db, h(async (req, res) => {
  const d = req.params.destino;
  if (d !== 'conquistadores' || !canEditRuta(req.user, d)) return res.status(403).json({ error: 'No tienes permiso' });
  if (await col('actividades').findOne({ destino: d })) return res.status(409).json({ error: 'Esta ruta ya tiene actividades' });
  await col('actividades').insertMany(require('./conquistadores-2026.json').map((a) => ({ ...a, destino: d, recordado: false })));
  res.json({ ok: true });
}));
app.delete('/api/actividades/:id', auth, db, h(async (req, res) => {
  const id = oid(req.params.id), a = id && (await col('actividades').findOne({ _id: id }));
  if (!a || !canEditRuta(req.user, a.destino)) return res.status(403).json({ error: 'No tienes permiso' });
  await col('actividades').deleteOne({ _id: id });
  res.json({ ok: true });
}));

// --- Avisos y juntas ---
const when = (f) => new Date(f).toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short', timeZone: TZ });
app.get('/api/avisos', auth, db, h(async (req, res) => {
  const rows = await col('avisos').find().sort({ creado_en: -1 }).limit(150).toArray();
  res.json(rows.map(out).filter((a) => sees(req.user.role, req.user.club, a)));
}));
app.post('/api/avisos', auth, db, h(async (req, res) => {
  const u = req.user, b = req.body || {};
  let destino = b.destino, club = CLUBS.includes(b.club) ? b.club : null;
  if (u.role === 'director') { destino = 'clubes'; club = u.club; }
  else if (u.role === 'admin_clubes') destino = 'clubes';
  else if (u.role === 'admin') { if (!['iglesia', 'clubes', 'todos'].includes(destino)) return res.status(400).json({ error: 'Elige a quién va' }); if (destino !== 'clubes') club = null; }
  else return res.status(403).json({ error: 'No tienes permiso' });
  const titulo = clean(b.titulo, 120);
  if (!titulo) return res.status(400).json({ error: 'Escribe el tema del aviso' });
  const doc = { titulo, descripcion: clean(b.descripcion), destino, club, autor: u.role, creado_en: iso() };
  const r = await col('avisos').insertOne(doc);
  notify((rol, c) => sees(rol, c, doc), { title: titulo, body: clean(b.descripcion, 140) }).catch(console.error);
  res.json(out({ ...doc, _id: r.insertedId }));
}));
app.delete('/api/avisos/:id', auth, db, h(async (req, res) => {
  const id = oid(req.params.id), a = id && (await col('avisos').findOne({ _id: id }));
  if (!a || !(req.user.role === 'admin' || req.user.role === 'admin_clubes' || (req.user.role === 'director' && a.club === req.user.club && a.autor === 'director'))) return res.status(403).json({ error: 'No tienes permiso' });
  await col('avisos').deleteOne({ _id: id });
  res.json({ ok: true });
}));
app.get('/api/juntas', auth, db, h(async (req, res) => {
  const rows = await col('juntas').find().sort({ fecha: 1 }).toArray();
  res.json(rows.map(out).filter((j) => sees(req.user.role, req.user.club, j)));
}));
app.post('/api/juntas', auth, db, h(async (req, res) => {
  const b = req.body || {};
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'No tienes permiso' });
  if (!clean(b.titulo) || isNaN(new Date(b.fecha)) || !['iglesia', 'clubes', 'todos'].includes(b.destino)) return res.status(400).json({ error: 'Completa título, fecha y a quién va' });
  const j = { titulo: clean(b.titulo, 120), tema: clean(b.tema), fecha: new Date(b.fecha).toISOString(), destino: b.destino, creado_en: iso() };
  const r = await col('juntas').insertOne(j);
  // Cada junta genera un aviso automático con notificación.
  const aviso = { titulo: 'Junta: ' + j.titulo, descripcion: when(j.fecha) + (j.tema ? ' · ' + j.tema : ''), destino: j.destino, club: null, autor: 'admin', creado_en: iso() };
  await col('avisos').insertOne(aviso);
  notify((rol, c) => sees(rol, c, aviso), { title: aviso.titulo, body: aviso.descripcion }).catch(console.error);
  res.json(out({ ...j, _id: r.insertedId }));
}));
app.delete('/api/juntas/:id', auth, db, h(async (req, res) => {
  const id = oid(req.params.id);
  if (req.user.role !== 'admin' || !id) return res.status(403).json({ error: 'No tienes permiso' });
  await col('juntas').deleteOne({ _id: id });
  res.json({ ok: true });
}));

// --- Especialidades de los clubes ---
app.get('/api/especialidades', auth, db, h(async (req, res) => {
  const c = req.query.club;
  if (!['aventureros', 'conquistadores'].includes(c) || !canViewClub(req.user, c)) return res.status(403).json({ error: 'No tienes permiso' });
  res.json((await col('especialidades').find({ club: c }).sort({ fecha: 1 }).toArray()).map(out));
}));
app.post('/api/especialidades', auth, db, h(async (req, res) => {
  const b = req.body || {};
  if (!['aventureros', 'conquistadores'].includes(b.club) || !canAddClub(req.user, b.club)) return res.status(403).json({ error: 'No tienes permiso' });
  if (!clean(b.nombre)) return res.status(400).json({ error: 'Completa los datos' });
  await col('especialidades').insertOne({ club: b.club, nombre: clean(b.nombre, 120), fecha: isNaN(new Date(b.fecha)) ? null : new Date(b.fecha).toISOString(), lugar: clean(b.lugar, 160) });
  res.json({ ok: true });
}));
app.delete('/api/especialidades/:id', auth, db, h(async (req, res) => {
  const id = oid(req.params.id), r = id && (await col('especialidades').findOne({ _id: id }));
  if (!r || !canAddClub(req.user, r.club)) return res.status(403).json({ error: 'No tienes permiso' });
  await col('especialidades').deleteOne({ _id: id });
  res.json({ ok: true });
}));

// --- Conexión Bíblica: la película la agrega el Administrador de clubes desde la app (enlace de YouTube) ---
const VIDEO_KEY = 'video_apocalipsis';
const canEditVideo = (u) => u.role === 'admin_clubes' || u.role === 'admin';
app.get('/api/conexion/video', auth, h(async (req, res) => {
  const u = req.user;
  if (!(u.role === 'admin' || u.role === 'admin_clubes' || isClubUser(u))) return res.status(403).json({ error: 'No tienes permiso' });
  const d = dbx ? await col('ajustes').findOne({ _id: VIDEO_KEY }) : null;
  res.json({ url: (d && d.url) || process.env.VIDEO_APOCALIPSIS_URL || null, canEdit: canEditVideo(u) });
}));
app.put('/api/conexion/video', auth, db, h(async (req, res) => {
  if (!canEditVideo(req.user)) return res.status(403).json({ error: 'No tienes permiso' });
  const url = clean(req.body && req.body.url, 500);
  if (!/^https?:\/\/\S+$/i.test(url)) return res.status(400).json({ error: 'Pega un enlace válido (empieza con https://)' });
  await col('ajustes').updateOne({ _id: VIDEO_KEY }, { $set: { url, actualizado: iso() } }, { upsert: true });
  res.json({ ok: true });
}));
app.delete('/api/conexion/video', auth, db, h(async (req, res) => {
  if (!canEditVideo(req.user)) return res.status(403).json({ error: 'No tienes permiso' });
  await col('ajustes').deleteOne({ _id: VIDEO_KEY });
  res.json({ ok: true });
}));

// --- Recordatorio 7 días antes de cada actividad de la ruta ---
async function runReminders() {
  if (!dbx) return 0;
  const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
  const hoy = day(new Date()), lim = day(new Date(Date.now() + 7 * 864e5));
  const list = await col('actividades').find({ recordado: { $ne: true }, fecha: { $gte: hoy, $lte: lim } }).toArray();
  for (const a of list) {
    const dias = Math.round((Date.parse(a.fecha) - Date.parse(hoy)) / 864e5);
    await notify((r, c) => seesRuta(r, c, a.destino), { title: 'Próxima actividad: ' + a.actividad, body: (a.descripcion || a.fecha) + ' · ' + (dias <= 0 ? 'hoy' : dias === 1 ? 'mañana' : 'en ' + dias + ' días') });
    await col('actividades').updateOne({ _id: a._id }, { $set: { recordado: true } });
  }
  return list.length;
}
// Render gratis se duerme: llama a esta dirección una vez al día con un cron externo.
app.get('/api/cron/recordatorios', h(async (req, res) => {
  if (!CRON_SECRET || req.query.key !== CRON_SECRET) return res.status(401).json({ error: 'Clave inválida' });
  res.json({ enviados: await runReminders() });
}));
setInterval(() => runReminders().catch(console.error), 6 * 3600e3);
setTimeout(() => runReminders().catch(console.error), 30000);

const dist = path.join(__dirname, '..', 'dist');
app.use(express.static(dist));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html'), (err) => {
  if (err) res.status(503).send('La app todavía no está compilada. Revisa el Build en Render.');
}));
app.listen(PORT, '0.0.0.0', () => console.log('Adventista Central en el puerto ' + PORT));
