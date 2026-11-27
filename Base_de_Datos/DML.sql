-- -----------------------------------------------------------------------------
-- AGRODATA CRM | Datos de prueba (DML)
-- -----------------------------------------------------------------------------
-- Este archivo agrega información de ejemplo a las tablas de AgroData CRM.
-- Los registros incluidos son ficticios y se usan únicamente para pruebas.
-- La contraseña de prueba del usuario RTC se almacena como hash bcrypt.
-- -----------------------------------------------------------------------------

USE agrodata_crm;

SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- 1. DATOS GENERALES Y TABLAS DE CATÁLOGO
-- Se cargan primero los valores que utilizan otras tablas, como departamentos,
-- municipios, tipos de cliente, estados y demás opciones del sistema.
-- -----------------------------------------------------------------------------

INSERT INTO departamento (id_departamento, nombre) VALUES
  (1, 'Cundinamarca'),
  (2, 'Antioquia'),
  (3, 'Valle del Cauca'),
  (4, 'Caldas'),
  (5, 'Risaralda'),
  (6, 'Quindío'),
  (7, 'Meta'),
  (8, 'Casanare');

INSERT INTO zona (id_zona, nombre) VALUES
  (1, 'Sabana de Bogotá'),
  (2, 'Antioquia'),
  (3, 'Norte del Valle'),
  (4, 'Eje Cafetero'),
  (5, 'Llanos Orientales');

-- Cada municipio se asocia a su departamento y a su zona comercial.
-- La Unión está en Valle del Cauca y en Antioquia: sirve para probar un
-- municipio con nombre repetido (SYS-FR-088).
INSERT INTO municipio (id_municipio, id_departamento, id_zona, nombre) VALUES
  (1,  1, 1, 'Funza'),
  (2,  1, 1, 'Mosquera'),
  (3,  1, 1, 'Facatativá'),
  (4,  1, 1, 'Madrid'),
  (5,  1, 1, 'Zipaquirá'),
  (6,  2, 2, 'Rionegro'),
  (7,  2, 2, 'Marinilla'),
  (8,  2, 2, 'Santa Rosa de Osos'),
  (9,  3, 3, 'Cartago'),
  (10, 3, 3, 'Roldanillo'),
  (11, 3, 3, 'La Unión'),
  (12, 4, 4, 'Manizales'),
  (13, 4, 4, 'Chinchiná'),
  (14, 5, 4, 'Pereira'),
  (15, 6, 4, 'Armenia'),
  (16, 7, 5, 'Villavicencio'),
  (17, 7, 5, 'Acacías'),
  (18, 8, 5, 'Yopal'),
  (19, 2, 2, 'La Unión');

INSERT INTO unidad_negocio (id_unidad_negocio, nombre) VALUES
  (1, 'Floricultura'),
  (2, 'Hortofrutícola'),
  (3, 'Ganadería'),
  (4, 'Café'),
  (5, 'Cultivos extensivos');

INSERT INTO tipo_cliente (id_tipo_cliente, nombre) VALUES
  (1, 'B2B'),
  (2, 'B2C');

INSERT INTO estado_cliente (id_estado_cliente, nombre) VALUES
  (1, 'Activo'),
  (2, 'Inactivo'),
  (3, 'Potencial');

-- Los valores del target son de ejemplo; falta confirmarlos con el RTC.
INSERT INTO target_cliente (id_target, nombre) VALUES
  (1, 'Grande'),
  (2, 'Mediano'),
  (3, 'Pequeño');

INSERT INTO tipo_cultivo (id_tipo_cultivo, nombre) VALUES
  (1,  'Rosa'),
  (2,  'Clavel'),
  (3,  'Papa'),
  (4,  'Fresa'),
  (5,  'Tomate'),
  (6,  'Aguacate Hass'),
  (7,  'Café'),
  (8,  'Pastos'),
  (9,  'Maíz'),
  (10, 'Arroz'),
  (11, 'Plátano');

-- "No codificado" queda por confirmar con el RTC (supuesto 16 del SyRS).
INSERT INTO estado_uso_producto (id_estado_uso, nombre) VALUES
  (1, 'En uso'),
  (2, 'Sin uso'),
  (3, 'No codificado');

INSERT INTO tipo_documento (id_tipo_documento, nombre) VALUES
  (1, 'RUT'),
  (2, 'Cámara de Comercio'),
  (3, 'Cédula del representante legal'),
  (4, 'Certificación bancaria');

INSERT INTO formato_archivo (id_formato_archivo, nombre) VALUES
  (1, 'PDF'),
  (2, 'JPG'),
  (3, 'PNG');

INSERT INTO estado_documento (id_estado_documento, nombre) VALUES
  (1, 'Cargado'),
  (2, 'Sin cargar');

INSERT INTO modelo_negocio (id_modelo_negocio, nombre) VALUES
  (1, 'Productor directo'),
  (2, 'Distribuidor'),
  (3, 'Almacén agrícola'),
  (4, 'Cooperativa'),
  (5, 'Exportador');

INSERT INTO sector (id_sector, nombre) VALUES
  (1, 'Floricultura'),
  (2, 'Horticultura'),
  (3, 'Ganadería'),
  (4, 'Caficultura'),
  (5, 'Agroindustria');

INSERT INTO tipo_actividad (id_tipo_actividad, nombre) VALUES
  (1, 'Visita'),
  (2, 'Seguimiento'),
  (3, 'Control 3 meses'),
  (4, 'Control 6 meses');

INSERT INTO estado_actividad (id_estado_actividad, nombre) VALUES
  (1, 'Pendiente'),
  (2, 'Realizada'),
  (3, 'Cancelada');

INSERT INTO resultado_visita (id_resultado_visita, nombre) VALUES
  (1, 'Mostró interés'),
  (2, 'Pidió muestra'),
  (3, 'Necesita otra visita'),
  (4, 'Evaluando el producto'),
  (5, 'Sin intención de compra por ahora');

INSERT INTO estado_oportunidad (id_estado_oportunidad, nombre) VALUES
  (1, 'Abierta'),
  (2, 'Convertida en venta'),
  (3, 'En pausa'),
  (4, 'Sin intención de compra');

INSERT INTO tipo_compromiso (id_tipo_compromiso, nombre) VALUES
  (1, 'Muestra'),
  (2, 'Promoción comercial'),
  (3, 'Condiciones de entrega'),
  (4, 'Conciliación de pago'),
  (5, 'Apoyo en marketing');

INSERT INTO estado_compromiso (id_estado_compromiso, nombre) VALUES
  (1, 'Pendiente'),
  (2, 'Cumplido'),
  (3, 'Incumplido');

INSERT INTO estado_venta (id_estado_venta, nombre) VALUES
  (1, 'Registrada'),
  (2, 'Cerrada');

INSERT INTO tipo_evento_auditoria (id_tipo_evento, nombre) VALUES
  (1, 'Inicio de sesión'),
  (2, 'Recuperación de contraseña'),
  (3, 'Carga de documento'),
  (4, 'Eliminación de documento'),
  (5, 'Importación de Excel'),
  (6, 'Cierre de venta');

INSERT INTO estado_importacion (id_estado_importacion, nombre) VALUES
  (1, 'Vista previa'),
  (2, 'Confirmada'),
  (3, 'Cancelada');

INSERT INTO tipo_token (id_tipo_token, nombre) VALUES
  (1, 'Verificación de correo'),
  (2, 'Recuperación de contraseña'),
  (3, 'Cambio de correo');

