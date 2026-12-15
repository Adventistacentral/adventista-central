import React from 'react';
import Icon from './Icon';

// Un solo botón: muestra el modo actual y al tocarlo cambia al otro.
export default function ThemeToggle({ dark, onToggle }) {
  return (
    <button className="theme-btn" aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onToggle(r.left + r.width / 2, r.top + r.height / 2); }}>
      <span className="cap" />
      <span key={String(dark)} className="spin"><Icon name={dark ? 'moon' : 'sun'} /></span>
    </button>
  );
}
