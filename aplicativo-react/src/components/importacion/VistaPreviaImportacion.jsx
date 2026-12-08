// VistaPreviaImportacion: lo que PASARÍA si se confirma la importación (M7 · SYS-FR-065, 069, 088, 090, 100, 114, 126, 131, 140, 145).
// Muestra el resumen (nuevos, actualizados, omitidos, por resolver y con error), las decisiones que el RTC debe tomar
// y la tabla de filas. Mientras no se decida un caso, se usa el valor por defecto (omitir o conservar lo existente).
//
// PROPS: analisis, decisiones, resumen, onDecidir(id, valor), onDecidirTodos(tipo, valor), onAnio(valor)

import { useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import Insignia from '../ui/Insignia.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import { formatearFecha } from '../../utils/fechas.js';

const CLASE_FILA = { 'Con error': 'fila-error', 'Por resolver': 'fila-resolver', Omitida: 'fila-omitida' };
const COLOR = { Nueva: 'verde', Actualizada: 'morado', Omitida: 'gris', 'Por resolver': 'amarillo', 'Con error': 'rojo' };
const TIPOS_MASIVOS = { clienteExistente: 'Clientes que ya existen', ventaConDiferencias: 'Ventas con diferencias', visitaRepetida: 'Visitas repetidas', ventaRepetida: 'Ventas repetidas' };

export default function VistaPreviaImportacion({ analisis, decisiones, resumen, onDecidir, onDecidirTodos, onAnio }) {
  const [verTodas, setVerTodas] = useState(false);
  const filas = verTodas ? analisis.filas : analisis.filas.slice(0, 100);
  const pendientes = analisis.decisiones.filter((d) => decisiones[d.id] == null);

  return (
    <div>
      <div className="barra-resumen" role="status" aria-label="Resumen de la importación">
        <span className="pill pill-verde">{resumen.nuevos} nuevos</span><span className="pill pill-morado">{resumen.actualizados} actualizados</span><span className="pill pill-gris">{resumen.omitidos} omitidos</span>
        <span className="pill pill-amarillo">{resumen.porResolver} por resolver</span><span className="pill pill-rojo">{resumen.conError} con error</span>
      </div>

      {analisis.preguntarAnio && (
        <div className="decision-card pend">
          <h4>¿De qué año son las semanas del archivo?</h4>
          <p>El archivo no trae fechas que permitan saber el año de la «semana de compromiso». Elígelo para crear esos compromisos.</p>
          <CampoSelect etiqueta="Año" valor="" onChange={(v) => onAnio(Number(v))} opciones={[String(new Date().getFullYear() - 1), String(new Date().getFullYear()), String(new Date().getFullYear() + 1)]} />
        </div>
      )}
      {analisis.anioDetectado && <p className="vc-meta">Año de las semanas, tomado de las fechas del archivo: <strong>{analisis.anioDetectado}</strong>.</p>}

      {(analisis.clientesNuevos > 0 || analisis.productosNuevos > 0 || analisis.gruposNuevos.length > 0 || analisis.zonasNuevas.length > 0) && (
        <div className="banner-info" role="status">
          Se crearán: {analisis.clientesNuevos} cliente(s) activos (sin controles a 3 y 6 meses){analisis.productosNuevos > 0 ? ` · ${analisis.productosNuevos} presentación(es) en el catálogo (unidad inicial según la regla; sin precio)` : ''}
          {analisis.gruposNuevos.length > 0 ? ` · grupos nuevos: ${analisis.gruposNuevos.join(', ')}` : ''}{analisis.zonasNuevas.length > 0 ? ` · zonas nuevas: ${analisis.zonasNuevas.join(', ')}` : ''}.
          Los clientes importados traen tipo de cliente «B2B» y target «Mediano» por defecto: complétalos en cada ficha.
        </div>
      )}
      {analisis.actividadesRTC.length > 0 && (
        <div className="banner-info" role="status">
          {analisis.actividadesRTC.map((x) => <div key={x.fecha}><strong>{x.tipo} · {formatearFecha(x.fecha)}:</strong> «{x.texto}». {x.motivo}{x.yaExiste ? ' (ya existe en tu agenda)' : ''}</div>)}
        </div>
      )}
      {analisis.textosSinFecha > 0 && <div className="banner-warn"><TriangleAlert size={15} /> {analisis.textosSinFecha} texto(s) de resultado no traen fecha y se omiten.</div>}
      {analisis.cambiosUso.length > 0 && <div className="banner-warn"><TriangleAlert size={15} /> {analisis.cambiosUso.length} producto(s) pasan a «En uso» porque el archivo trae ventas de ellos.</div>}
      {analisis.reactivados?.length > 0 && <div className="banner-warn"><TriangleAlert size={15} /> Estos clientes inactivos pasan a «Activo» por una venta: {analisis.reactivados.join(', ')}.</div>}
      {analisis.avisosNombres.length > 0 && <div className="banner-warn"><TriangleAlert size={15} /> Las filas {analisis.avisosNombres.join(', ')} parecen tener nombres de personas en el resultado. Revísalas: son datos personales.</div>}

      {analisis.decisiones.length > 0 && (
        <>
          <h4 style={{ margin: '16px 0 6px' }}>Decisiones ({pendientes.length} sin decidir)</h4>
          <div className="toolbar" style={{ flexWrap: 'wrap', gap: 8 }}>
            {Object.entries(TIPOS_MASIVOS).filter(([t]) => analisis.decisiones.some((d) => d.tipo === t)).map(([tipo, texto]) => {
              const ej = analisis.decisiones.find((d) => d.tipo === tipo);
              return (
                <select key={tipo} aria-label={`Aplicar a todos: ${texto}`} value="" onChange={(e) => e.target.value && onDecidirTodos(tipo, e.target.value)}>
                  <option value="">{texto}: aplicar a todos…</option>{ej.opciones.map((o) => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
                </select>
              );
            })}
          </div>
          {analisis.decisiones.slice(0, 60).map((d) => (
            <div className={`decision-card ${decisiones[d.id] == null ? 'pend' : ''}`} key={d.id}>
              <h4>{d.titulo}</h4><p>{d.descripcion}</p>
              <select aria-label={d.titulo} value={decisiones[d.id] ?? ''} onChange={(e) => onDecidir(d.id, e.target.value)}>
                <option value="">Sin decidir (se usa: {d.opciones.find((o) => o.valor === d.defecto)?.etiqueta ?? 'omitir'})</option>
                {d.opciones.map((o) => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
              </select>
            </div>
          ))}
          {analisis.decisiones.length > 60 && <p className="vc-meta">Se muestran 60 de {analisis.decisiones.length} decisiones; usa «aplicar a todos» para el resto.</p>}
        </>
      )}

      <h4 style={{ margin: '16px 0 6px' }}>Filas del archivo</h4>
      <div className="table-wrap"><table>
        <thead><tr><th>Fila</th><th>Finca</th><th>NIT</th><th>Producto</th><th>Estado</th><th>Detalle</th></tr></thead>
        <tbody>{filas.map((f) => (
          <tr key={f.fila} className={CLASE_FILA[f.estado]}>
            <td>{f.fila}</td><td>{f.finca || <em>vacía</em>}</td><td>{f.nit}</td><td>{f.producto}</td><td><Insignia color={COLOR[f.estado]}>{f.estado}</Insignia></td>
            <td>{[...f.detalle, ...f.avisos].join(' ')}</td>
          </tr>))}</tbody></table></div>
      {analisis.filas.length > 100 && !verTodas && <button type="button" className="link-suave" onClick={() => setVerTodas(true)}>Ver las {analisis.filas.length} filas</button>}
    </div>
  );
}
