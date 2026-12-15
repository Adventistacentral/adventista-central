import React, { useEffect, useRef } from 'react';

// Puntitos que flotan despacio y se cruzan, con el color del perfil (sin líneas).
export default function Particles() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d');
    let w, h, raf, color = '#E0B13A', tick = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize();
    window.addEventListener('resize', resize);
    const dots = Array.from({ length: 28 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.3, a: 0.2 + Math.random() * 0.45,
    }));
    const loop = () => {
      if (tick++ % 30 === 0) color = getComputedStyle(c).getPropertyValue('--accent').trim() || color;
      g.clearRect(0, 0, w, h);
      g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 8;
      for (const d of dots) {
        d.x = (d.x + d.vx + w) % w; d.y = (d.y + d.vy + h) % h;
        g.globalAlpha = d.a; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 6.283); g.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="particles" />;
}
