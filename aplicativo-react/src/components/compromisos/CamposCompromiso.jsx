// CamposCompromiso: campos de UN compromiso, reutilizados en la pantalla Compromisos y en el resultado de una visita
// (M4 · SYS-FR-038, 039, 040, 149).
//   - Tipo: muestra, promoción comercial, condiciones de entrega, conciliación de pago, apoyo en marketing, acción/otro.
//   - Producto: obligatorio en muestra y promoción; no aplica en condiciones de entrega, conciliación y marketing; opcional en acción/otro.
//   - Fecha exacta, o solo la SEMANA del año (ISO 8601: lunes a domingo; 2026 tiene 53 semanas).
//   - Seguimiento opcional: crea una actividad de seguimiento vinculada.
//
// PROPS: valor, onChange(nuevoValor), productos, hoy, conSeguimiento (true por defecto)

import CampoTexto from '../ui/CampoTexto.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import AvisoPersonas from '../ui/AvisoPersonas.jsx';
import { TIPOS_COMPROMISO, PRODUCTO_EN_COMPROMISO } from '../../data/catalogos.js';
import { semanasDelAnio, lunesDeSemanaIso, formatearFecha, agregarDias } from '../../utils/fechas.js';

export const compromisoVacio = (hoy) => ({
  tipo: '', productoId: '', descripcion: '', observaciones: '', modoFecha: 'fecha', fecha: '', semana: '', anio: Number(hoy.slice(0, 4)), seguimientoFecha: '',
});

export default function CamposCompromiso({ valor, onChange, productos, hoy, conSeguimiento = true, errores = {} }) {
  const set = (campo) => (v) => onChange({ ...valor, [campo]: v });
  const regla = PRODUCTO_EN_COMPROMISO[valor.tipo];
  const anio = Number(valor.anio) || Number(hoy.slice(0, 4));
  const opcionesProducto = productos.map((p) => ({ valor: p.id, texto: `${p.nombre} · ${p.presentacion}` }));
  const semanaValida = valor.semana && Number(valor.semana) >= 1 && Number(valor.semana) <= semanasDelAnio(anio);

  return (
    <>
      <div className="form-grid">
        <CampoSelect etiqueta="Tipo de compromiso" valor={valor.tipo} onChange={set('tipo')} opciones={TIPOS_COMPROMISO} requerido error={errores.tipo} />
        {regla !== 'no' && (
          <CampoSelect etiqueta={regla === 'obligatorio' ? 'Producto' : 'Producto (opcional)'} valor={valor.productoId} onChange={set('productoId')} opciones={opcionesProducto}
            requerido={regla === 'obligatorio'} placeholder={regla === 'obligatorio' ? 'Elige el producto' : 'Sin producto'} error={errores.productoId} />
        )}
      </div>
      <CampoTexto etiqueta="Descripción del compromiso" valor={valor.descripcion} onChange={set('descripcion')} requerido multilinea rows={2} maxLength={500} />
      <CampoTexto etiqueta="Observaciones (opcional)" valor={valor.observaciones} onChange={set('observaciones')} multilinea rows={2} maxLength={500} />
      <AvisoPersonas />

      <div className="fld">
        <label>¿Para cuándo?</label>
        <div className="chips" role="radiogroup" aria-label="Forma de indicar la fecha">
          <button type="button" className="chip-sel" aria-pressed={valor.modoFecha === 'fecha'} onClick={() => set('modoFecha')('fecha')}>Fecha exacta</button>
          <button type="button" className="chip-sel" aria-pressed={valor.modoFecha === 'semana'} onClick={() => set('modoFecha')('semana')}>Solo la semana del año</button>
        </div>
      </div>
      {valor.modoFecha === 'fecha' ? (
        <CampoTexto etiqueta="Fecha del compromiso" tipo="date" valor={valor.fecha} onChange={set('fecha')} requerido />
      ) : (
        <div className="form-grid">
          <CampoSelect etiqueta="Año" valor={String(anio)} onChange={(v) => onChange({ ...valor, anio: Number(v), semana: '' })} opciones={[String(anio - 1), String(anio), String(anio + 1)]} placeholder={null} />
          <CampoTexto etiqueta={`Semana (1 a ${semanasDelAnio(anio)})`} tipo="number" min={1} max={semanasDelAnio(anio)} valor={valor.semana} onChange={set('semana')} requerido
            ayuda={semanaValida ? `Del ${formatearFecha(lunesDeSemanaIso(anio, Number(valor.semana)))} al ${formatearFecha(agregarDias(lunesDeSemanaIso(anio, Number(valor.semana)), 6))}. Aparecerá en la agenda desde el lunes.` : `El año ${anio} tiene ${semanasDelAnio(anio)} semanas.`} />
        </div>
      )}
      {conSeguimiento && <CampoTexto etiqueta="Fecha de seguimiento (opcional)" tipo="date" min={hoy} valor={valor.seguimientoFecha} onChange={set('seguimientoFecha')} ayuda="Crea una actividad de seguimiento para revisar este compromiso." />}
    </>
  );
}

// Convierte el estado del formulario en los datos que recibe la acción
export function datosDeCompromiso(v) {
  return {
    tipo: v.tipo, productoId: v.productoId, descripcion: v.descripcion, observaciones: v.observaciones,
    fecha: v.modoFecha === 'fecha' ? v.fecha : '', semana: v.modoFecha === 'semana' ? v.semana : null, anio: v.modoFecha === 'semana' ? v.anio : null,
    seguimientoFecha: v.seguimientoFecha || '',
  };
}
