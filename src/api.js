import { useCallback, useEffect, useState } from 'react';

export const token = () => { try { return JSON.parse(localStorage.getItem('ac-session')).token; } catch { return ''; } };

export async function api(path, { method = 'GET', body, raw, headers } = {}) {
  const r = await fetch('/api' + path, {
    method, body: raw || (body ? JSON.stringify(body) : undefined),
    headers: { Authorization: 'Bearer ' + token(), ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401) {
      localStorage.removeItem('ac-session');
      // Sesión inválida: este dispositivo también deja de recibir notificaciones.
      const reg = 'serviceWorker' in navigator ? navigator.serviceWorker.getRegistration() : Promise.resolve(null);
      reg.then((g) => g && g.pushManager.getSubscription()).then((s) => s && s.unsubscribe()).catch(() => {}).finally(() => location.reload());
    }
    throw new Error(d.error || 'Error ' + r.status);
  }
  return d;
}

// Carga una dirección de la API y permite recargarla.
export function useApi(path) {
  const [state, set] = useState({ data: null, err: '', loading: true });
  const load = useCallback(() => {
    if (!path) return;
    api(path).then((data) => set({ data, err: '', loading: false })).catch((e) => set({ data: null, err: e.message, loading: false }));
  }, [path]);
  useEffect(() => { set((s) => ({ ...s, loading: true })); load(); }, [load]);
  return [state, load];
}
