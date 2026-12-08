// FormularioActividadRTC: congreso o vacaciones del RTC (M3 · SYS-FR-098, 148).
// Se guardan con fecha o solo con la semana del año (ISO 8601), sin cliente, y se ven en la agenda y el calendario.
// Al programar una visita ese día (o esa semana) el sistema avisa (SYS-FR-108).
import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Boton from '../ui/Boton.jsx';
import CampoTexto from '../ui/CampoTexto.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import { useGuardando } from '../../hooks/useGuardando.js';
import { TIPOS_ACTIVIDAD_RTC } from '../../data/catalogos.js';
import { semanasDelAnio, formatearFecha, lunesDeSemanaIso, agregarDias } from '../../utils/fechas.js';

export default function FormularioActividadRTC({ actividad = null, onCerrar }) {
  const { a, hoy } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const [tipo, setTipo] = useState(actividad?.tipo ?? 'Congreso');
  const [modo, setModo] = useState(actividad && !actividad.fecha ? 'semana' : 'fecha');
  const [fecha, setFecha] = useState(actividad?.fecha ?? '');
  const [anio, setAnio] = useState(actividad?.anio ?? Number(hoy.slice(0, 4)));
  const [semana, setSemana] = useState(actividad && !actividad.fecha ? actividad.semana : '');
  const [descripcion, setDescripcion] = useState(actividad?.objetivo ?? '');
  const [error, setError] = useState('');

  const guardar = protegido((e) => {
    e.preventDefault();
    const datos = { tipo, descripcion, fecha: modo === 'fecha' ? fecha : '', semana: modo === 'semana' ? semana : null, anio: modo === 'semana' ? anio : null };
    const r = actividad ? a.editarActividadRTC({ id: actividad.id, ...datos }) : a.crearActividadRTC(datos);
    if (!r.ok) { setError(r.error); return; }
    mostrarToast.exito(actividad ? 'Actividad actualizada' : `${tipo} agregado a tu agenda`);
    onCerrar();
  });
  const eliminar = () => { a.eliminarActividadRTC({ id: actividad.id }); mostrarToast('Actividad eliminada'); onCerrar(); };

  return (
    <Modal titulo={actividad ? 'Editar actividad de mi agenda' : 'Congreso o vacaciones'} onCerrar={onCerrar} tamano="sm">
      <form onSubmit={guardar} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        <CampoSelect etiqueta="Tipo" valor={tipo} onChange={setTipo} opciones={TIPOS_ACTIVIDAD_RTC} placeholder={null} />
        <div className="chips" role="radiogroup" aria-label="Cómo indicas cuándo">
          <button type="button" className="chip-sel" aria-pressed={modo === 'fecha'} onClick={() => setModo('fecha')}>Una fecha</button>
          <button type="button" className="chip-sel" aria-pressed={modo === 'semana'} onClick={() => setModo('semana')}>Una semana del año</button>
        </div>
        {modo === 'fecha' ? <CampoTexto etiqueta="Fecha" tipo="date" valor={fecha} onChange={setFecha} requerido /> : (
          <div className="form-grid">
            <CampoSelect etiqueta="Año" valor={String(anio)} onChange={(v) => { setAnio(Number(v)); setSemana(''); }} opciones={[String(anio - 1), String(anio), String(anio + 1)]} placeholder={null} />
            <CampoTexto etiqueta={`Semana (1 a ${semanasDelAnio(anio)})`} tipo="number" min={1} max={semanasDelAnio(anio)} valor={semana} onChange={setSemana} requerido
              ayuda={semana >= 1 && semana <= semanasDelAnio(anio) ? `Del ${formatearFecha(lunesDeSemanaIso(anio, Number(semana)))} al ${formatearFecha(agregarDias(lunesDeSemanaIso(anio, Number(semana)), 6))}` : ''} />
          </div>
        )}
        <CampoTexto etiqueta="Descripción" valor={descripcion} onChange={setDescripcion} requerido maxLength={200} />
        <div className="form-actions">
          {actividad && <Boton variante="peligro" onClick={eliminar}>Eliminar</Boton>}
          <Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={guardando}>Guardar</Boton>
        </div>
      </form>
    </Modal>
  );
}
