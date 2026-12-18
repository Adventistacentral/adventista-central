import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

// Los formularios y el botón "+" se dibujan sobre toda la pantalla, fuera del contenido que se desplaza.
export const root = () => document.querySelector('.app') || document.body;

export function Sheet({ title, onClose, children }) {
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
export function Form({ title, onClose, onSave, children, label = 'Guardar' }) {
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
export const Field = ({ label, children }) => <label className="lbl">{label}{children}</label>;
