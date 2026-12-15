import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import Icon from './Icon';

const mmss = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// Reproductor del capítulo. Si existe el audio real (MP3) lo usa, con ±5 segundos exactos.
// Si no existe, lee el texto con la voz del teléfono, saltando de versículo en versículo.
export default forwardRef(function AudioPlayer({ src, items, title, onActive, autoplay, onState, onClose }, ref) {
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  const [mode, setMode] = useState(null); // 'file' | 'voice' | 'none'
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [idx, setIdx] = useState(0);
  const au = useRef(null), tok = useRef(0), voice = useRef(null), idxR = useRef(0);

  const skip = (d) => { const a = au.current; if (a) a.currentTime = Math.min(Math.max(0, a.currentTime + d), a.duration || 1e9); };

  // ¿Existe el audio real de este capítulo?
  useEffect(() => {
    let live = true;
    const fallback = () => live && setMode(synth ? 'voice' : 'none');
    fetch(src, { method: 'HEAD' }).then((r) => { if (live) { if (r.ok && /audio/.test(r.headers.get('content-type') || '')) setMode('file'); else fallback(); } }).catch(fallback);
    return () => { live = false; };
  }, [src]);

  // Al cerrar el reproductor se detiene todo.
  useEffect(() => () => { tok.current++; if (synth) synth.cancel(); if (au.current) au.current.pause(); onActive && onActive(null); }, []);

  useEffect(() => {
    if (mode !== 'file') return;
    const a = new Audio(src); a.preload = 'metadata'; au.current = a;
    if (autoplay) a.play().catch(() => {});
    a.ontimeupdate = () => setT(a.currentTime);
    a.onloadedmetadata = () => setDur(a.duration);
    a.onplay = () => setPlaying(true); a.onpause = () => setPlaying(false); a.onended = () => setPlaying(false);
    if ('mediaSession' in navigator && window.MediaMetadata) {
      const ms = navigator.mediaSession;
      ms.metadata = new window.MediaMetadata({ title, artist: 'Adventista Central' });
      const on = (k, f) => { try { ms.setActionHandler(k, f); } catch (_) {} };
      on('play', () => a.play()); on('pause', () => a.pause()); on('seekbackward', () => skip(-5)); on('seekforward', () => skip(5));
    }
    return () => a.pause();
  }, [mode]);

  useEffect(() => {
    if (!synth) return;
    const pick = () => { const v = synth.getVoices().filter((x) => /^es/i.test(x.lang)); voice.current = v.find((x) => /mx|us|419/i.test(x.lang)) || v[0] || null; };
    pick(); synth.addEventListener && synth.addEventListener('voiceschanged', pick);
    return () => synth.removeEventListener && synth.removeEventListener('voiceschanged', pick);
  }, []);

  const speak = (i) => {
    const my = ++tok.current;
    synth.cancel();
    if (i >= items.length) { setPlaying(false); idxR.current = 0; setIdx(0); onActive && onActive(null); return; }
    idxR.current = i; setIdx(i); setPlaying(true); onActive && onActive(i);
    const u = new SpeechSynthesisUtterance(items[i].t.replace(/\n/g, ' '));
    u.lang = (voice.current && voice.current.lang) || 'es-MX';
    if (voice.current) u.voice = voice.current;
    u.onend = () => { if (my === tok.current) speak(i + 1); };
    u.onerror = () => { if (my === tok.current) setPlaying(false); };
    setTimeout(() => { if (my === tok.current) synth.speak(u); }, 60);
  };
  const go = (i) => {
    i = Math.min(Math.max(0, i), items.length - 1);
    if (playing) speak(i); else { idxR.current = i; setIdx(i); onActive && onActive(i); }
  };
  const toggle = () => {
    if (mode === 'file') return playing ? au.current.pause() : au.current.play();
    if (playing) { tok.current++; synth.cancel(); setPlaying(false); } else speak(idxR.current);
  };

  useImperativeHandle(ref, () => ({ toggle }));
  useEffect(() => { onState && onState(playing); }, [playing]);
  useEffect(() => { if (mode === 'voice' && autoplay) speak(0); }, [mode]);

  const Close = <button className="p-x" onClick={onClose} aria-label="Cerrar el audio">×</button>;
  if (mode === null) return <div className="player"><small>Preparando el audio…</small>{Close}</div>;
  if (mode === 'none') return <div className="player"><small>Este navegador no puede leer en voz alta y este capítulo no tiene audio.</small>{Close}</div>;
  const file = mode === 'file';
  return (
    <div className="player rise">
      <div className="p-top"><Icon name="headphones" size={18} /><b>{file ? 'Audio del capítulo' : 'Voz del teléfono'}</b>{Close}</div>
      <input type="range" className="p-bar" aria-label="Progreso" min="0" max={file ? Math.max(1, Math.floor(dur)) : Math.max(1, items.length - 1)} value={file ? Math.floor(t) : idx}
        onChange={(e) => (file ? (au.current.currentTime = +e.target.value) : go(+e.target.value))} />
      <div className="p-time"><span>{file ? mmss(t) : `Parte ${idx + 1}`}</span><span>{file ? mmss(dur) : `de ${items.length}`}</span></div>
      <div className="p-ctl">
        <button onClick={() => (file ? skip(-5) : go(idx - 1))} aria-label={file ? 'Retroceder 5 segundos' : 'Parte anterior'}><Icon name="undo" size={26} /><small>{file ? '5 s' : 'Anterior'}</small></button>
        <button className="big" onClick={toggle} aria-label={playing ? 'Pausar' : 'Reproducir'}><Icon name={playing ? 'pause' : 'play'} size={28} /></button>
        <button onClick={() => (file ? skip(5) : go(idx + 1))} aria-label={file ? 'Adelantar 5 segundos' : 'Parte siguiente'}><Icon name="redo" size={26} /><small>{file ? '5 s' : 'Siguiente'}</small></button>
      </div>
    </div>
  );
});
