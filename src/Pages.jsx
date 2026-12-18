import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';
import { api, useApi } from './api';
import { enablePush, pushSupported } from './push';

const DEST = { iglesia: 'Iglesia', clubes: 'Clubes', todos: 'Todos' };
const CLUBN = { aventureros: 'Aventureros', conquistadores: 'Conquistadores', guias: 'Guías Mayores' };
const RUTAN = { ...CLUBN, iglesia: 'Iglesia' };
const fmt = (d, o) => new Date(d).toLocaleString('es-MX', o);

/* ---------- piezas comunes ---------- */
const Seg = ({ value, onChange, options }) => (
  <div className="seg">{options.map(([k, l]) => <button type="button" key={k} className={k === value ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>
);
// Los formularios y el botón "+" se dibujan sobre toda la pantalla, fuera del contenido que se desplaza.
const root = () => document.querySelector('.app') || document.body;
const Fab = ({ onClick, label }) => createPortal(<button className="fab" onClick={onClick} aria-label={label}>+</button>, root());
const Empty = ({ icon, text }) => <div className="empty"><Icon name={icon} size={26} /><p>{text}</p></div>;
const Err = ({ text }) => <p className="msg bad">{text}</p>;

function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return createPortal(
    <>
      <div className="scrim open sheet-scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="grab" />
        <div className="sheet-head"><h3>{title}</h3><button type="button" className="p-x" onClick={onClose} aria-label="Cerrar">×</button></div>
        {children}
      </div>
    </>, root());
}

// Formulario dentro de una hoja que sube desde abajo.
function Form({ title, onClose, onSave, children, label = 'Guardar' }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await onSave(); onClose(); } catch (x) { setErr(x.message); setBusy(false); }
  };
  return (
    <Sheet title={title} onClose={onClose}>
      <form onSubmit={go} className="form">
        {children}
        <div className="sheet-foot">
          <p className="err">{err}</p>
          <button className="gold-btn" disabled={busy}>{busy ? 'GUARDANDO…' : label.toUpperCase()}</button>
        </div>
      </form>
    </Sheet>
  );
}
const Field = ({ label, children }) => <label className="lbl">{label}{children}</label>;

// Elige el club (solo el administrador de clubes puede cambiar de club).
function useClub(me, clubs) {
  const [club, setClub] = useState(me.club || clubs[0]);
  const picker = me.club ? null : <Seg value={club} onChange={setClub} options={clubs.map((c) => [c, CLUBN[c]])} />;
  return [club, picker];
}

/* ---------- notificaciones ---------- */
export function PushBanner() {
  const [st, setSt] = useState(pushSupported() ? Notification.permission : 'nosupport');
  const [err, setErr] = useState('');
  if (st === 'granted') return null;
  if (st === 'nosupport') return <p className="msg">Para recibir notificaciones en iPhone, instala la app desde Compartir → Agregar a inicio.</p>;
  if (st === 'denied') return <p className="msg">Bloqueaste las notificaciones. Actívalas desde los ajustes del navegador.</p>;
  return (
    <div className="banner">
      <Icon name="bell" size={20} /><span>Recibe los avisos como notificación.</span>
      <button onClick={() => enablePush().then(() => setSt('granted')).catch((e) => { setErr(e.message); setSt(Notification.permission); })}>Activar</button>
      {err && <small>{err}</small>}
    </div>
  );
}

