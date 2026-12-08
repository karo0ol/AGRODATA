// Agenda: visitas, seguimientos, controles, congresos y vacaciones por SEMANA ISO 8601 (M3 · SYS-FR-026 a 031, 098, 133, 148, 155).
//   - El año ISO puede tener 52 o 53 semanas (2026 tiene 53): el selector muestra las que existen (SYS-FR-027).
//   - Estados: programada, realizada, cancelada, reprogramada y sin registrar (SYS-FR-155).
//   - Las actividades «solo con semana» (congreso, compromiso) aparecen en un recuadro de la semana.

import { useMemo, useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, CalendarRange, CheckCheck } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useToast } from '../hooks/useToast.js';
import Boton from '../components/ui/Boton.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import AgendaSemanal from '../components/agenda/AgendaSemanal.jsx';
import FormularioVisita from '../components/agenda/FormularioVisita.jsx';
import FormularioResultadoVisita from '../components/agenda/FormularioResultadoVisita.jsx';
import FormularioActividadRTC from '../components/agenda/FormularioActividadRTC.jsx';
import { esActividadRTC } from '../dominio/visitas.js';
import { fechaInicioCompromiso } from '../dominio/compromisos.js';
import { inicioSemana, numeroSemana, anioSemanaIso, semanasDelAnio, lunesDeSemanaIso, agregarDias, formatearFecha } from '../utils/fechas.js';

