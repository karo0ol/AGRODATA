// IndicadorConexion: píldora de la barra superior (M8 · SYS-FR-078).
// Muestra: estado de conexión, cuántos registros esperan sincronizarse y fecha y hora de la última sincronización.
// En el prototipo, al hacer clic se SIMULA perder o recuperar la conexión.

import { useConexion } from '../../hooks/useConexion.js';
import { formatearFechaHora } from '../../utils/fechas.js';

export default function IndicadorConexion() {
  const { enLinea, pendientes, alternarConexion, ultimaSincronizacion } = useConexion();
  return (
    <button
      type="button"
      className={`conn-indicator ${enLinea ? 'online' : 'offline'}`}
      onClick={alternarConexion}
      aria-label={`${enLinea ? 'En línea' : 'Sin conexión'}. ${pendientes} registros pendientes de sincronizar.${ultimaSincronizacion ? ` Última sincronización: ${formatearFechaHora(ultimaSincronizacion)}.` : ''} Clic para simular ${enLinea ? 'que no hay conexión' : 'que vuelve la conexión'}.`}
      title={enLinea ? 'Simular pérdida de conexión' : 'Simular regreso de la conexión'}
    >
      <span className="conn-dot" aria-hidden="true" />
      {enLinea ? 'En línea' : 'Sin conexión'}
      <span className="conn-pending">· {pendientes} por enviar</span>
      {ultimaSincronizacion && <span className="conn-sync">· sync {formatearFechaHora(ultimaSincronizacion)}</span>}
    </button>
  );
}
