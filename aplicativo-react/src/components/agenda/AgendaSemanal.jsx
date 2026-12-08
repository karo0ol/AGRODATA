// AgendaSemanal: las actividades de una semana, día por día de lunes a domingo (M3 · SYS-FR-027, 133, 148, 117).
//
// PROPS:
//   lunes:          fecha del lunes de la semana ('AAAA-MM-DD')
//   hoy:            fecha de hoy
//   actividades:    { id, tipo, clienteId?, prospectoId?, estado, resultado?, fecha, hora, objetivo, conConflicto, modificadoEn }
//   nombreDe:       función (actividad) => nombre del cliente o prospecto
//   onResultado, onEditar, onCancelar, onConfirmarConflicto, onEditarRTC: acciones sobre una actividad

import Insignia from '../ui/Insignia.jsx';
import Boton from '../ui/Boton.jsx';
import { sumarDias, formatoFecha, formatearHora } from '../../utils/fechas.js';
import { TIPOS_ACTIVIDAD_RTC } from '../../data/catalogos.js';

const DIAS = [0, 1, 2, 3, 4, 5, 6];
const nombreDia = (fecha) => new Date(fecha + 'T00:00:00').toLocaleDateString('es-CO', { weekday: 'long' });
const COLOR = { Programada: 'amarillo', Realizada: 'verde', Cancelada: 'gris', Reprogramada: 'morado', 'Sin registrar': 'rojo' };

export default function AgendaSemanal({ lunes, hoy, actividades, nombreDe, onResultado, onEditar, onCancelar, onConfirmarConflicto, onEditarRTC }) {
  return (
    <div>
      {DIAS.map((i) => {
        const fecha = sumarDias(lunes, i);
        const delDia = actividades.filter((a) => a.fecha === fecha).sort((a, b) => (a.hora ?? '').localeCompare(b.hora ?? ''));
        return (
          <section key={fecha} aria-label={`${nombreDia(fecha)} ${formatoFecha(fecha)}`}>
            <div className="section-label" style={{ marginTop: i === 0 ? 0 : 18, display: 'flex', alignItems: 'center', gap: 8 }}>
              {nombreDia(fecha)} · {formatoFecha(fecha)}
              {fecha === hoy && <Insignia color="verde">Hoy</Insignia>}
            </div>
            {delDia.length === 0 && <p className="vc-meta">Sin actividades.</p>}
            {delDia.map((a) => {
              const rtc = TIPOS_ACTIVIDAD_RTC.includes(a.tipo);
              const pendiente = a.estado === 'Programada' || a.estado === 'Reprogramada';
              const sePuedeRegistrar = (pendiente || a.estado === 'Sin registrar') && !rtc && a.fecha <= hoy;
              const vencidoControl = a.tipo.startsWith('Control') && pendiente && a.fecha < hoy;
              return (
                <div className="visit-card" key={a.id}>
                  <div className="vc-info">
                    <div className="vc-name">{a.hora ? `${formatearHora(a.hora)} · ` : ''}{rtc ? a.tipo : `${a.tipo} · ${nombreDe(a)}`}</div>
                    <div className="vc-meta">{a.objetivo}</div>
                    {a.resultado && <div className="vc-meta"><strong>Resultado:</strong> {a.resultado}</div>}
                    {a.notas && a.estado === 'Realizada' && <div className="vc-meta">{a.notas}</div>}
                  </div>
                  <div className="vc-actions">
                    {a.conConflicto && <Insignia color="rojo">Con conflicto</Insignia>}
                    {vencidoControl && <Insignia color="rojo">Control vencido</Insignia>}
                    {!rtc && <Insignia color={COLOR[a.estado]}>{a.estado}</Insignia>}
                    {a.conConflicto && <Boton tamano="sm" variante="contorno" onClick={() => onConfirmarConflicto(a)}>Confirmar tal cual</Boton>}
                    {sePuedeRegistrar && <Boton tamano="sm" onClick={() => onResultado(a)}>{a.tipo.startsWith('Control') ? 'Registrar control' : 'Registrar resultado'}</Boton>}
                    {a.estado === 'Realizada' && !rtc && <Boton tamano="sm" variante="contorno" onClick={() => onResultado(a)}>Editar resultado</Boton>}
                    {(pendiente || a.estado === 'Sin registrar') && !rtc && !a.tipo.startsWith('Control') && <Boton tamano="sm" variante="contorno" onClick={() => onEditar(a)}>{a.estado === 'Sin registrar' ? 'Reprogramar' : 'Editar'}</Boton>}
                    {pendiente && !rtc && <Boton tamano="sm" variante="peligro" onClick={() => onCancelar(a)}>Cancelar</Boton>}
                    {rtc && <Boton tamano="sm" variante="contorno" onClick={() => onEditarRTC(a)}>Editar</Boton>}
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
