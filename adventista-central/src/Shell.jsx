import React, { useEffect, useState } from 'react';
import Icon from './Icon';
import { PROFILES } from './data';
import { PAGES, PushBanner } from './Pages';
import { enablePush, pushSupported } from './push';

export default function Shell({ profile, me, onExit }) {
  const p = PROFILES[profile];
  const [tab, setTab] = useState(p.menu[0].key);
  const [open, setOpen] = useState(false);
  const i = Math.max(0, p.menu.findIndex((m) => m.key === tab));
  const item = p.menu[i];
  const Page = PAGES[item.key];
  useEffect(() => { if (pushSupported() && Notification.permission === 'granted') enablePush().catch(() => {}); }, []);

  return (
    <div className="shell enter">
      <header className="top">
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Abrir menú"><Icon name="menu" size={28} /></button>
        <div className="logo-tile"><img src={p.logo} alt="" /></div>
        <div className="who">
          <b>{p.name}</b>
          <span><i className="dot" />{p.who}</span>
        </div>
      </header>

      <section className="content">
        <div key={tab} className="rise">
          <h2 className="page-title">{item.title}</h2>
          {Page ? <Page me={me} /> : (
            <article className="card">
              <span className="chip"><Icon name={item.icon} size={24} /></span>
              <h2>{item.title}</h2><span className="bar" />
              <p>{item.desc}</p>
              <p className="soon">Disponible en la siguiente etapa.</p>
            </article>)}
        </div>
      </section>

      <nav className="nav" style={{ '--n': p.menu.length, '--i': i }} role="tablist">
        <span className="beam" />
        {p.menu.map((m) => (
          <button key={m.key} role="tab" aria-selected={m.key === tab} className={m.key === tab ? 'on' : ''} onClick={() => setTab(m.key)} aria-label={m.title}>
            <Icon name={m.icon} size={23} /><small>{m.label}</small>
          </button>
        ))}
      </nav>

      <div className={'scrim' + (open ? ' open' : '')} onClick={() => setOpen(false)} />
      <aside className={'drawer' + (open ? ' open' : '')} aria-hidden={!open}>
        <div className="logo-tile big"><img src={p.logo} alt="" /></div>
        <h3><i className="dot" />{p.name}</h3>
        <p className="sub">{p.who}</p>
        <PushBanner />
        <button className="outline-btn" onClick={onExit}><Icon name="logout" size={18} /> Salir</button>
        <small className="exit-note">Al salir, este dispositivo deja de recibir notificaciones.</small>
      </aside>
    </div>
  );
}
