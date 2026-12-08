// FormularioCliente: crear o editar un cliente (M2 · SYS-FR-008, 009, 012, 135, 146, 021).
//
// PROPS: cliente (para editar; sin él, crea), prospecto (datos previos al convertir), onCerrar, onGuardado(cliente)
//
// Reglas que cumple:
//   - Obligatorios: finca/nombre, NIT, zona, departamento, municipio, tipo de cliente y target.
//   - NIT sin dígito de verificación; el DV va en su campo y es obligatorio en empresas y opcional en personas naturales.
//   - Las listas se ELIGEN (zona, grupo, unidad de negocio, cultivo…) y se puede agregar un valor nuevo una sola vez.
//   - Al elegir el municipio se propone la zona que el RTC ya le asignó (SYS-FR-146).
//   - NO hay casilla de «autoriza datos»: el RTC lo declara una vez al registrarse; la autorización de cada cliente
//     es un documento y se muestra como indicador en la ficha (SYS-FR-136).

import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Boton from '../ui/Boton.jsx';
import CampoTexto from '../ui/CampoTexto.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import SelectConAgregar from '../ui/SelectConAgregar.jsx';
import AvisoPersonas from '../ui/AvisoPersonas.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useGuardando } from '../../hooks/useGuardando.js';
import { useToast } from '../../hooks/useToast.js';
import { TIPOS_CLIENTE, TARGETS, ESTADOS_CLIENTE, TIPOS_PERSONA } from '../../data/catalogos.js';
import { NOMBRES_DEPARTAMENTOS, municipiosDe } from '../../data/divipola.js';
import { calcularDV } from '../../utils/texto.js';
import { crearPdfEjemplo } from '../../utils/documentoEjemplo.js';

