// ImportarExportar: importar el Excel del RTC y exportar los datos (M7 · SYS-FR-063 a 070, 079, 088 a 091, 099, 100, 114 a 116, 126, 130, 131, 134, 140, 143, 145, 156, 161).
//   1. Se elige el archivo y se lee SOLO en el dispositivo.   2. Vista previa con resumen y decisiones.   3. Confirmar.
//   - Reimportar el mismo archivo no duplica nada. El historial de importaciones queda registrado.
//   - La importación y la exportación requieren conexión (SYS-FR-079) y quedan en la auditoría.

import { useMemo, useRef, useState } from 'react';
import { Upload, Download, WifiOff, FileSpreadsheet } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useAuth } from '../hooks/useAuth.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import { useAuditoria } from '../hooks/useAuditoria.js';
import { useGuardando } from '../hooks/useGuardando.js';
import Boton from '../components/ui/Boton.jsx';
import Tabla from '../components/ui/Tabla.jsx';
import CampoSelect from '../components/ui/CampoSelect.jsx';
import VistaPreviaImportacion from '../components/importacion/VistaPreviaImportacion.jsx';
import { leerEncabezados, analizarImportacion, resumirImportacion, COLUMNAS } from '../dominio/importacion.js';
import { ENTIDADES, filasFormatoRTC } from '../dominio/exportacion.js';
import { leerArchivoExcel, descargarExcel, descargarCsv } from '../utils/excel.js';
import { formatearFecha } from '../utils/fechas.js';

