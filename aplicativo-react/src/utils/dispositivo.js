// Acceso al GPS y a las notificaciones del dispositivo.

// SYS-FR-092: ubicación actual del dispositivo. Devuelve { ok, latitud, longitud } o { ok:false, error } en español.
export function obtenerUbicacion() {
  return new Promise((resolver) => {
    if (!('geolocation' in navigator)) return resolver({ ok: false, error: 'Este dispositivo no permite obtener la ubicación.' });
    navigator.geolocation.getCurrentPosition(
      (p) => resolver({ ok: true, latitud: Number(p.coords.latitude.toFixed(7)), longitud: Number(p.coords.longitude.toFixed(7)) }),
      (e) => resolver({
        ok: false,
        denegado: e.code === 1,
        error: e.code === 1
          ? 'No diste permiso de ubicación. Puedes activarlo en los ajustes del navegador (candado junto a la dirección → Permisos → Ubicación) y volver a intentarlo.'
          : 'No se pudo obtener la ubicación. Revisa que el GPS esté activo e inténtalo de nuevo.',
      }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });
}

export const notificacionesSoportadas = () => typeof Notification !== 'undefined';
export const permisoNotificaciones = () => (notificacionesSoportadas() ? Notification.permission : 'unsupported');
export async function pedirPermisoNotificaciones() {
  if (!notificacionesSoportadas()) return 'unsupported';
  return Notification.requestPermission();
}

// Notificación local SIN nombres de clientes (SYS-SEC-021). Con servidor, el push llegaría aunque la app esté cerrada.
export async function mostrarNotificacion(cuerpo) {
  if (permisoNotificaciones() !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) reg.showNotification('AgroData', { body: cuerpo, icon: '/img/icono-192.png', badge: '/img/icono-192.png' });
    else new Notification('AgroData', { body: cuerpo });
  } catch { /* el navegador no lo permite */ }
}
