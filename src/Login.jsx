import React, { useEffect, useState } from 'react';
import Icon from './Icon';

export default function Login({ onLogin }) {
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [shake, setShake] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [slow, setSlow] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle | loading | ok
  const [online, setOnline] = useState(null);
  const [prompt, setPrompt] = useState(null);
  const [hint, setHint] = useState(false);
  const installed = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

  useEffect(() => {
    fetch('/api/health').then((r) => setOnline(r.ok)).catch(() => setOnline(false));
    const h = (e) => { e.preventDefault(); setPrompt(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const submit = async (e) => {
    e.preventDefault();
    if (phase !== 'idle') return;
    if (!pass) { setErr('La contraseña es necesaria'); setShake(true); setTimeout(() => setShake(false), 450); return; }
    setPhase('loading'); setErr(''); setSlow(false);
    const t0 = Date.now();
    // Render gratis se duerme: la primera visita puede tardar hasta un minuto.
    const timer = setTimeout(() => setSlow(true), 6000);
    const abort = new AbortController();
    const kill = setTimeout(() => abort.abort(), 75000);
    try {
      const r = await fetch('/api/login', { method: 'POST', signal: abort.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pass }) });
      if (r.status === 401) { setErr('Contraseña incorrecta'); setShake(true); setTimeout(() => setShake(false), 450); }   // se avisa de inmediato
      else if (r.status === 429) setErr('Demasiados intentos, espera unos minutos');
      else if (!r.ok) setErr('Error del servidor, intenta de nuevo');
      else {
        const d = await r.json();
        await wait(Math.max(0, 3000 - (Date.now() - t0)));   // si la contraseña es correcta, el círculo gira al menos 3 segundos
        setPhase('ok');
        setTimeout(() => setLeaving(true), 900);
        setTimeout(() => onLogin(d), 1280);
        return;
      }
    } catch { setErr('No se pudo conectar con el servidor. Intenta de nuevo.'); }
    finally { clearTimeout(timer); clearTimeout(kill); }
    setSlow(false); setPhase('idle');
  };
  const install = () => { if (prompt) { prompt.prompt(); setPrompt(null); } else setHint(!hint); };

  return (
    <main className="login">
      <form className={'gold-card rise' + (leaving ? ' leave' : '')} onSubmit={submit} noValidate>
        <div className="logo-tile big"><img src="/central.png" alt="Adventista Central" /></div>
        <h1 className="title">ADVENTISTA CENTRAL</h1>
        <p className="kicker">ACCESO DE MIEMBROS</p>
        <div className={'field' + (err ? ' bad' : '') + (shake ? ' shake' : '')}>
          <input type={show ? 'text' : 'password'} value={pass} placeholder="Tu contraseña" autoComplete="current-password"
            onChange={(e) => { setPass(e.target.value); setErr(''); }} />
          <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
            <Icon name={show ? 'eye-off' : 'eye'} size={20} />
          </button>
        </div>
        <p className="err" role="alert">{err}</p>
        <div className="btn-row">
          <button className={'gold-btn morph ' + phase} type="submit" disabled={phase !== 'idle'} aria-live="polite" aria-label={phase === 'ok' ? 'Correcto' : phase === 'loading' ? 'Verificando' : 'Continuar'}>
            <span className="lbl">CONTINUAR</span>
            <span className="spin-ring" />
            <svg className="tick" viewBox="0 0 24 24" fill="none" stroke="#1A1300" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </button>
        </div>
        {phase === 'loading' && slow && <p className="hint">El servidor estaba dormido y está despertando. Puede tardar hasta un minuto; no cierres la página.</p>}
        {!installed && (
          <>
            <hr />
            <button type="button" className="outline-btn" onClick={install}><Icon name="download" size={18} /> Descargar acceso directo</button>
            {hint && <p className="hint">En iPhone: toca Compartir y luego «Agregar a inicio». En Android: menú ⋮ y «Instalar app».</p>}
          </>
        )}
      </form>
      <div className="status rise" style={{ animationDelay: '.4s' }}>
        <i className={online === null ? 'wait' : online ? 'ok' : 'off'} />
        {online === null ? 'Conectando…' : online ? 'En línea' : 'Sin conexión'}
      </div>
    </main>
  );
}
