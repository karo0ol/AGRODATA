// Utilidades de texto: normalización para comparar sin tildes ni mayúsculas, NIT, dígito de
// verificación (DV) y detección de posibles nombres de persona (SYS-SEC-021).

// Quita tildes, pasa a minúscula y junta espacios: "  Finca  Él Rosal " -> "finca el rosal"
export function normalizarTexto(texto = '') {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

// Finca normalizada (SYS-FR-066): sin tildes, en MAYÚSCULAS y sin espacios sobrantes
export const normalizarFinca = (texto = '') => normalizarTexto(texto).toUpperCase();

// Encabezado normalizado del Excel (SYS-FR-064): sin espacios sobrantes, en mayúsculas y sin tildes
export const normalizarEncabezado = normalizarFinca;

// "900.123.456-7" -> "900123456" (sin puntos, guiones ni DV). Si llega sin guion no hay forma
// de saber cuál es el DV, así que solo se limpian los separadores.
export function normalizarNIT(nit = '') {
  return String(nit ?? '').split('-')[0].replace(/\D/g, '');
}

// Digito de verificación del NIT según el algoritmo de la DIAN (módulo 11)
const PESOS_DV = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
export function calcularDV(nit) {
  const digitos = normalizarNIT(nit).split('').reverse();
  if (digitos.length === 0 || digitos.length > PESOS_DV.length) return null;
  const suma = digitos.reduce((acc, d, i) => acc + Number(d) * PESOS_DV[i], 0);
  const resto = suma % 11;
  return String(resto >= 2 ? 11 - resto : resto);
}

// Valida un NIT: solo números, entre 6 y 11 dígitos
export const nitTieneFormatoValido = (nit) => /^\d{6,11}$/.test(normalizarNIT(nit)) && /^[\d.\-\s]+$/.test(String(nit));

// Llave de cliente (SYS-FR-066 y 086): NIT normalizado + finca normalizada
export const llaveCliente = (nit, finca) => `${normalizarNIT(nit)}|${normalizarFinca(finca)}`;

// Quita tildes y pone en mayúscula la primera letra (para comparar nombres de municipio)
export const claveMunicipio = normalizarTexto;

// Palabras que empiezan con mayúscula pero NO son nombres de persona
const NO_NOMBRES = new Set([
  'finca', 'hacienda', 'cliente', 'visita', 'producto', 'urea', 'npk', 'kcl', 'optiroll', 'power', 'pop',
  'colombia', 'bogota', 'sabana', 'antioquia', 'valle', 'meta', 'casanare', 'caldas', 'quindio', 'risaralda',
  'cundinamarca', 'tolima', 'boyaca', 'santander', 'nariño', 'huila', 'enero', 'febrero', 'marzo', 'abril',
  'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre', 'lunes', 'martes',
  'miercoles', 'jueves', 'viernes', 'sabado', 'domingo', 'semana', 'congreso', 'vacaciones', 'si', 'no',
]);

// SYS-SEC-021: avisa si el texto PARECE contener el nombre de una persona.
// Es una revisión sencilla (no perfecta): busca títulos (don, doña, señor, ing., dr.…) o dos palabras
// seguidas con inicial mayúscula que no estén al comienzo de una frase.
export function pareceNombreDePersona(texto = '') {
  const t = String(texto ?? '');
  if (/\b(don|doña|dona|señor|senor|señora|senora|sr\.?|sra\.?|ing\.?|dr\.?|dra\.?)\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/i.test(t)) return true;
  // Quita el comienzo de cada frase para no confundir «Quedaron Pendiente» con un nombre
  const sinInicios = t.replace(/(^|[.!?]\s+)\S+/g, '$1');
  const coincidencias = sinInicios.match(/\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,}(?:\s+(?:de|del|la|los)\s+)?\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,}\b/g) ?? [];
  return coincidencias.some((par) => par.split(/\s+/).every((p) => !NO_NOMBRES.has(normalizarTexto(p))));
}

// "Chinchiná" -> "chinchina" etc. para ordenar listas en español
export const ordenarEs = (a, b) => String(a).localeCompare(String(b), 'es');
