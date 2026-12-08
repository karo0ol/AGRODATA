// Reglas de clientes y prospectos (M2 · SYS-FR-008, 012, 021, 023, 086, 135, 158, 159).

import { calcularDV, llaveCliente, normalizarFinca, normalizarNIT, normalizarTexto, nitTieneFormatoValido } from '../utils/texto.js';

// ¿Ya existe otro cliente con ese NIT + finca? (SYS-FR-086). Los anonimizados no cuentan (SYS-FR-152).
export function buscarClienteDuplicado(clientes, nit, finca, idExcluido = null) {
  const llave = llaveCliente(nit, finca);
  return clientes.find((c) => c.id !== idExcluido && !c.anonimizadoEn && llaveCliente(c.nit, c.nombre) === llave) ?? null;
}

// Clientes que ya tienen ese NIT (una finca distinta se permite)
export const clientesConNit = (clientes, nit) =>
  clientes.filter((c) => !c.anonimizadoEn && normalizarNIT(c.nit) === normalizarNIT(nit));

// Valida los datos de la ficha del cliente. Devuelve { campo: 'mensaje' } (vacío = todo bien).
export function validarCliente(datos, estado, idActual = null) {
  const e = {};
  const esEmpresa = datos.tipoPersona !== 'Persona natural';

  if (!String(datos.nombre ?? '').trim()) e.nombre = 'Escribe la finca o el nombre de la empresa.';

  const nit = String(datos.nit ?? '').trim();
  if (!nit) e.nit = esEmpresa ? 'Escribe el NIT de la empresa.' : 'Escribe la cédula de la persona natural.';
  else if (!nitTieneFormatoValido(nit)) e.nit = 'El NIT debe tener solo números (entre 6 y 11 dígitos), sin dígito de verificación.';

  // El DV es obligatorio en las empresas y opcional en las personas naturales (SYS-FR-008 y 135)
  const dv = String(datos.dv ?? '').trim();
  if (esEmpresa && !dv && !e.nit) e.dv = 'Escribe el dígito de verificación (DV) del NIT.';
  if (dv && !e.nit) {
    if (!/^\d$/.test(dv)) e.dv = 'El DV es un solo número (0 a 9).';
    else if (esEmpresa && calcularDV(nit) !== dv) e.dv = `El DV no coincide con el NIT. Para ese NIT debería ser ${calcularDV(nit)}.`;
  }

  if (!datos.zona) e.zona = 'Elige la zona.';
  if (!datos.departamento) e.departamento = 'Elige el departamento.';
  if (!datos.municipio) e.municipio = 'Elige el municipio.';
  if (!datos.tipoCliente) e.tipoCliente = 'Elige el tipo de cliente (B2B o B2C).';
  if (!datos.target) e.target = 'Elige el target (grande, mediano o pequeño).';

  if (!e.nombre && !e.nit) {
    const repetido = buscarClienteDuplicado(estado.clientes, nit, datos.nombre, idActual);
    if (repetido) e.nombre = 'Ya existe un cliente con ese NIT y esa misma finca. Cambia la finca o revisa el NIT.';
  }
  return e;
}

// Prospecto duplicado (SYS-FR-023): mismo NIT si lo tiene o, si no, mismo nombre y municipio
export function buscarProspectoDuplicado(prospectos, { nit, nombre, municipio }, idExcluido = null) {
  const nitNorm = normalizarNIT(nit);
  return prospectos.find((p) => {
    if (p.id === idExcluido || p.anonimizadoEn) return false;
    if (nitNorm && normalizarNIT(p.nit) === nitNorm) return true;
    if (!nitNorm && !normalizarNIT(p.nit)) {
      return normalizarTexto(p.nombre) === normalizarTexto(nombre) && normalizarTexto(p.municipio) === normalizarTexto(municipio);
    }
    return false;
  }) ?? null;
}

export const fincaNormalizada = normalizarFinca;
