import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import Intro from './Intro';
import Login from './Login';
import Shell from './Shell';
import Particles from './Particles';
import ThemeToggle from './ThemeToggle';
import { PROFILES, profileKey } from './data';
import { disablePush, enablePush, pushSupported } from './push';

const KEY = 'ac-session';
const THEME = 'ac-theme';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem(THEME) ? localStorage.getItem(THEME) === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [session, setSession] = useState(load);
  const [stage, setStage] = useState('intro');

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem(THEME, dark ? 'dark' : 'light'); }, [dark]);

  // Comprueba que la sesión guardada siga vigente.
  useEffect(() => {
    if (!session) return;
    fetch('/api/me', { headers: { Authorization: 'Bearer ' + session.token } })
      .then((r) => { if (r.status === 401) logout(); }).catch(() => {});
  }, []);

  // Al salir se apagan las notificaciones de este dispositivo.
  const logout = async () => { try { await disablePush(); } catch (_) {} localStorage.removeItem(KEY); setSession(null); setStage('login'); };
  // Al entrar se pide permiso y se registra este dispositivo para recibir notificaciones.
  const enter = (d) => {
    localStorage.setItem(KEY, JSON.stringify(d)); setSession(d); setStage('app');
    if (pushSupported() && Notification.permission !== 'denied') enablePush().catch(() => {});
  };

  // El tema nuevo se expande en círculo desde el botón.
  const toggle = (x, y) => {
    const change = () => setDark((d) => !d);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || calm) return change();
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => flushSync(change)).ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }));
  };

  const key = session && PROFILES[profileKey(session)] ? profileKey(session) : null;
  const theme = stage === 'app' && key ? PROFILES[key].theme : 'gold';
  const bgLogo = stage === 'app' && key ? PROFILES[key].logo : '/central.png';
  const next = () => setStage(key ? 'app' : 'login');

  if (stage === 'intro') return <Intro logo="/central.png" name="Adventista Central" onDone={next} />;
  return (
    <div className={'app t-' + theme}>
      <div className="bg-liquid" aria-hidden="true">
        <i className="blob b1" /><i className="blob b2" /><i className="blob b3" />
        <img key={bgLogo} className="bg-logo" src={bgLogo} alt="" />
      </div>
      <Particles />
      {stage === 'app' && key ? <Shell profile={key} me={session} onExit={logout} /> : <Login onLogin={enter} />}
      <ThemeToggle dark={dark} onToggle={toggle} />
    </div>
  );
}
