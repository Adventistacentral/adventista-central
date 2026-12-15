// Servidor: sesión por contraseña (variables de Render), datos en Supabase y notificaciones push.
const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const webpush = require('web-push');
const { createClient } = require('@supabase/supabase-js');

const { PORT = 3000, SESSION_SECRET, SUPABASE_URL, SUPABASE_SERVICE_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT = 'mailto:admin@example.com', CRON_SECRET } = process.env;
const sb = SUPABASE_URL && SUPABASE_SERVICE_KEY ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } }) : null;
const pushOn = !!(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
if (pushOn) webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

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

const same = (a, b) => { const h = (s) => crypto.createHash('sha256').update(String(s)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const clean = (s, n = 4000) => String(s == null ? '' : s).trim().slice(0, n);
const isClubUser = (u) => u.role === 'miembro' || u.role === 'director';

// --- Permisos ---
const canViewRuta = (u, d) => u.role === 'admin' || u.role === 'iglesia' || (u.role === 'admin_clubes' && d !== 'iglesia') || (isClubUser(u) && u.club === d);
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
const db = (_req, res, next) => (sb ? next() : res.status(503).json({ error: 'Falta configurar Supabase en Render' }));
const auth = (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SESSION_SECRET); next(); }
  catch { res.status(401).json({ error: 'Sesión inválida' }); }
};
const ok = (r) => { if (r.error) throw new Error(r.error.message); return r.data; };

// --- Sesión ---
const fails = new Map();
const blocked = (ip) => { const f = fails.get(ip); return f && Date.now() - f.t < 600000 && f.n >= 8; };
const fail = (ip) => { const f = fails.get(ip); fails.set(ip, f && Date.now() - f.t < 600000 ? { n: f.n + 1, t: f.t } : { n: 1, t: Date.now() }); };

app.get('/api/health', (_req, res) => res.json({ ok: true, db: !!sb, push: pushOn }));
app.post('/api/login', (req, res) => {
  if (!SESSION_SECRET) return res.status(500).json({ error: 'Falta SESSION_SECRET en Render' });
  if (blocked(req.ip)) return res.status(429).json({ error: 'Demasiados intentos' });
  const password = String((req.body && req.body.password) || '');
  const hit = password && PROFILES.find((p) => process.env[p.env] && same(password, process.env[p.env]));
  if (!hit) { fail(req.ip); return res.status(401).json({ error: 'Contraseña incorrecta' }); }
  const data = { role: hit.role, club: hit.club || null };
  res.json({ ...data, token: jwt.sign(data, SESSION_SECRET, { expiresIn: '30d' }) });
});
app.get('/api/me', auth, (req, res) => res.json({ role: req.user.role, club: req.user.club }));

// --- Notificaciones push ---
async function notify(pred, payload) {
  if (!pushOn || !sb) return;
  const subs = ok(await sb.from('push_subs').select('*'));
  await Promise.all(subs.map(async (s) => {
    const [rol, club] = s.audiencia.split(':');
    if (!pred(rol, club || null)) return;
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: s.claves }, JSON.stringify(payload)); }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await sb.from('push_subs').delete().eq('endpoint', s.endpoint); }
  }));
}
app.get('/api/push/key', (_req, res) => res.json({ key: VAPID_PUBLIC_KEY || null }));
app.post('/api/push/subscribe', auth, db, h(async (req, res) => {
  const s = req.body && req.body.subscription;
  if (!s || !s.endpoint || !s.keys) return res.status(400).json({ error: 'Suscripción inválida' });
  ok(await sb.from('push_subs').upsert({ endpoint: s.endpoint, claves: s.keys, audiencia: req.user.role + ':' + (req.user.club || '') }, { onConflict: 'endpoint' }));
  res.json({ ok: true });
}));