export function descargarPlantillaAutorizacion() {
  const blob = crearPdfEjemplo('Autorizacion de tratamiento de datos personales', [
    '', 'Yo, ______________________, identificado(a) con documento ______________,', 'autorizo al representante tecnico comercial ______________________',
    'para tratar mis datos personales con fines comerciales, conforme a la Ley 1581 de 2012.', '', 'Firma: ______________________     Fecha: ____ / ____ / ________',
  ]);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'plantilla-autorizacion-datos.pdf'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function FormularioCliente({ cliente = null, prospecto = null, onCerrar, onGuardado, fechaConversion = null }) {
  const { estado, a } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const editando = Boolean(cliente);
  const origen = cliente ?? (prospecto ? { nombre: prospecto.nombre, nit: prospecto.nit, dv: prospecto.dv, departamento: prospecto.departamento, municipio: prospecto.municipio, tipoPersona: 'Empresa' } : {});

  const [f, setF] = useState({
    nombre: origen.nombre ?? '', nit: origen.nit ?? '', dv: origen.dv ?? '', tipoPersona: origen.tipoPersona ?? 'Empresa',
    grupo: origen.grupo ?? 'Independiente', zona: origen.zona ?? '', departamento: origen.departamento ?? '', municipio: origen.municipio ?? '',
    unidadNegocio: origen.unidadNegocio ?? '', tipoCliente: origen.tipoCliente ?? '', target: origen.target ?? '', estado: origen.estado ?? 'Nuevo',
    cultivos: origen.cultivos ?? [], contactoGenerico: origen.contactoGenerico ?? '', nombreContacto: origen.nombreContacto ?? '', telefonoContacto: origen.telefonoContacto ?? '',
  });
  const [errores, setErrores] = useState({});
  const set = (campo) => (valor) => { setF((p) => ({ ...p, [campo]: valor })); setErrores((e) => ({ ...e, [campo]: undefined })); };
  const cat = estado.catalogos;
  const esEmpresa = f.tipoPersona !== 'Persona natural';
  const municipios = useMemo(() => (f.departamento ? municipiosDe(f.departamento) : []), [f.departamento]);
  const dvSugerido = f.nit && esEmpresa ? calcularDV(f.nit) : null;

  const elegirMunicipio = (m) => {
    const zonaAsignada = cat.zonaPorMunicipio[`${f.departamento}|${m}`];
    setF((p) => ({ ...p, municipio: m, zona: zonaAsignada && !p.zona ? zonaAsignada : zonaAsignada ?? p.zona }));
    setErrores((e) => ({ ...e, municipio: undefined }));
  };
  const alternarCultivo = (c) => set('cultivos')(f.cultivos.includes(c) ? f.cultivos.filter((x) => x !== c) : [...f.cultivos, c]);

  const guardar = protegido(async (e) => {
    e.preventDefault();
    const r = prospecto ? a.convertirProspecto({ id: prospecto.id, datos: f, fechaConversion }) : editando ? a.editarCliente({ id: cliente.id, ...f }) : a.crearCliente(f);
    if (!r.ok) { setErrores(r.errores ?? {}); if (!r.errores) mostrarToast.error(r.error); return; }
    mostrarToast.exito(prospecto ? 'Prospecto convertido en cliente' : editando ? 'Cliente actualizado' : 'Cliente creado');
    onGuardado?.(r.dato ?? cliente);
    onCerrar();
  });

  return (
    <Modal titulo={prospecto ? `Convertir «${prospecto.nombre}» en cliente` : editando ? 'Editar cliente' : 'Nuevo cliente'} onCerrar={onCerrar} tamano="lg">
      <form onSubmit={guardar} noValidate>
        {prospecto && <div className="banner-info">Completa los datos obligatorios que le faltan al prospecto. Sus contactos, seguimientos y visitas se conservan.</div>}
        <div className="form-section">Datos del cliente</div>
        <div className="form-grid">
          <CampoSelect etiqueta="Tipo de persona" valor={f.tipoPersona} onChange={set('tipoPersona')} opciones={TIPOS_PERSONA} placeholder={null} />
          <CampoTexto etiqueta={esEmpresa ? 'Finca o nombre de la empresa' : 'Finca o nombre de la persona'} valor={f.nombre} onChange={set('nombre')} requerido error={errores.nombre} maxLength={150} />
          <CampoTexto etiqueta={esEmpresa ? 'NIT (sin DV)' : 'Cédula / NIT (sin DV)'} valor={f.nit} onChange={set('nit')} requerido error={errores.nit} inputMode="numeric" placeholder="900123456" />
          <CampoTexto etiqueta={esEmpresa ? 'DV (dígito de verificación)' : 'DV (opcional)'} valor={f.dv} onChange={set('dv')} requerido={esEmpresa} error={errores.dv} maxLength={1} inputMode="numeric"
            ayuda={dvSugerido ? `Para ese NIT el DV es ${dvSugerido}.` : ''} />
        </div>

        <div className="form-section">Ubicación comercial</div>
        <div className="form-grid">
          <CampoSelect etiqueta="Departamento" valor={f.departamento} onChange={(v) => { setF((p) => ({ ...p, departamento: v, municipio: '' })); setErrores((e) => ({ ...e, departamento: undefined })); }} opciones={NOMBRES_DEPARTAMENTOS} requerido error={errores.departamento} />
          <CampoSelect etiqueta="Municipio" valor={f.municipio} onChange={elegirMunicipio} opciones={municipios} requerido error={errores.municipio} disabled={!f.departamento}
            ayuda={!f.departamento ? 'Primero elige el departamento.' : ''} />
          <SelectConAgregar etiqueta="Zona" valor={f.zona} onChange={set('zona')} opciones={cat.zonas} requerido error={errores.zona}
            onAgregar={(n) => a.agregarCatalogo({ lista: 'zona', nombre: n })} ayuda="Se propone la zona asignada al municipio." />
          <SelectConAgregar etiqueta="Grupo" valor={f.grupo} onChange={set('grupo')} opciones={cat.grupos} placeholder="Independiente" onAgregar={(n) => a.agregarCatalogo({ lista: 'grupo', nombre: n })} />
        </div>

        <div className="form-section">Clasificación</div>
        <div className="form-grid">
          <CampoSelect etiqueta="Tipo de cliente" valor={f.tipoCliente} onChange={set('tipoCliente')} opciones={TIPOS_CLIENTE} requerido error={errores.tipoCliente} />
          <CampoSelect etiqueta="Target" valor={f.target} onChange={set('target')} opciones={TARGETS} requerido error={errores.target} />
          <SelectConAgregar etiqueta="Unidad de negocio" valor={f.unidadNegocio} onChange={set('unidadNegocio')} opciones={cat.unidadesNegocio} onAgregar={(n) => a.agregarCatalogo({ lista: 'unidadNegocio', nombre: n })} />
          <CampoSelect etiqueta="Estado" valor={f.estado} onChange={set('estado')} opciones={ESTADOS_CLIENTE} placeholder={null}
            ayuda="Pasa a «Activo» solo con la primera venta o visita realizada." />
        </div>
        <div className="fld">
          <label>Tipo de cultivo</label>
          <div className="chips" role="group" aria-label="Tipos de cultivo">
            {cat.tiposCultivo.map((c) => <button key={c} type="button" className="chip-sel" aria-pressed={f.cultivos.includes(c)} onClick={() => alternarCultivo(c)}>{c}</button>)}
          </div>
        </div>

        <div className="form-section">Contacto (opcional)</div>
        <div className="form-grid">
          <CampoTexto etiqueta="Contacto genérico de la empresa (teléfono o correo)" valor={f.contactoGenerico} onChange={set('contactoGenerico')} placeholder="ventas@empresa.com" />
          <CampoTexto etiqueta="Persona de contacto" valor={f.nombreContacto} onChange={set('nombreContacto')} />
          <CampoTexto etiqueta="Teléfono de la persona de contacto" valor={f.telefonoContacto} onChange={set('telefonoContacto')} tipo="tel" />
        </div>
        <AvisoPersonas>Los datos de personas son datos personales: guárdalos solo si el titular lo autorizó. No los escribas en notas ni descripciones.</AvisoPersonas>
        <p className="vc-meta" style={{ marginTop: 10 }}>
          La autorización de este cliente se sube como documento en su ficha. <button type="button" className="link-suave" style={{ opacity: 1 }} onClick={descargarPlantillaAutorizacion}><Download size={12} /> Descargar la plantilla de autorización</button>
        </p>

        <div className="form-actions">
          <Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={guardando}>{prospecto ? 'Convertir en cliente' : editando ? 'Guardar cambios' : 'Crear cliente'}</Boton>
        </div>
      </form>
    </Modal>
  );
}
