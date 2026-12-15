import React, { useEffect } from 'react';

// Intro: anillos en relieve que se cierran, el logo aparece grabado y se llena de color.
export default function Intro({ logo, name, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 4100); return () => clearTimeout(t); }, []);
  return (
    <div className="intro" onClick={onDone} role="button" aria-label="Toca para omitir la introducción">
      {[1.08, 0.84, 0.62, 0.4].map((k, i) => <div key={i} className="ring" style={{ '--k': k, '--d': i * 0.09 + 's' }} />)}
      <div className="halo" />
      <div className="intro-logo">
        <img className="sil" src={logo} alt="" />
        <img className="col" src={logo} alt="" />
      </div>
      <div className="intro-name">{name.toUpperCase()}</div>
    </div>
  );
}
