// DocumentosCliente: documentos del cliente por TIPO (M2 · SYS-FR-014 a 019, 119, 141; SYS-SEC-012, 020).
//   - Un documento por tipo y por cliente; subir otro del mismo tipo lo reemplaza. Se puede eliminar.
//   - Catálogo de tipos del RTC (se pueden agregar tipos nuevos).
//   - PDF, JPG o PNG de hasta 5 MB; las imágenes se comprimen en el dispositivo antes de guardarse.
//   - El nombre del archivo se reemplaza por «Documento N» y hay una nota opcional de hasta 255 caracteres.
//   - Subir, ver, descargar y eliminar requieren conexión (el archivo vive en almacenamiento privado) y quedan en la auditoría.
//   - Si el archivo ya no está, se avisa para subirlo de nuevo (SYS-FR-119).

import { useRef, useState } from 'react';
import { Upload, Eye, Download, Trash2, Plus, FileWarning } from 'lucide-react';
import Boton from '../ui/Boton.jsx';
import Insignia from '../ui/Insignia.jsx';
import Modal from '../ui/Modal.jsx';
import CampoTexto from '../ui/CampoTexto.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useConexion } from '../../hooks/useConexion.js';
import { useToast } from '../../hooks/useToast.js';
import { useAuditoria } from '../../hooks/useAuditoria.js';
import { guardarArchivo, leerArchivo, borrarArchivo } from '../../utils/almacenLocal.js';
import { crearPdfEjemplo } from '../../utils/documentoEjemplo.js';
import { FORMATOS_DOCUMENTO, TAMANO_MAXIMO_DOCUMENTO_MB } from '../../data/catalogos.js';
import { formatearFecha } from '../../utils/fechas.js';

// Reduce las fotos: lado mayor de 1600 px y JPEG al 70 % (SW-DC-007). Los PDF no se tocan.
async function comprimir(archivo) {
  if (!archivo.type.startsWith('image/')) return archivo;
  try {
    const bmp = await createImageBitmap(archivo);
    const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(bmp.width * escala); lienzo.height = Math.round(bmp.height * escala);
    lienzo.getContext('2d').drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
    const blob = await new Promise((r) => lienzo.toBlob(r, 'image/jpeg', 0.7));
    return blob && blob.size < archivo.size ? blob : archivo;
  } catch { return archivo; }
}