// --- Rutas (archivo + lista de actividades) ---
app.get('/api/rutas', auth, db, h(async (req, res) => {
  const u = req.user, ds = DESTINOS.filter((d) => canViewRuta(u, d));
  const [rs, as] = await Promise.all([
    sb.from('rutas').select('*').in('destino', ds).then(ok),
    sb.from('actividades').select('*').in('destino', ds).order('fecha', { ascending: true, nullsFirst: false }).then(ok)]);
  res.json(await Promise.all(ds.map(async (d) => {
    const r = rs.find((x) => x.destino === d);
    let archivo = null;
    if (r && r.archivo_path) {
      const { data } = await sb.storage.from('rutas').createSignedUrl(r.archivo_path, 3600);
      archivo = { nombre: r.archivo_nombre, url: data && data.signedUrl };
    }
    return { destino: d, canEdit: canEditRuta(u, d), archivo, actividades: as.filter((a) => a.destino === d) };
  })));
}));
app.put('/api/rutas/:destino/archivo', auth, db, express.raw({ type: () => true, limit: '25mb' }), h(async (req, res) => {
  const d = req.params.destino;
  if (!DESTINOS.includes(d) || !canEditRuta(req.user, d)) return res.status(403).json({ error: 'No tienes permiso' });
  const nombre = clean(decodeURIComponent(req.headers['x-filename'] || 'ruta'), 120);
  const ext = (nombre.match(/\.(pdf|docx?)$/i) || [])[1];
  if (!ext || !Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Sube un archivo PDF o Word' });
  const p = `${d}/${Date.now()}.${ext.toLowerCase()}`;
  const up = await sb.storage.from('rutas').upload(p, req.body, { contentType: req.headers['content-type'] || 'application/octet-stream' });
  if (up.error) throw new Error(up.error.message);
  const old = ok(await sb.from('rutas').select('archivo_path').eq('destino', d));
  if (old.length) await sb.storage.from('rutas').remove(old.map((o) => o.archivo_path).filter(Boolean));
  ok(await sb.from('rutas').delete().eq('destino', d));
  ok(await sb.from('rutas').insert({ destino: d, titulo: 'Ruta de ' + d, archivo_path: p, archivo_nombre: nombre }));
  res.json({ ok: true });
}));
app.post('/api/rutas/:destino/actividades', auth, db, h(async (req, res) => {
  const d = req.params.destino, b = req.body || {};
  if (!DESTINOS.includes(d) || !canEditRuta(req.user, d)) return res.status(403).json({ error: 'No tienes permiso' });
  if (!clean(b.actividad)) return res.status(400).json({ error: 'Escribe la actividad' });
  ok(await sb.from('actividades').insert({ destino: d, fecha: /^\d{4}-\d{2}-\d{2}$/.test(b.fecha) ? b.fecha : null, actividad: clean(b.actividad, 200), descripcion: clean(b.descripcion, 200) || null, puntos: parseInt(b.puntos, 10) || null }));
  res.json({ ok: true });
}));
app.post('/api/rutas/:destino/importar', auth, db, h(async (req, res) => {
  const d = req.params.destino;
  if (d !== 'conquistadores' || !canEditRuta(req.user, d)) return res.status(403).json({ error: 'No tienes permiso' });
  const have = ok(await sb.from('actividades').select('id').eq('destino', d).limit(1));
  if (have.length) return res.status(409).json({ error: 'Esta ruta ya tiene actividades' });
  ok(await sb.from('actividades').insert(require('./conquistadores-2026.json').map((a) => ({ ...a, destino: d }))));
  res.json({ ok: true });
}));
app.delete('/api/actividades/:id', auth, db, h(async (req, res) => {
  const [a] = ok(await sb.from('actividades').select('destino').eq('id', req.params.id));
  if (!a || !canEditRuta(req.user, a.destino)) return res.status(403).json({ error: 'No tienes permiso' });
  ok(await sb.from('actividades').delete().eq('id', req.params.id));
  res.json({ ok: true });
}));

// --- Avisos y juntas ---
const when = (f) => new Date(f).toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short', timeZone: TZ });
app.get('/api/avisos', auth, db, h(async (req, res) => {
  const rows = ok(await sb.from('avisos').select('*').order('creado_en', { ascending: false }).limit(150));
  res.json(rows.filter((a) => sees(req.user.role, req.user.club, a)));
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
  const row = ok(await sb.from('avisos').insert({ titulo, descripcion: clean(b.descripcion), destino, club, autor: u.role }).select().single());
  notify((r, c) => sees(r, c, row), { title: titulo, body: clean(b.descripcion, 140) }).catch(console.error);
  res.json(row);
}));
app.delete('/api/avisos/:id', auth, db, h(async (req, res) => {
  const [a] = ok(await sb.from('avisos').select('*').eq('id', req.params.id));
  if (!a || !(req.user.role === 'admin' || req.user.role === 'admin_clubes' || (req.user.role === 'director' && a.club === req.user.club && a.autor === 'director'))) return res.status(403).json({ error: 'No tienes permiso' });
  ok(await sb.from('avisos').delete().eq('id', req.params.id));
  res.json({ ok: true });
}));
app.get('/api/juntas', auth, db, h(async (req, res) => {
  const rows = ok(await sb.from('juntas').select('*').order('fecha', { ascending: true }));
  res.json(rows.filter((j) => sees(req.user.role, req.user.club, j)));
}));
app.post('/api/juntas', auth, db, h(async (req, res) => {
  const b = req.body || {};
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'No tienes permiso' });
  if (!clean(b.titulo) || isNaN(new Date(b.fecha)) || !['iglesia', 'clubes', 'todos'].includes(b.destino)) return res.status(400).json({ error: 'Completa título, fecha y a quién va' });
  const j = ok(await sb.from('juntas').insert({ titulo: clean(b.titulo, 120), tema: clean(b.tema), fecha: new Date(b.fecha).toISOString(), destino: b.destino }).select().single());
  // Cada junta genera un aviso automático con notificación.
  const aviso = ok(await sb.from('avisos').insert({ titulo: 'Junta: ' + j.titulo, descripcion: when(j.fecha) + (j.tema ? ' · ' + j.tema : ''), destino: j.destino, autor: 'admin' }).select().single());
  notify((r, c) => sees(r, c, aviso), { title: aviso.titulo, body: aviso.descripcion }).catch(console.error);
  res.json(j);
}));
app.delete('/api/juntas/:id', auth, db, h(async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'No tienes permiso' });
  ok(await sb.from('juntas').delete().eq('id', req.params.id));
  res.json({ ok: true });
}));

