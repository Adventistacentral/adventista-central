import { api, token } from './api';

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const toBytes = (b64) => {
  const s = (b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
};

// Pide permiso y registra este dispositivo para recibir avisos de su perfil.
export async function enablePush() {
  if (Notification.permission !== 'granted' && (await Notification.requestPermission()) !== 'granted') throw new Error('Permiso denegado');
  const { key } = await fetch('/api/push/key').then((r) => r.json());
  if (!key) throw new Error('Las notificaciones no están configuradas en el servidor');
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) }));
  await api('/push/subscribe', { method: 'POST', body: { subscription: sub.toJSON() } });
}

// Cierra las notificaciones de este dispositivo (se usa al salir de la sesión).
export async function disablePush() {
  if (!('serviceWorker' in navigator)) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && reg.pushManager && (await reg.pushManager.getSubscription());
  if (!sub) return;
  try {
    await fetch('/api/push/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() }, body: JSON.stringify({ endpoint: sub.endpoint }) });
  } catch (_) {}
  await sub.unsubscribe().catch(() => {});
}
