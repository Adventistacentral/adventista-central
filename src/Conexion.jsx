import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import AudioPlayer from './Audio';
import { api } from './api';
import { Form, Field } from './ui';

const LIBROS = {
  apoc: { file: 'apocalipsis', titulo: 'Libro a estudiar', sub: 'Apocalipsis' },
  pyp: { file: 'patriarcas', titulo: 'Patriarcas y profetas', sub: 'Lectura por capítulos' },
};
// Botón redondo "←" (va en la esquina derecha del título).
const Back = ({ onClick }) => <button className="back-btn" onClick={onClick} aria-label="Volver">←</button>;

function Reader({ book, file, n, setN, onBack }) {
  const cap = book.capitulos[n];
  const [listen, setListen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [act, setAct] = useState(null);
  const mark = useRef(null), ctl = useRef(null);
  useEffect(() => { document.body.classList.add('reading'); return () => document.body.classList.remove('reading'); }, []);
  useEffect(() => { localStorage.setItem('ac-last-' + file, String(n)); setListen(false); setPlaying(false); setAct(null); document.querySelector('.content')?.scrollTo(0, 0); }, [n]);
  useEffect(() => { if (act !== null && mark.current) mark.current.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [act]);

  // Los versículos seguidos se leen corridos en un solo párrafo, como en una Biblia.
  const blocks = [];
  cap.items.forEach((it, i) => {
    if (it.k === 's') blocks.push({ s: it, i });
    else if (it.k === 'v') { const l = blocks[blocks.length - 1]; if (l && l.vs) l.vs.push({ it, i }); else blocks.push({ vs: [{ it, i }] }); }
    else blocks.push({ p: it, i });
  });
  const label = book.tipo === 'biblia' ? `${book.titulo} ${cap.n}` : `Capítulo ${cap.n}`;
  const ref = (i) => (act === i ? mark : null);
  return (
    <div className="r-wrap">
      <button className="r-back" onClick={onBack} aria-label="Volver a los capítulos">‹</button>
      <header className="r-title"><small>{book.titulo}</small><b>{cap.n}</b>{book.tipo !== 'biblia' && cap.titulo && <em>{cap.titulo}</em>}</header>
      <div className="r-text">
        {blocks.map((b, k) => b.s ? <h4 key={k} ref={ref(b.i)} className={'r-sub' + (act === b.i ? ' hit' : '')}>{b.s.t}</h4>
          : b.p ? <p key={k} ref={ref(b.i)} className="flow"><span className={'vs' + (act === b.i ? ' hit' : '')}>{b.p.t}</span></p>
          : <p key={k} className="flow">{b.vs.map(({ it, i }) => <span key={i} ref={ref(i)} className={'vs' + (act === i ? ' hit' : '')}><sup>{it.n}</sup>{it.t} </span>)}</p>)}
      </div>
      {listen && <AudioPlayer ref={ctl} key={n} autoplay src={`/audio/${file}-${String(cap.n).padStart(2, '0')}.mp3`} items={cap.items} title={label}
        onActive={setAct} onState={setPlaying} onClose={() => { setListen(false); setPlaying(false); }} />}
      <div className="r-bar">
        <button className={'r-play' + (playing ? ' on' : '')} onClick={() => (listen ? ctl.current && ctl.current.toggle() : setListen(true))} aria-label={playing ? 'Pausar' : 'Escuchar el capítulo'} title="Escuchar el capítulo"><Icon name={playing ? 'pause' : 'play'} size={26} /></button>
        <div className="r-pill">
          <button disabled={n === 0} onClick={() => setN(n - 1)} aria-label="Capítulo anterior">‹</button>
          <button className="lbl" onClick={onBack}>{label}</button>
          <button disabled={n === book.capitulos.length - 1} onClick={() => setN(n + 1)} aria-label="Capítulo siguiente">›</button>
        </div>
      </div>
    </div>
  );
}

function Libro({ def, onBack }) {
  const [book, setBook] = useState(null);
  const [err, setErr] = useState(false);
  const [n, setN] = useState(null);
  useEffect(() => {
    fetch(`/${def.file}.json`).then((r) => { if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) throw 0; return r.json(); }).then(setBook).catch(() => setErr(true));
  }, []);
  if (err) return <><div className="reader-top"><h3>{def.titulo}</h3><Back onClick={onBack} /></div><p className="msg">Este libro todavía no está cargado. Pronto estará disponible.</p></>;
  if (!book) return <p className="msg">Cargando…</p>;
  if (n !== null) return <Reader book={book} file={def.file} n={n} setN={setN} onBack={() => setN(null)} />;
  const last = parseInt(localStorage.getItem('ac-last-' + def.file), 10);
  return (
    <div className="rise">
      <div className="reader-top"><h3>{book.titulo}</h3><Back onClick={onBack} /></div>
      {last >= 0 && book.capitulos[last] && <div className="resume"><small>ÚLTIMA LECTURA</small><b>{book.tipo === 'biblia' ? `${book.titulo} ${book.capitulos[last].n}` : `Capítulo ${book.capitulos[last].n}`}</b><button className="pill-btn" onClick={() => setN(last)}>Continuar</button></div>}
      <ul className="list">{book.capitulos.map((c, i) => (
        <li key={c.n} className="item tap rise" style={{ '--i': Math.min(i, 12) }} onClick={() => setN(i)}>
          <div className="date"><b>{c.n}</b></div>
          <div className="grow"><strong>{book.tipo === 'biblia' ? `Capítulo ${c.n}` : c.titulo || `Capítulo ${c.n}`}</strong>{book.tipo === 'biblia' && c.titulo && <small>{c.titulo}</small>}</div>
        </li>))}</ul>
    </div>
  );
}

const embed = (u) => { const m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/); return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0` : null; };

function Video({ onBack }) {
  const [st, setSt] = useState({});
  const [edit, setEdit] = useState(false);
  const [link, setLink] = useState('');
  const load = () => api('/conexion/video').then((d) => setSt({ url: d.url, canEdit: d.canEdit, done: true })).catch((e) => setSt({ err: e.message, done: true }));
  useEffect(() => { load(); }, []);
  const url = st.url, yt = url && embed(url);
  return (
    <div className="rise">
      <div className="reader-top"><h3>Película de Apocalipsis</h3><Back onClick={onBack} /></div>
      {!st.done && <p className="msg">Cargando…</p>}
      {st.err && <p className="msg bad">{st.err}</p>}
      {st.done && !st.err && !url && <p className="msg">{st.canEdit ? 'Todavía no has agregado la película.' : 'La película todavía no está disponible. Pronto la podrás ver aquí.'}</p>}
      {yt && <div className="video-wrap"><iframe src={yt} title="Película de Apocalipsis" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>}
      {url && !yt && /\.(mp4|webm)(\?|$)/i.test(url) && <video className="video-wrap" src={url} controls playsInline />}
      {url && !yt && !/\.(mp4|webm)(\?|$)/i.test(url) && <a className="pill-btn big" href={url} target="_blank" rel="noreferrer">Abrir la película</a>}
      {st.canEdit && (
        <div className="row" style={{ marginTop: 16 }}>
          <button className="pill-btn" onClick={() => { setLink(url || ''); setEdit(true); }}>{url ? 'Cambiar película' : 'Agregar película'}</button>
          {url && <button className="outline-btn sm" onClick={() => window.confirm('¿Quitar la película?') && api('/conexion/video', { method: 'DELETE' }).then(load)}>Quitar</button>}
        </div>)}
      {edit && (
        <Form title="Película de Apocalipsis" onClose={() => setEdit(false)} onSave={() => api('/conexion/video', { method: 'PUT', body: { url: link } }).then(load)}>
          <Field label="Enlace del video (YouTube)"><input type="url" inputMode="url" placeholder="https://youtu.be/…" value={link} onChange={(e) => setLink(e.target.value)} /></Field>
          <p className="msg">Sube la película a YouTube como «no listado» y pega aquí el enlace. Los miembros la ven dentro de la app.</p>
        </Form>)}
    </div>
  );
}

export default function ConexionPage({ me }) {
  const [v, setV] = useState(null);
  if (v === 'video') return <Video me={me} onBack={() => setV(null)} />;
  if (v) return <Libro def={LIBROS[v]} onBack={() => setV(null)} />;
  // Patriarcas y profetas se abre en el sitio oficial del Ellen G. White Estate (el texto no se guarda en la app).
  const tiles = [
    ['apoc', 'library', 'Libro a estudiar (Apocalipsis)', 'Léelo por capítulos y escúchalo'],
    ['pyp', 'book', 'Patriarcas y profetas', 'Se abre en egwwritings.org (sitio oficial)', 'https://m.egwwritings.org/es/book/1704'],
    ['video', 'play', 'Película de Apocalipsis', 'Míralo dentro de la app'],
  ];
  return (
    <div className="stack">
      {tiles.map(([k, icon, t, sub, href], i) => {
        const body = <><span className="chip"><Icon name={icon} size={24} /></span><span className="grow"><b>{t}</b><small>{sub}</small></span><span className="chev go">{href ? '↗' : '→'}</span></>;
        return href
          ? <a key={k} className="tile rise" style={{ '--i': i }} href={href} target="_blank" rel="noreferrer">{body}</a>
          : <button key={k} className="tile rise" style={{ '--i': i }} onClick={() => setV(k)}>{body}</button>;
      })}
    </div>
  );
}
