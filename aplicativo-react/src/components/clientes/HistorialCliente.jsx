// HistorialCliente: historial de gestiones y de conflictos de sincronización del cliente (M2/M8 · SYS-FR-057, 077, 123).
//   - Gestiones: los controles a 3 y 6 meses con su resultado, y el historial previo como prospecto.
//   - Conflictos: cuando dos dispositivos editaron lo mismo, ganó la edición más reciente y el valor que NO prevaleció
//     queda aquí con la fecha, la hora y el dispositivo, para restaurarlo si hace falta.
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import Boton from '../ui/Boton.jsx';
import Insignia from '../ui/Insignia.jsx';
import { formatearFecha } from '../../utils/fechas.js';

const ETIQUETA_CAMPO = { grupo: 'Grupo', contactoGenerico: 'Contacto genérico', nombre: 'Finca / nombre', zona: 'Zona', estado: 'Estado', municipio: 'Municipio' };

export default function HistorialCliente({ cliente }) {
  const { estado, a, hoy } = useDatos();
  const mostrarToast = useToast();
  const controles = estado.actividades.filter((x) => x.clienteId === cliente.id && x.tipo.startsWith('Control')).sort((x, y) => x.fecha.localeCompare(y.fecha));
  const conflictos = estado.conflictos.filter((x) => x.registroId === cliente.id);
  const prospecto = estado.prospectos.find((p) => p.clienteId === cliente.id);

  return (
    <>
      <h4>Controles a 3 y 6 meses</h4>
      {controles.length === 0 && <p className="vc-meta">Este cliente no tiene controles (los clientes importados no los tienen).</p>}
      {controles.map((c) => (
        <div className="visit-card" key={c.id}>
          <div className="vc-info"><div className="vc-name">{c.tipo} · {formatearFecha(c.fecha)}</div><div className="vc-meta">{c.estado === 'Realizada' ? (c.notas || 'Realizado sin notas') : c.fecha < hoy ? 'Pendiente (vencido)' : 'Pendiente'}</div></div>
          <Insignia color={c.estado === 'Realizada' ? 'verde' : c.fecha < hoy ? 'rojo' : 'amarillo'}>{c.estado}</Insignia>
        </div>
      ))}

      {prospecto && (
        <>
          <h4 style={{ marginTop: 18 }}>Historial como prospecto</h4>
          {prospecto.seguimientos.map((s) => <div className="timeline-item" key={s.id}><strong>{formatearFecha(s.fecha)}</strong> · {s.notas || '(texto eliminado)'}</div>)}
        </>
      )}

      <h4 style={{ marginTop: 18 }}>Conflictos de sincronización</h4>
      {conflictos.length === 0 && <p className="vc-meta">No hay conflictos registrados.</p>}
      {conflictos.map((c) => (
        <div className="visit-card" key={c.id}>
          <div className="vc-info">
            <div className="vc-name">{ETIQUETA_CAMPO[c.campo] ?? c.campo}: «{c.valorDescartado}» (no prevaleció)</div>
            <div className="vc-meta">{formatearFecha(c.fecha)} {c.hora} · {c.dispositivo}</div>
          </div>
          {c.restaurado ? <Insignia color="verde">Restaurado</Insignia> : <Boton tamano="sm" variante="contorno" onClick={() => { a.restaurarConflicto({ id: c.id }); mostrarToast.exito('Valor restaurado'); }}>Restaurar este valor</Boton>}
        </div>
      ))}
    </>
  );
}
