import { flushSync } from 'react-dom';

let injected = false;
const inject = () => {
  if (injected) return;
  injected = true;
  const s = document.createElement('style');
  s.textContent = '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-old(root){z-index:1}::view-transition-new(root){z-index:2147483646}';
  document.head.appendChild(s);
};

// El tema nuevo se expande en círculo desde el botón.
export default function ripple(x, y, change) {
  const d = document;
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!d.startViewTransition || calm) { change(); return; }
  inject();
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const vt = d.startViewTransition(() => { flushSync(change); });
  vt.ready.then(() => {
    d.documentElement.animate(
      { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
      { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => {});
}