/* ---------- Ruta ---------- */
function Actividad({ a, canEdit, onDel, i }) {
  const dias = a.fecha ? Math.round((Date.parse(a.fecha) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5) : null;
  const past = dias !== null && dias < 0;
  return (
    <li className={'act rise' + (past ? ' past' : '')} style={{ '--i': i }}>
      <div className="date">{a.fecha ? <><b>{new Date(a.fecha + 'T12:00').getDate()}</b><small>{fmt(a.fecha + 'T12:00', { month: 'short' })}</small></> : <Icon name="map" size={18} />}</div>
      <div className="grow">
        <strong>{a.actividad}</strong>
        <small>{[a.descripcion, a.puntos && a.puntos + ' pts'].filter(Boolean).join(' · ')}</small>
        {dias !== null && dias >= 0 && dias <= 7 && <span className="badge hot">{dias === 0 ? 'Hoy' : dias === 1 ? 'Mañana' : 'En ' + dias + ' días'}</span>}
      </div>
      {canEdit && <button className="x" aria-label="Eliminar" onClick={() => window.confirm('¿Eliminar esta actividad?') && onDel(a.id)}>×</button>}
    </li>
  );
}

function RutaCard({ r, reload, solo }) {
  const [open, setOpen] = useState(!!solo);
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ fecha: '', actividad: '', puntos: '', descripcion: '' });
  const [msg, setMsg] = useState('');
  const run = (p) => p.then(reload).catch((e) => setMsg(e.message));
  const upload = (e) => {
    const file = e.target.files[0]; if (!file) return;
    setMsg('Subiendo…');
    run(api(`/rutas/${r.destino}/archivo`, { method: 'PUT', raw: file, headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-filename': encodeURIComponent(file.name) } }).then(() => setMsg('')));
  };
  return (
    <article className="card rise">
      <button className="card-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="chip"><Icon name="map" size={22} /></span>
        <span className="grow"><b>Ruta de {RUTAN[r.destino]}</b><small>{r.archivo ? r.archivo.nombre : 'Sin archivo todavía'} · {r.actividades.length} actividades</small></span>
        <span className={'chev' + (open ? ' up' : '')}>⌄</span>
      </button>
      {open && (
        <div className="card-body rise">
          <div className="row">
            {r.archivo && <a className="outline-btn sm" href={r.archivo.url} target="_blank" rel="noreferrer"><Icon name="download" size={16} /> Abrir archivo</a>}
            {r.canEdit && <label className="outline-btn sm">Subir PDF o Word<input type="file" hidden accept=".pdf,.doc,.docx" onChange={upload} /></label>}
          </div>
          {msg && <p className="msg">{msg}</p>}
          {r.actividades.length ? <ul className="acts">{r.actividades.map((a, i) => <Actividad key={a.id} a={a} i={i} canEdit={r.canEdit} onDel={(id) => run(api('/actividades/' + id, { method: 'DELETE' }))} />)}</ul>
            : <Empty icon="map" text="Aún no hay actividades en esta ruta." />}
          {r.canEdit && (
            <div className="row">
              <button className="outline-btn sm" onClick={() => setAdd(true)}>+ Agregar actividad</button>
              {r.destino === 'conquistadores' && !r.actividades.length && <button className="outline-btn sm" onClick={() => run(api('/rutas/conquistadores/importar', { method: 'POST' }))}>Cargar Conquistadores 2026</button>}
            </div>)}
        </div>)}
      {add && (
        <Form title="Nueva actividad" onClose={() => setAdd(false)} onSave={() => api(`/rutas/${r.destino}/actividades`, { method: 'POST', body: f }).then(() => { setF({ fecha: '', actividad: '', puntos: '', descripcion: '' }); reload(); })}>
          <Field label="Actividad"><input value={f.actividad} onChange={(e) => setF({ ...f, actividad: e.target.value })} /></Field>
          <Field label="Fecha (para avisar 7 días antes)"><input type="date" value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></Field>
          <Field label="Detalle de fechas (opcional)"><input placeholder="Ej. 09-15 nov 2025" value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></Field>
          <Field label="Puntos (opcional)"><input type="number" inputMode="numeric" value={f.puntos} onChange={(e) => setF({ ...f, puntos: e.target.value })} /></Field>
        </Form>)}
    </article>
  );
}

export function RutaPage() {
  const [{ data, err, loading }, reload] = useApi('/rutas');
  if (err) return <Err text={err} />;
  if (loading && !data) return <p className="msg">Cargando…</p>;
  return <div className="stack">{data.map((r) => <RutaCard key={r.destino} r={r} reload={reload} solo={data.length === 1} />)}</div>;
}

/* ---------- Juntas ---------- */
export function JuntasPage({ me }) {
  const [{ data, err, loading }, reload] = useApi('/juntas');
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ titulo: '', fecha: '', tema: '', destino: 'todos' });
  if (err) return <Err text={err} />;
  if (loading && !data) return <p className="msg">Cargando…</p>;
  const now = Date.now() - 864e5;
  const items = [...data.filter((j) => Date.parse(j.fecha) >= now), ...data.filter((j) => Date.parse(j.fecha) < now).reverse()];
  return (
    <>
      {!items.length && <Empty icon="users" text="Aún no hay juntas programadas." />}
      <ul className="list">{items.map((j, i) => (
        <li key={j.id} className={'item rise' + (Date.parse(j.fecha) < now ? ' past' : '')} style={{ '--i': i }}>
          <div className="date"><b>{new Date(j.fecha).getDate()}</b><small>{fmt(j.fecha, { month: 'short' })}</small></div>
          <div className="grow"><strong>{j.titulo}</strong><small>{fmt(j.fecha, { weekday: 'long', hour: 'numeric', minute: '2-digit' })}</small>{j.tema && <p>{j.tema}</p>}<span className="badge">{DEST[j.destino]}</span></div>
          {me.role === 'admin' && <button className="x" aria-label="Eliminar" onClick={() => window.confirm('¿Eliminar la junta?') && api('/juntas/' + j.id, { method: 'DELETE' }).then(reload)}>×</button>}
        </li>))}</ul>
      {me.role === 'admin' && <Fab label="Agregar junta" onClick={() => setAdd(true)} />}
      {add && (
        <Form title="Nueva junta" label="Guardar y avisar" onClose={() => setAdd(false)} onSave={() => api('/juntas', { method: 'POST', body: f }).then(() => { setF({ titulo: '', fecha: '', tema: '', destino: 'todos' }); reload(); })}>
          <Field label="Título"><input value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} /></Field>
          <Field label="Fecha y hora"><input type="datetime-local" value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></Field>
          <Field label="¿De qué va a tratar?"><textarea rows="3" value={f.tema} onChange={(e) => setF({ ...f, tema: e.target.value })} /></Field>
          <Field label="¿A quién va?"><Seg value={f.destino} onChange={(destino) => setF({ ...f, destino })} options={Object.entries(DEST)} /></Field>
        </Form>)}
    </>
  );
}