export default function Agenda() {
  const { estado, a, hoy } = useDatos();
  const mostrarToast = useToast();
  const [lunes, setLunes] = useState(() => inicioSemana(hoy));
  const [formVisita, setFormVisita] = useState(null);       // { visita? }
  const [resultado, setResultado] = useState(null);         // { actividad? , nueva? }
  const [formRTC, setFormRTC] = useState(null);             // { actividad? }

  const anio = anioSemanaIso(lunes);
  const semana = numeroSemana(lunes);
  const domingo = agregarDias(lunes, 6);
  const nombreDe = (x) => (x.clienteId ? (estado.clientes.find((c) => c.id === x.clienteId)?.nombre || 'Cliente anonimizado') : (estado.prospectos.find((p) => p.id === x.prospectoId)?.nombre || 'Prospecto'));

  const delaSemana = useMemo(() => estado.actividades.filter((x) => x.fecha >= lunes && x.fecha <= domingo), [estado.actividades, lunes, domingo]);
  // Actividades del RTC que cubren toda la semana (solo traen semana del año)
  const soloSemana = estado.actividades.filter((x) => esActividadRTC(x) && !x.fecha && Number(x.semana) === semana && Number(x.anio) === anio);
  const compromisosSemana = estado.compromisos.filter((k) => {
    if (k.estado !== 'Pendiente') return false;
    const ini = fechaInicioCompromiso(k);
    return k.fecha ? k.fecha >= lunes && k.fecha <= domingo : Number(k.semana) === semana && Number(k.anio) === anio && ini;
  });
  const sinRegistrar = estado.actividades.filter((x) => x.estado === 'Sin registrar');

  const irA = (nuevoAnio, nuevaSemana) => setLunes(lunesDeSemanaIso(nuevoAnio, nuevaSemana));
  const cambiarSemana = (d) => setLunes(agregarDias(lunes, d * 7));
  const anios = [anio - 1, anio, anio + 1];

  const cancelar = (act) => {
    if (!window.confirm('¿Cancelar esta actividad? Quedará en el historial como cancelada y se retira su recordatorio.')) return;
    a.cambiarEstadoVisita({ id: act.id, estado: 'Cancelada' });
    mostrarToast('Actividad cancelada');
  };
  const confirmarConflicto = (act) => { a.confirmarConflictoVisita({ id: act.id }); mostrarToast.exito('Visita confirmada'); };

  return (
    <>
      <div className="page-head">
        <div><h2>Agenda</h2><div className="subtitle">Semana {semana} de {anio} · {formatearFecha(lunes)} al {formatearFecha(domingo)}</div></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Boton icono={Plus} onClick={() => setFormVisita({})}>Programar visita</Boton>
          <Boton variante="contorno" icono={CheckCheck} onClick={() => setResultado({ nueva: {} })}>Registrar visita realizada</Boton>
          <Boton variante="contorno" icono={CalendarRange} onClick={() => setFormRTC({})}>Congreso / vacaciones</Boton>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <Boton variante="contorno" tamano="sm" icono={ChevronLeft} onClick={() => cambiarSemana(-1)} aria-label="Semana anterior" />
          <select aria-label="Año" value={anio} onChange={(e) => irA(Number(e.target.value), Math.min(semana, semanasDelAnio(Number(e.target.value))))}>
            {anios.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select aria-label="Semana del año" value={semana} onChange={(e) => irA(anio, Number(e.target.value))}>
            {Array.from({ length: semanasDelAnio(anio) }, (_, i) => i + 1).map((s) => (
              <option key={s} value={s}>Semana {s}{s === 53 ? ' (la de fin de año)' : ''} · {formatearFecha(lunesDeSemanaIso(anio, s))}</option>
            ))}
          </select>
          <Boton variante="contorno" tamano="sm" icono={ChevronRight} onClick={() => cambiarSemana(1)} aria-label="Semana siguiente" />
          <Boton variante="contorno" tamano="sm" onClick={() => setLunes(inicioSemana(hoy))}>Esta semana</Boton>
        </div>
      </div>

      {sinRegistrar.length > 0 && (
        <div className="card" role="region" aria-label="Visitas sin registrar">
          <h3>Visitas sin registrar <Insignia color="rojo">{sinRegistrar.length}</Insignia></h3>
          <p className="vc-meta">Pasó su fecha y no se registró cómo les fue. Registra el resultado o reprograma la visita.</p>
          {sinRegistrar.map((x) => (
            <div className="visit-card" key={x.id}>
              <div className="vc-info"><div className="vc-name">{x.tipo} · {nombreDe(x)}</div><div className="vc-meta">{formatearFecha(x.fecha)} · {x.objetivo}</div></div>
              <div className="vc-actions">
                <Boton tamano="sm" onClick={() => setResultado({ actividad: x })}>Registrar resultado</Boton>
                <Boton tamano="sm" variante="contorno" onClick={() => setFormVisita({ visita: x })}>Reprogramar</Boton>
              </div>
            </div>
          ))}
        </div>
      )}

      {(soloSemana.length > 0 || compromisosSemana.length > 0) && (
        <div className="card" role="region" aria-label="Actividades de toda la semana">
          <h3>De esta semana</h3>
          {soloSemana.map((x) => <div className="timeline-item" key={x.id}><Insignia color="gris">{x.tipo}</Insignia> {x.objetivo} <Boton tamano="sm" variante="contorno" onClick={() => setFormRTC({ actividad: x })}>Editar</Boton></div>)}
          {compromisosSemana.map((k) => (
            <div className="timeline-item" key={k.id}><Insignia color="amarillo">Compromiso</Insignia> {estado.clientes.find((c) => c.id === k.clienteId)?.nombre} · {k.tipo}{k.fecha ? ` · ${formatearFecha(k.fecha)}` : ' · cualquier día de la semana'}</div>
          ))}
        </div>
      )}

      <div className="card">
        <AgendaSemanal lunes={lunes} hoy={hoy} actividades={delaSemana} nombreDe={nombreDe}
          onResultado={(x) => setResultado({ actividad: x })} onEditar={(x) => setFormVisita({ visita: x })} onCancelar={cancelar}
          onConfirmarConflicto={confirmarConflicto} onEditarRTC={(x) => setFormRTC({ actividad: x })} />
      </div>

      {formVisita && <FormularioVisita visita={formVisita.visita} onCerrar={() => setFormVisita(null)} />}
      {resultado && <FormularioResultadoVisita actividad={resultado.actividad} nueva={resultado.nueva} onCerrar={() => setResultado(null)} />}
      {formRTC && <FormularioActividadRTC actividad={formRTC.actividad} onCerrar={() => setFormRTC(null)} />}
    </>
  );
}
