// AvisoNotificaciones: permiso de notificaciones y recordatorios push (M3 · SYS-FR-032, 151, 138).
//   - Pide el permiso la primera vez que se entra desde el dispositivo.
//   - Si lo niega o el dispositivo no las admite, lo avisa, dice cómo activarlas y los recordatorios
//     siguen en el panel de inicio y en el calendario.
//   - Con permiso, muestra una notificación por recordatorio del día, SIN nombres de clientes (SYS-SEC-021).
// Nota: una notificación push con la app CERRADA necesita un servidor (Supabase Edge Function + Web Push);
// aquí se muestran mientras la app está abierta o en segundo plano.

import { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { useDatos } from '../../hooks/useDatos.js';
import { recordatoriosActivos } from '../../dominio/recordatorios.js';
import { permisoNotificaciones, pedirPermisoNotificaciones, mostrarNotificacion, notificacionesSoportadas } from '../../utils/dispositivo.js';
import Boton from '../ui/Boton.jsx';

const K_PREGUNTADO = 'agrodata_notif_preguntado';
const K_AVISADOS = 'agrodata_notif_avisados';

export default function AvisoNotificaciones() {
  const { estado, hoy } = useDatos();
  const [permiso, setPermiso] = useState(permisoNotificaciones());
  const [cerrado, setCerrado] = useState(false);
  const yaPreguntado = localStorage.getItem(K_PREGUNTADO) === '1';

  // Notificaciones locales (una por recordatorio y día)
  useEffect(() => {
    if (permiso !== 'granted') return;
    let avisados = {};
    try { avisados = JSON.parse(localStorage.getItem(K_AVISADOS)) ?? {}; } catch { avisados = {}; }
    const nuevos = recordatoriosActivos(estado, hoy).filter((r) => avisados[r.id] !== hoy);
    nuevos.forEach((r) => { mostrarNotificacion(r.mensajeGenerico); avisados[r.id] = hoy; });
    if (nuevos.length) localStorage.setItem(K_AVISADOS, JSON.stringify(avisados));
  }, [permiso, estado, hoy]);

  const activar = async () => {
    localStorage.setItem(K_PREGUNTADO, '1');
    setPermiso(await pedirPermisoNotificaciones());
  };

  if (cerrado) return null;
  if (!notificacionesSoportadas()) return (
    <div className="banner-warn" role="status">Este dispositivo no admite notificaciones. Tus recordatorios se verán en el panel de inicio y en el calendario de Alertas.</div>
  );
  if (permiso === 'denied') return !yaPreguntado ? null : (
    <div className="banner-warn" role="status" style={{ justifyContent: 'space-between' }}>
      <span>Las notificaciones están desactivadas. Para recibirlas, toca el candado junto a la dirección de la página → Permisos → Notificaciones → Permitir. Mientras tanto, los recordatorios siguen en el panel de inicio y en el calendario.</span>
      <button type="button" className="icon-btn" aria-label="Cerrar aviso" onClick={() => { setCerrado(true); }}><X size={16} /></button>
    </div>
  );
  if (permiso === 'default') return (
    <div className="banner-warn" role="status" style={{ justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
      <span><BellRing size={16} style={{ verticalAlign: 'middle' }} aria-hidden="true" /> ¿Quieres recibir recordatorios de tus visitas y compromisos un día antes? Activa las notificaciones.</span>
      <Boton tamano="sm" onClick={activar}>Activar notificaciones</Boton>
    </div>
  );
  return null;
}