// --- Contenido de clubes: especialidades y conexión bíblica ---
const clubTable = (name, clubs, cols) => {
  app.get('/api/' + name, auth, db, h(async (req, res) => {
    const c = req.query.club;
    if (!clubs.includes(c) || !canViewClub(req.user, c)) return res.status(403).json({ error: 'No tienes permiso' });
    res.json(ok(await sb.from(name === 'conexion' ? 'conexion_biblica' : name).select('*').eq('club', c).order(name === 'conexion' ? 'libro' : 'fecha', { ascending: true })));
  }));
  app.post('/api/' + name, auth, db, h(async (req, res) => {
    const b = req.body || {};
    if (!clubs.includes(b.club) || !canAddClub(req.user, b.club)) return res.status(403).json({ error: 'No tienes permiso' });
    const row = { club: b.club };
    for (const [k, n, req_] of cols) { row[k] = k === 'fecha' ? (isNaN(new Date(b[k])) ? null : new Date(b[k]).toISOString()) : clean(b[k], n); if (req_ && !row[k]) return res.status(400).json({ error: 'Completa los datos' }); }
    ok(await sb.from(name === 'conexion' ? 'conexion_biblica' : name).insert(row));
    res.json({ ok: true });
  }));
  app.delete('/api/' + name + '/:id', auth, db, h(async (req, res) => {
    const t = name === 'conexion' ? 'conexion_biblica' : name;
    const [r] = ok(await sb.from(t).select('club').eq('id', req.params.id));
    if (!r || !canAddClub(req.user, r.club)) return res.status(403).json({ error: 'No tienes permiso' });
    ok(await sb.from(t).delete().eq('id', req.params.id));
    res.json({ ok: true });
  }));
};
clubTable('especialidades', ['aventureros', 'conquistadores'], [['nombre', 120, true], ['fecha', 0, false], ['lugar', 160, false]]);

// Conexión Bíblica: la película se configura con la variable VIDEO_APOCALIPSIS_URL (enlace de YouTube no listado).
app.get('/api/conexion/video', auth, (req, res) => {
  const u = req.user;
  if (!(u.role === 'admin' || u.role === 'admin_clubes' || isClubUser(u))) return res.status(403).json({ error: 'No tienes permiso' });
  res.json({ url: process.env.VIDEO_APOCALIPSIS_URL || null });
});

// --- Recordatorio 7 días antes de cada actividad de la ruta ---
async function runReminders() {
  if (!sb) return 0;
  const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
  const hoy = day(new Date()), lim = day(new Date(Date.now() + 7 * 864e5));
  const list = ok(await sb.from('actividades').select('*').eq('recordado', false).not('fecha', 'is', null).gte('fecha', hoy).lte('fecha', lim));
  for (const a of list) {
    const dias = Math.round((Date.parse(a.fecha) - Date.parse(hoy)) / 864e5);
    await notify((r, c) => seesRuta(r, c, a.destino), { title: 'Próxima actividad: ' + a.actividad, body: (a.descripcion || a.fecha) + ' · ' + (dias <= 0 ? 'hoy' : dias === 1 ? 'mañana' : 'en ' + dias + ' días') });
    ok(await sb.from('actividades').update({ recordado: true }).eq('id', a.id));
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
