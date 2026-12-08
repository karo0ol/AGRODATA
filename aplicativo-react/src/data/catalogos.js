// Listas CERRADAS del sistema (las mismas de las tablas de catálogo del DDL).
// Lo que el RTC ELIGE de una lista en vez de digitarlo (SYS-US-004).
//
// Las listas que el RTC puede ampliar (zonas, unidades de negocio, grupos, tipos de cultivo,
// tipos de documento) NO están aquí: viven en el almacén de datos de cada RTC (src/store).

// ----- Clientes (M2) -----
export const TIPOS_CLIENTE = ['B2B', 'B2C'];
export const TARGETS = ['Grande', 'Mediano', 'Pequeño'];
export const ESTADOS_CLIENTE = ['Nuevo', 'Activo', 'Inactivo'];
export const TIPOS_PERSONA = ['Empresa', 'Persona natural'];           // SYS-FR-135
export const PATRONES_COMPRA = ['Regular', 'Por meses'];               // SYS-FR-139
export const GRUPO_INDEPENDIENTE = 'Independiente';

// Estado de uso de un producto en un cliente (SYS-FR-087)
export const ESTADOS_USO = ['No codificado', 'Sin uso', 'En uso'];

// ----- Prospectos -----
export const MODELOS_NEGOCIO = ['Productor directo', 'Distribuidor', 'Almacén agrícola', 'Cooperativa', 'Exportador'];
export const SECTORES = ['Floricultura', 'Horticultura', 'Ganadería', 'Caficultura', 'Agroindustria'];

// ----- Documentos (SYS-FR-014 y 141) -----
export const TIPOS_DOCUMENTO_INICIALES = [
  'RUT',
  'Cámara de Comercio',
  'Cédula del representante legal',
  'Certificación bancaria',
  'Autorización de tratamiento de datos',
];
export const TIPO_DOC_AUTORIZACION = 'Autorización de tratamiento de datos';
export const FORMATOS_DOCUMENTO = { 'application/pdf': 'PDF', 'image/jpeg': 'JPG', 'image/png': 'PNG' };
export const TAMANO_MAXIMO_DOCUMENTO_MB = 5;

// ----- Agenda (M3) -----
export const TIPOS_ACTIVIDAD = ['Visita', 'Seguimiento', 'Control 3 meses', 'Control 6 meses', 'Congreso', 'Vacaciones'];
export const TIPOS_ACTIVIDAD_RTC = ['Congreso', 'Vacaciones'];         // sin cliente (SYS-FR-098)
export const ESTADOS_VISITA = ['Programada', 'Realizada', 'Cancelada', 'Reprogramada', 'Sin registrar'];

// SYS-FR-029
export const RESULTADOS_VISITA = [
  'Mostró interés',
  'Pidió muestra',
  'Necesita otra visita',
  'Evaluando el producto',
  'Sin intención de compra por ahora',
];
export const RESULTADO_SIN_INTENCION = 'Sin intención de compra por ahora';

export const OBJETIVOS_VISITA = [
  'Visita comercial', 'Toma de pedido', 'Entrega de producto', 'Asesoría técnica', 'Seguimiento',
];

// ----- Oportunidades y compromisos (M4) -----
export const ESTADOS_OPORTUNIDAD = ['Abierta', 'Convertida en venta', 'En pausa', 'Sin intención de compra por ahora'];

export const TIPOS_COMPROMISO = [
  'Muestra', 'Promoción comercial', 'Condiciones de entrega', 'Conciliación de pago', 'Apoyo en marketing', 'Acción / otro',
];
// Qué tipos llevan producto (SYS-FR-038): obligatorio, no lleva, u opcional
export const PRODUCTO_EN_COMPROMISO = {
  'Muestra': 'obligatorio',
  'Promoción comercial': 'obligatorio',
  'Condiciones de entrega': 'no',
  'Conciliación de pago': 'no',
  'Apoyo en marketing': 'no',
  'Acción / otro': 'opcional',
};
export const ESTADOS_COMPROMISO = ['Pendiente', 'Cumplido', 'Incumplido'];

// ----- Productos y ventas (M5) -----
export const UNIDADES_MEDIDA = ['Litro', 'Kilogramo', 'Metro'];       // SYS-FR-160

// Unidad inicial de un producto nuevo (regla del RTC): Optiroll en metros, Power Ca en kilogramos,
// todo lo demás en litros. El RTC puede cambiarla después.
export function unidadInicial(nombre = '') {
  const n = String(nombre).toLowerCase();
  if (n.includes('optiroll')) return 'Metro';
  if (n.includes('power ca')) return 'Kilogramo';
  return 'Litro';
}

// ----- Seguimiento (M6) -----
export const TOLERANCIA_POR_DEFECTO = 20;   // % (SYS-FR-059)
export const DIAS_SIN_VISITA = 30;          // SYS-FR-033
export const DIAS_AVISO_ACTIVIDAD = 1;      // recordatorio 1 día antes (SYS-FR-032)
export const DIAS_AVISO_COMPRA_PROYECTADA = 7; // SYS-FR-138
export const MESES_DESCARGADOS = 3;         // mes actual + 2 siguientes (SYS-FR-071 y 085)

// ----- Auditoría (SYS-SEC-020) -----
export const TIPOS_EVENTO_AUDITORIA = [
  'Inicio de sesión', 'Cambio de correo', 'Cambio de contraseña', 'Recuperación de contraseña',
  'Cierre de sesión en todos los dispositivos', 'Carga de documento', 'Descarga de documento',
  'Eliminación de documento', 'Importación de Excel', 'Exportación', 'Anonimización', 'Cierre de venta',
];

export const VERSION_POLITICA = '1.0';