/* ---------- Avisos ---------- */
export function AvisosPage({ me }) {
  const [{ data, err, loading }, reload] = useApi('/avisos');
  const [filter, setFilter] = useState('todos');
  const [add, setAdd] = useState(false);
  const canAdd = ['admin', 'admin_clubes', 'director'].includes(me.role);
  const blank = { titulo: '', descripcion: '', destino: me.role === 'admin' ? 'todos' : 'clubes', club: '' };
  const [f, setF] = useState(blank);
  const items = (data || []).filter((a) => filter === 'todos' || (filter === 'iglesia' ? a.destino !== 'clubes' : a.destino !== 'iglesia'));
  return (
    <>
      <PushBanner />
      {me.role === 'admin' && <Seg value={filter} onChange={setFilter} options={[['todos', 'Todos'], ['iglesia', 'Iglesia'], ['clubes', 'Clubes']]} />}
      {err && <Err text={err} />}
      {loading && !data && <p className="msg">Cargando…</p>}
      {data && !items.length && <Empty icon="bell" text="Aún no hay avisos." />}
      <ul className="list">{items.map((a, i) => (
        <li key={a.id} className="item rise" style={{ '--i': i }}>
          <span className="chip sm"><Icon name="bell" size={18} /></span>
          <div className="grow"><strong>{a.titulo}</strong>{a.descripcion && <p>{a.descripcion}</p>}
            <small>{fmt(a.creado_en, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small>
            <span className="badge">{a.destino === 'clubes' && a.club ? CLUBN[a.club] : DEST[a.destino]}</span></div>
          {(me.role === 'admin' || me.role === 'admin_clubes' || (me.role === 'director' && a.autor === 'director' && a.club === me.club)) &&
            <button className="x" aria-label="Eliminar" onClick={() => window.confirm('¿Eliminar el aviso?') && api('/avisos/' + a.id, { method: 'DELETE' }).then(reload)}>×</button>}
        </li>))}</ul>
      {canAdd && <Fab label="Nuevo aviso" onClick={() => setAdd(true)} />}
      {add && (
        <Form title="Nuevo aviso" label="Enviar aviso" onClose={() => setAdd(false)} onSave={() => api('/avisos', { method: 'POST', body: f }).then(() => { setF(blank); reload(); })}>
          <Field label="Tema"><input value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} /></Field>
          <Field label="Descripción"><textarea rows="4" value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></Field>
          {me.role === 'admin' && <Field label="¿A quién va?"><Seg value={f.destino} onChange={(destino) => setF({ ...f, destino })} options={Object.entries(DEST)} /></Field>}
          {(me.role === 'admin_clubes' || (me.role === 'admin' && f.destino === 'clubes')) &&
            <Field label="Club"><Seg value={f.club} onChange={(club) => setF({ ...f, club })} options={[['', 'Todos'], ...Object.entries(CLUBN)]} /></Field>}
        </Form>)}
    </>
  );
}

/* ---------- Especialidades ---------- */
export function EspecPage({ me }) {
  const [club, picker] = useClub(me, ['aventureros', 'conquistadores']);
  const [{ data, err, loading }, reload] = useApi('/especialidades?club=' + club);
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ nombre: '', fecha: '', lugar: '' });
  const canAdd = me.role === 'admin_clubes' || me.role === 'director';
  return (
    <>
      {picker}
      {err && <Err text={err} />}
      {loading && !data && <p className="msg">Cargando…</p>}
      {data && !data.length && <Empty icon="award" text="Aún no hay especialidades programadas." />}
      <ul className="list">{(data || []).map((e, i) => (
        <li key={e.id} className="item rise" style={{ '--i': i }}>
          <div className="date">{e.fecha ? <><b>{new Date(e.fecha).getDate()}</b><small>{fmt(e.fecha, { month: 'short' })}</small></> : <Icon name="award" size={18} />}</div>
          <div className="grow"><strong>{e.nombre}</strong><small>{[e.fecha && fmt(e.fecha, { weekday: 'long', hour: 'numeric', minute: '2-digit' }), e.lugar].filter(Boolean).join(' · ')}</small></div>
          {canAdd && <button className="x" aria-label="Eliminar" onClick={() => window.confirm('¿Eliminar?') && api('/especialidades/' + e.id, { method: 'DELETE' }).then(reload)}>×</button>}
        </li>))}</ul>
      {canAdd && <Fab label="Agregar especialidad" onClick={() => setAdd(true)} />}
      {add && (
        <Form title="Nueva especialidad" onClose={() => setAdd(false)} onSave={() => api('/especialidades', { method: 'POST', body: { ...f, club } }).then(() => { setF({ nombre: '', fecha: '', lugar: '' }); reload(); })}>
          <Field label="¿Qué especialidad?"><input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field>
          <Field label="¿Cuándo?"><input type="datetime-local" value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></Field>
          <Field label="¿En qué lugar?"><input value={f.lugar} onChange={(e) => setF({ ...f, lugar: e.target.value })} /></Field>
        </Form>)}
    </>
  );
}

import ConexionPage from './Conexion';
export const PAGES = { ruta: RutaPage, juntas: JuntasPage, avisos: AvisosPage, espec: EspecPage, conexion: ConexionPage };