export default function ImportarExportar() {
  const { estado, a, hoy } = useDatos();
  const { usuario } = useAuth();
  const { enLinea, requiereConexion } = useConexion();
  const mostrarToast = useToast();
  const auditar = useAuditoria();
  const [guardando, protegido] = useGuardando();
  const entrada = useRef(null);
  const [archivo, setArchivo] = useState(null);       // { nombre, filas }
  const [error, setError] = useState('');
  const [decisiones, setDecisiones] = useState({});
  const [anio, setAnio] = useState(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [entidad, setEntidad] = useState('rtc');
  const [formato, setFormato] = useState('xlsx');
  const [resultado, setResultado] = useState(null);

  const analisis = useMemo(() => {
    if (!archivo) return null;
    const ctx = { hoy, nuevoId: () => 'previa' };
    return analizarImportacion(archivo.filas, estado, ctx, { decisiones, anio });
  }, [archivo, estado, decisiones, anio, hoy]);
  const resumen = analisis ? resumirImportacion(analisis, decisiones) : null;

  const leer = async (f) => {
    if (!f) return;
    if (!requiereConexion('Importar un Excel')) return;
    setError(''); setResultado(null); setDecisiones({}); setAnio(null);
    if (!/\.(xlsx|xls|csv)$/i.test(f.name)) { setError('El archivo debe ser Excel (.xlsx o .xls) o CSV.'); return; }
    try {
      const crudas = await leerArchivoExcel(f);
      const l = leerEncabezados(crudas);
      if (!l.ok) { setError(l.error); setArchivo(null); return; }
      setArchivo({ nombre: f.name, filas: l.filas });
    } catch { setError('No se pudo leer el archivo. Revisa que no esté dañado ni protegido con contraseña.'); setArchivo(null); }
  };

  const confirmar = protegido(() => {
    if (!requiereConexion('Confirmar la importación')) return;
    const r = a.importarExcel({ analisis, decisiones, archivo: archivo.nombre });
    if (!r.ok) { mostrarToast.error(r.error); return; }
    auditar('Importación de Excel', archivo.nombre);
    setResultado(r.dato); setArchivo(null); setDecisiones({});
    mostrarToast.exito('Importación confirmada');
  });

  const exportar = () => {
    if (!requiereConexion('Exportar')) return;
    const nombre = `agrodata-${entidad === 'rtc' ? 'excel-rtc' : entidad}-${hoy}`;
    let filas;
    if (entidad === 'rtc') filas = filasFormatoRTC(estado, usuario.nombre);
    else if (entidad === 'todo') { descargarExcel(Object.values(ENTIDADES).map((e) => ({ nombre: e.texto, filas: e.filas(estado) })), nombre); auditar('Exportación', 'Todos los datos en Excel'); mostrarToast.exito('Excel descargado'); return; }
    else filas = ENTIDADES[entidad].filas(estado);
    formato === 'csv' ? descargarCsv(filas, nombre) : descargarExcel([{ nombre: entidad === 'rtc' ? 'Clientes' : ENTIDADES[entidad].texto, filas }], nombre);
    auditar('Exportación', `${entidad === 'rtc' ? 'Formato Excel del RTC' : ENTIDADES[entidad].texto} (${formato})`);
    mostrarToast.exito('Archivo descargado');
  };

  if (!enLinea) return (<>
    <div className="page-head"><div><h2>Importar / Exportar</h2></div></div>
    <div className="card"><p style={{ display: 'flex', gap: 8, alignItems: 'center' }}><WifiOff size={18} /> Importar y exportar requieren conexión a internet. Conéctate e inténtalo de nuevo.</p></div>
  </>);

  return (
    <>
      <div className="page-head"><div><h2>Importar / Exportar</h2><div className="subtitle">Trae tu Excel o descarga tus datos</div></div></div>

      <div className="card">
        <h3>Importar el Excel del RTC</h3>
        <div className="paso-importar"><b>1</b> Elige tu archivo</div>
        <div className={`dropzone ${arrastrando ? 'activa' : ''}`} onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }} onDragLeave={() => setArrastrando(false)}
          onDrop={(e) => { e.preventDefault(); setArrastrando(false); leer(e.dataTransfer.files?.[0]); }}>
          <FileSpreadsheet size={28} aria-hidden="true" />
          <p>Arrastra aquí tu Excel o</p>
          <Boton icono={Upload} onClick={() => entrada.current?.click()}>Elegir archivo</Boton>
          <input ref={entrada} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => { leer(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <p className="vc-meta" style={{ marginTop: 8 }}>
          Columnas que se leen: {Object.entries(COLUMNAS).map(([k, n]) => n[0]).join(', ')}. Los encabezados no distinguen mayúsculas, tildes ni espacios sobrantes.
          La columna de compromisos puede llamarse {COLUMNAS.semanaCompromiso.join(', ')}. El archivo se lee solo en tu dispositivo hasta que confirmes.
        </p>
        {error && <div className="form-error" role="alert" style={{ marginTop: 10 }}>{error}</div>}

        {resultado && (
          <div className="form-ok" role="status" style={{ marginTop: 12 }}>
            Importación confirmada: {resultado.conteos.clientes} cliente(s), {resultado.conteos.ventas} venta(s), {resultado.conteos.visitas} visita(s), {resultado.conteos.compromisos} compromiso(s), {resultado.conteos.oportunidades} oportunidad(es)
            y {resultado.conteos.productos} producto(s) nuevos. Quedó {resultado.resumen.omitidos} omitido(s) y {resultado.resumen.porResolver} por resolver.
          </div>
        )}

        {archivo && analisis && (
          <>
            <div className="paso-importar" style={{ marginTop: 18 }}><b>2</b> Revisa la vista previa de «{archivo.nombre}» ({archivo.filas.length} filas)</div>
            <VistaPreviaImportacion analisis={analisis} decisiones={decisiones} resumen={resumen}
              onDecidir={(id, v) => setDecisiones((d) => { const { [id]: _x, ...resto } = d; return v ? { ...resto, [id]: v } : resto; })}
              onDecidirTodos={(tipo, v) => setDecisiones((d) => ({ ...d, ...Object.fromEntries(analisis.decisiones.filter((x) => x.tipo === tipo).map((x) => [x.id, v])) }))}
              onAnio={setAnio} />
            <div className="paso-importar" style={{ marginTop: 18 }}><b>3</b> Confirma</div>
            <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
              <Boton cargando={guardando} onClick={confirmar} disabled={resumen.nuevos + resumen.actualizados === 0}>Confirmar importación</Boton>
              <Boton variante="contorno" onClick={() => { setArchivo(null); setDecisiones({}); }}>Cancelar</Boton>
            </div>
            {resumen.nuevos + resumen.actualizados === 0 && <p className="vc-meta">No hay nada nuevo para importar con las decisiones actuales.</p>}
          </>
        )}
      </div>

      <div className="card">
        <h3>Exportar</h3>
        <div className="form-grid">
          <CampoSelect etiqueta="¿Qué quieres descargar?" valor={entidad} onChange={setEntidad} placeholder={null} opciones={[{ valor: 'rtc', texto: 'Formato del Excel del RTC (se puede volver a importar)' }, ...Object.entries(ENTIDADES).map(([k, e]) => ({ valor: k, texto: e.texto })), { valor: 'todo', texto: 'Todo en un Excel (una hoja por tema)' }]} />
          {entidad !== 'todo' && <CampoSelect etiqueta="Formato" valor={formato} onChange={setFormato} placeholder={null} opciones={[{ valor: 'xlsx', texto: 'Excel (.xlsx)' }, { valor: 'csv', texto: 'CSV' }]} />}
        </div>
        <p className="vc-meta">No se exportan clientes ni prospectos anonimizados; sus ventas salen como «Anonimizado». Las ventas anuladas salen con la marca «anulada» y no van en el formato del Excel del RTC.</p>
        <Boton icono={Download} onClick={exportar}>Descargar</Boton>
      </div>

      <div className="card">
        <h3>Historial de importaciones</h3>
        <Tabla etiqueta="Importaciones" filas={estado.importaciones} mensajeVacio="Todavía no has importado archivos." columnas={[
          { clave: 'fecha', titulo: 'Fecha', render: (i) => formatearFecha(i.fecha) }, { clave: 'archivo', titulo: 'Archivo' }, { clave: 'nuevos', titulo: 'Nuevos' },
          { clave: 'actualizados', titulo: 'Actualizados' }, { clave: 'omitidos', titulo: 'Omitidos' }, { clave: 'porResolver', titulo: 'Por resolver' }, { clave: 'errores', titulo: 'Con error' }, { clave: 'estado', titulo: 'Estado' },
        ]} />
      </div>
    </>
  );
}