export default function DocumentosCliente({ cliente }) {
  const { estado, a } = useDatos();
  const { requiereConexion } = useConexion();
  const mostrarToast = useToast();
  const auditar = useAuditoria();
  const entrada = useRef(null);
  const [tipoElegido, setTipoElegido] = useState(null);
  const [nuevoTipo, setNuevoTipo] = useState(null);
  const [nota, setNota] = useState('');
  const [errorTipo, setErrorTipo] = useState('');
  const [procesando, setProcesando] = useState(false);

  const tipos = estado.catalogos.tiposDocumento;
  const docs = estado.documentos.filter((d) => d.clienteId === cliente.id);

  const elegirArchivo = (tipo) => { if (!requiereConexion('Subir documentos')) return; setTipoElegido(tipo); entrada.current?.click(); };

  const alSeleccionar = async (e) => {
    const archivo = e.target.files?.[0]; e.target.value = '';
    if (!archivo || !tipoElegido) return;
    if (!FORMATOS_DOCUMENTO[archivo.type]) { mostrarToast.error('Formato no permitido. Sube un PDF, JPG o PNG.'); return; }
    if (archivo.size > TAMANO_MAXIMO_DOCUMENTO_MB * 1024 * 1024) { mostrarToast.error(`El archivo pesa más de ${TAMANO_MAXIMO_DOCUMENTO_MB} MB. Reduce su tamaño e inténtalo de nuevo.`); return; }
    setProcesando(true);
    try {
      const archivoFinal = await comprimir(archivo);
      const archivoId = crypto.randomUUID();
      await guardarArchivo(archivoId, archivoFinal);
      const r = a.guardarDocumento({ clienteId: cliente.id, tipoDocumentoId: tipoElegido.id, formato: FORMATOS_DOCUMENTO[archivo.type], tamano: archivoFinal.size, archivoId });
      if (r.ok) {
        if (r.dato.archivoAnterior) await borrarArchivo(r.dato.archivoAnterior);
        auditar('Carga de documento', `Documento de tipo ${tipoElegido.nombre}`);
        mostrarToast.exito(`${tipoElegido.nombre} guardado${r.dato.archivoAnterior ? ' (reemplazó al anterior)' : ''}`);
      }
    } finally { setProcesando(false); }
  };

  // Los documentos de ejemplo de la demostración no tienen archivo real: se genera un PDF de muestra
  const obtener = async (d) => {
    if (d.archivoId) { const blob = await leerArchivo(d.archivoId); if (!blob) return null; return blob; }
    return crearPdfEjemplo(`Documento de ejemplo: ${d.nota}`, ['', 'Este es un PDF de ejemplo para la demostracion.', `Cliente: ${cliente.nombre}`]);
  };
  const abrir = async (d, descargar) => {
    if (!requiereConexion(descargar ? 'Descargar documentos' : 'Ver documentos')) return;
    const blob = await obtener(d);
    if (!blob) { mostrarToast.error('No se encontró el archivo de este documento. Súbelo de nuevo.'); return; }
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a'); enlace.href = url;
    if (descargar) enlace.download = `${d.nombre}.${d.formato.toLowerCase()}`; else enlace.target = '_blank';
    enlace.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    auditar(descargar ? 'Descarga de documento' : 'Descarga de documento', `${descargar ? 'Descarga' : 'Vista'} de documento tipo ${tipos.find((t) => t.id === d.tipoDocumentoId)?.nombre}`);
  };
  const eliminar = async (d) => {
    if (!requiereConexion('Eliminar documentos')) return;
    if (!window.confirm('¿Eliminar este documento? No se puede deshacer.')) return;
    const r = a.eliminarDocumento({ id: d.id });
    if (r.ok) { if (r.dato.archivoAnterior) await borrarArchivo(r.dato.archivoAnterior); auditar('Eliminación de documento', `Documento tipo ${tipos.find((t) => t.id === d.tipoDocumentoId)?.nombre}`); mostrarToast('Documento eliminado'); }
  };
  const agregarTipo = () => {
    const r = a.agregarCatalogo({ lista: 'tipoDocumento', nombre: nuevoTipo });
    if (!r.ok) { setErrorTipo(r.error); return; }
    setNuevoTipo(null); setErrorTipo(''); mostrarToast.exito('Tipo de documento agregado');
  };

  return (
    <div>
      <input ref={entrada} type="file" accept="application/pdf,image/jpeg,image/png" hidden onChange={alSeleccionar} />
      <div className="docs-grid">
        {tipos.map((t) => {
          const d = docs.find((x) => x.tipoDocumentoId === t.id);
          if (!d) return (
            <div className="doc-fila falta" key={t.id}>
              <span><strong>{t.nombre}</strong> · sin cargar</span>
              <Boton tamano="sm" variante="contorno" icono={Upload} disabled={procesando} onClick={() => elegirArchivo(t)}>Subir</Boton>
            </div>
          );
          return (
            <div className="doc-fila" key={t.id}>
              <div>
                <strong>{t.nombre}</strong> <Insignia color="verde">Cargado</Insignia>
                <div className="vc-meta">{d.nombre} · {d.formato} · {(d.tamano / 1024).toFixed(0)} KB · {formatearFecha(d.fechaCarga)}</div>
                {d.archivoId && <ArchivoPerdido id={d.archivoId} />}
                {d.nota && <div className="vc-meta">Nota: {d.nota}</div>}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Boton tamano="sm" variante="contorno" icono={Eye} onClick={() => abrir(d, false)}>Ver</Boton>
                <Boton tamano="sm" variante="contorno" icono={Download} onClick={() => abrir(d, true)}>Descargar</Boton>
                <Boton tamano="sm" variante="contorno" icono={Upload} onClick={() => elegirArchivo(t)}>Reemplazar</Boton>
                <Boton tamano="sm" variante="contorno" onClick={() => { setNota(d.nota ?? ''); setTipoElegido({ ...t, editarNota: d }); }}>Nota</Boton>
                <Boton tamano="sm" variante="peligro" icono={Trash2} onClick={() => eliminar(d)} aria-label={`Eliminar ${t.nombre}`} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="vc-meta" style={{ marginTop: 10 }}>PDF, JPG o PNG de hasta {TAMANO_MAXIMO_DOCUMENTO_MB} MB. Las fotos se comprimen antes de guardarse. Solo sube documentos con la autorización del titular.</p>
      <Boton tamano="sm" variante="contorno" icono={Plus} onClick={() => setNuevoTipo('')}>Agregar tipo de documento</Boton>

      {nuevoTipo !== null && (
        <Modal titulo="Nuevo tipo de documento" onCerrar={() => { setNuevoTipo(null); setErrorTipo(''); }} tamano="sm">
          <CampoTexto etiqueta="Nombre del tipo" valor={nuevoTipo} onChange={setNuevoTipo} error={errorTipo} maxLength={80} />
          <div className="form-actions"><Boton variante="contorno" onClick={() => setNuevoTipo(null)}>Cancelar</Boton><Boton onClick={agregarTipo}>Agregar</Boton></div>
        </Modal>
      )}
      {tipoElegido?.editarNota && (
        <Modal titulo="Nota del documento" onCerrar={() => setTipoElegido(null)} tamano="sm">
          <CampoTexto etiqueta="Nota (opcional, máximo 255 caracteres)" valor={nota} onChange={setNota} multilinea rows={3} maxLength={255} />
          <div className="form-actions"><Boton variante="contorno" onClick={() => setTipoElegido(null)}>Cancelar</Boton>
            <Boton onClick={() => { a.editarNotaDocumento({ id: tipoElegido.editarNota.id, nota }); setTipoElegido(null); mostrarToast.exito('Nota guardada'); }}>Guardar</Boton></div>
        </Modal>
      )}
    </div>
  );
}

// SYS-FR-119: avisa si el archivo de un documento ya no existe en el almacenamiento
function ArchivoPerdido({ id }) {
  const [perdido, setPerdido] = useState(null);
  if (perdido === null) { leerArchivo(id).then((b) => setPerdido(!b)); return null; }
  return perdido ? <div className="vc-meta" style={{ color: 'var(--rojo, #b42318)', display: 'flex', gap: 5, alignItems: 'center' }}><FileWarning size={13} /> No se encontró el archivo: súbelo de nuevo.</div> : null;
}
