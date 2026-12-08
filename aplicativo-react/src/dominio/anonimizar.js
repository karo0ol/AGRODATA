// Anonimización a solicitud del titular (M2 · SYS-FR-122, 152, 154; SYS-SEC-017).
//
// Se eliminan los datos personales del cliente o prospecto, se vacían los textos libres asociados
// (conservando fechas, estados y tipos) y se borran sus documentos y su historial de conflictos.
// Las VENTAS se conservan como información estadística, sin identificar al titular.
// Un registro anonimizado se excluye de la unicidad NIT+finca y de la detección de duplicados,
// así que puede haber varios a la vez.

import { recalcularDerivados } from './seguimiento.js';

export function anonimizarCliente(estado, clienteId, hoy) {
  const archivosEliminados = estado.documentos.filter((d) => d.clienteId === clienteId && d.archivoId).map((d) => d.archivoId);
  const nuevo = {
    ...estado,
    clientes: estado.clientes.map((c) =>
      c.id !== clienteId
        ? c
        : {
            id: c.id,
            nombre: '',
            nit: '',
            dv: '',
            tipoPersona: c.tipoPersona,
            contactoGenerico: '',
            nombreContacto: '',
            telefonoContacto: '',
            grupo: 'Independiente',
            target: c.target,
            numeroExcel: null,
            departamento: c.departamento,   // la ubicación general no identifica al titular
            municipio: c.municipio,
            zona: c.zona,
            unidadNegocio: c.unidadNegocio,
            tipoCliente: c.tipoCliente,
            estado: 'Inactivo',
            cultivos: [],
            frecuenciaAjustada: null,
            patronCompra: c.patronCompra,
            latitud: null,
            longitud: null,
            fechaCapturaUbicacion: null,
            fechaRegistro: c.fechaRegistro,
            actualizadoEn: c.actualizadoEn,
            version: (c.version ?? 1) + 1,
            anonimizadoEn: hoy,
            posibleDuplicadoDe: null,
          },
    ),
    documentos: estado.documentos.filter((d) => d.clienteId !== clienteId),
    actividades: estado.actividades.map((a) => (a.clienteId === clienteId ? { ...a, notas: '', objetivo: '' } : a)),
    compromisos: estado.compromisos.map((k) => (k.clienteId === clienteId ? { ...k, descripcion: '', observaciones: '' } : k)),
    conflictos: estado.conflictos.filter((x) => x.registroId !== clienteId),
  };
  nuevo.derivados = recalcularDerivados(nuevo, hoy);
  return { estado: nuevo, archivosEliminados };
}

export function anonimizarProspecto(estado, prospectoId, hoy) {
  return {
    estado: {
      ...estado,
      prospectos: estado.prospectos.map((p) =>
        p.id !== prospectoId
          ? p
          : {
              id: p.id,
              nombre: '',
              nit: '',
              dv: '',
              telefono: '',
              correo: '',
              direccion: '',
              departamento: p.departamento,
              municipio: p.municipio,
              latitud: null,
              longitud: null,
              modeloNegocio: p.modeloNegocio,
              sector: p.sector,
              contactos: [],
              seguimientos: (p.seguimientos ?? []).map((s) => ({ ...s, notas: '' })),
              clienteId: p.clienteId ?? null,
              fechaConversion: p.fechaConversion ?? null,
              fechaRegistro: p.fechaRegistro,
              actualizadoEn: p.actualizadoEn,
              version: (p.version ?? 1) + 1,
              anonimizadoEn: hoy,
            },
      ),
      actividades: estado.actividades.map((a) => (a.prospectoId === prospectoId ? { ...a, notas: '', objetivo: '' } : a)),
      conflictos: estado.conflictos.filter((x) => x.registroId !== prospectoId),
    },
    archivosEliminados: [],
  };
}

// SYS-FR-154: tras restaurar una copia de seguridad se vuelven a aplicar las anonimizaciones guardadas
// en el registro de anonimizaciones (que vive FUERA de la base de datos que se restaura).
export function reaplicarAnonimizaciones(estado, registro, hoy) {
  let actual = estado;
  let aplicadas = 0;
  const archivos = [];
  for (const r of registro) {
    if (r.tipo === 'cliente') {
      const c = actual.clientes.find((x) => x.id === r.id);
      if (c && !c.anonimizadoEn) {
        const res = anonimizarCliente(actual, r.id, r.fecha || hoy);
        actual = res.estado;
        archivos.push(...res.archivosEliminados);
        aplicadas += 1;
      }
    } else {
      const p = actual.prospectos.find((x) => x.id === r.id);
      if (p && !p.anonimizadoEn) {
        actual = anonimizarProspecto(actual, r.id, r.fecha || hoy).estado;
        aplicadas += 1;
      }
    }
  }
  return { estado: actual, aplicadas, archivosEliminados: archivos };
}
