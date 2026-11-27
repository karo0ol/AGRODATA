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

-- -----------------------------------------------------------------------------
-- 2. MÓDULO 1 | CUENTAS Y ACCESO
-- Se crean los usuarios de prueba y la información necesaria para iniciar sesión,
-- verificar el correo, recuperar contraseñas y recibir notificaciones.
-- -----------------------------------------------------------------------------

-- El primer usuario representa una cuenta activa del RTC, con un cambio de correo
-- pendiente de confirmar (SYS-FR-095): sigue entrando con el correo actual.
-- El segundo permite comprobar el bloqueo después de cinco intentos fallidos.
INSERT INTO usuario
  (id_usuario, nombre, correo, correo_pendiente, contrasena_hash, correo_verificado,
   fecha_autorizacion_datos, intentos_fallidos, fecha_bloqueo, hora_bloqueo)
VALUES
  (1, 'Laura Martínez', 'rtc.demo@agrodata.test', 'laura.martinez@agrodata.test',
   '$2b$12$9KYYscZIGYp0RSs13diNbOdeEjndJFtpbutjqn2qVvOLAWQS12aXi',
   TRUE, '2026-01-15', 0, NULL, NULL),
  (2, 'Usuario Prueba Bloqueo', 'bloqueo.demo@agrodata.test', NULL,
   '$2b$12$9KYYscZIGYp0RSs13diNbOdeEjndJFtpbutjqn2qVvOLAWQS12aXi',
   TRUE, '2026-10-01', 5, '2026-11-16', '10:20:00');

-- Se guardan únicamente los hashes de los tokens, no los códigos originales.
-- El token 5 es el enlace de cambio de correo de la cuenta 1 (vence en 24 horas).
INSERT INTO token_usuario
  (id_token, id_usuario, id_tipo_token, token_hash,
   fecha_creacion, hora_creacion, fecha_vencimiento, hora_vencimiento, usado)
VALUES
  (1, 1, 1, '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b',
   '2026-01-15', '08:05:00', '2026-01-16', '08:05:00', TRUE),
  (2, 1, 2, '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
   '2026-11-10', '14:00:00', '2026-11-10', '14:30:00', TRUE),
  (3, 1, 2, 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
   '2026-11-16', '09:40:00', '2026-11-16', '10:10:00', FALSE),
  (4, 2, 1, '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
   '2026-10-01', '10:00:00', '2026-10-02', '10:00:00', TRUE),
  (5, 1, 3, 'b17a0ae3cfa2ba1b0436c802a564d0288c3eb89f69e0d95a32f70aa101f74bb8',
   '2026-11-16', '08:30:00', '2026-11-17', '08:30:00', FALSE);

INSERT INTO suscripcion_push
  (id_suscripcion, id_usuario, endpoint, clave_p256dh, clave_auth, fecha_registro)
VALUES
  (1, 1, 'https://fcm.googleapis.com/fcm/send/demo-endpoint-rtc-android-0001',
   'BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM',
   'tBHItJI5svbpez7KI4CCXg', '2026-01-15');

-- -----------------------------------------------------------------------------
-- 3. MÓDULO 2 | CLIENTES, PRODUCTOS, DOCUMENTOS Y PROSPECTOS
-- En esta sección se registra la información comercial: clientes, cultivos,
-- productos de interés, documentos y posibles nuevos clientes.
-- -----------------------------------------------------------------------------

-- Se incluyen 12 clientes con diferentes situaciones para probar el sistema:
-- - Dos fincas comparten el mismo NIT, pero se registran por separado (la llave
--   es NIT + finca) y pertenecen al mismo grupo.
-- - Un cliente cumple tres meses de registro en la fecha de referencia.
-- - También hay clientes inactivos, potenciales y sin visitas recientes.
-- - El último cliente proviene de la conversión de un prospecto y no tiene coordenadas.
-- El NIT va sin dígito de verificación (columna dv). La finca normalizada va en
-- mayúsculas y sin tildes. El número del Excel es solo un consecutivo de referencia.
INSERT INTO cliente
  (id_cliente, id_usuario, nombre_empresa_finca, finca_normalizada,
   nit, dv, nit_normalizado, grupo, id_target, numero_excel,
   id_municipio, id_unidad_negocio, id_tipo_cliente, id_estado_cliente,
   frecuencia_compra_dias, latitud, longitud, fecha_captura_ubicacion,
   fecha_registro, fecha_actualizacion, hora_actualizacion)
VALUES
  ('c1000000-0000-4000-a000-000000000001', 1, 'Flores La Sabana S.A.S.', 'FLORES LA SABANA S.A.S.',
   '900123456', '7', '900123456', 'Independiente', 2, 1,
   1, 1, 1, 1,
   30, 4.7160000, -74.2113000, '2025-03-10',
   '2025-03-10', '2026-11-03', '16:20:00'),
  ('c1000000-0000-4000-a000-000000000002', 1, 'Floricultivos del Tequendama Ltda.', 'FLORICULTIVOS DEL TEQUENDAMA LTDA.',
   '900234567', '1', '900234567', 'Independiente', 2, 2,
   4, 1, 1, 1,
   30, 4.7340000, -74.2640000, '2025-03-18',
   '2025-03-18', '2026-11-12', '17:05:00'),
  ('c1000000-0000-4000-a000-000000000003', 1, 'Agroinversiones Hortícolas - Finca La Esperanza', 'AGROINVERSIONES HORTICOLAS - FINCA LA ESPERANZA',
   '901456789', '3', '901456789', 'Agroinversiones Hortícolas', 2, 3,
   3, 2, 1, 1,
   45, 4.8140000, -74.3540000, '2025-05-06',
   '2025-05-06', '2026-11-10', '11:40:00'),
  ('c1000000-0000-4000-a000-000000000004', 1, 'Agroinversiones Hortícolas - Finca San José', 'AGROINVERSIONES HORTICOLAS - FINCA SAN JOSE',
   '901456789', '3', '901456789', 'Agroinversiones Hortícolas', 2, 4,
   5, 2, 1, 1,
   60, 5.0220000, -74.0050000, '2025-05-06',
   '2025-05-06', '2026-10-20', '09:15:00'),
  ('c1000000-0000-4000-a000-000000000005', 1, 'Agropecuaria Rionegro Ltda.', 'AGROPECUARIA RIONEGRO LTDA.',
   '890345678', '5', '890345678', 'Independiente', 1, 5,
   6, 2, 1, 1,
   30, 6.1550000, -75.3740000, '2025-04-02',
   '2025-04-02', '2026-11-05', '15:30:00'),
  ('c1000000-0000-4000-a000-000000000006', 1, 'Almacén Agrícola El Campesino', 'ALMACEN AGRICOLA EL CAMPESINO',
   '800567890', '2', '800567890', 'Independiente', 3, 6,
   7, 2, 2, 1,
   45, 6.1790000, -75.3350000, '2025-06-12',
   '2025-06-12', '2026-11-11', '08:50:00'),
  ('c1000000-0000-4000-a000-000000000007', 1, 'Hacienda Santa Clara', 'HACIENDA SANTA CLARA',
   '811678901', '4', '811678901', 'Independiente', 1, 7,
   8, 3, 1, 1,
   60, 6.5500000, -75.4600000, '2025-07-21',
   '2025-07-21', '2026-10-14', '13:10:00'),
  ('c1000000-0000-4000-a000-000000000008', 1, 'Aguacates El Edén S.A.S.', 'AGUACATES EL EDEN S.A.S.',
   '901789012', '6', '901789012', 'Independiente', 2, 8,
   10, 2, 1, 1,
   60, 4.4380000, -76.1500000, '2026-08-16',
   '2026-08-16', '2026-09-01', '10:00:00'),
  ('c1000000-0000-4000-a000-000000000009', 1, 'Cafetera La Montaña S.A.S.', 'CAFETERA LA MONTANA S.A.S.',
   '900890123', '8', '900890123', 'Independiente', 1, 9,
   13, 4, 1, 1,
   30, 4.9850000, -75.6100000, '2025-02-25',
   '2025-02-25', '2026-11-12', '18:00:00'),
  ('c1000000-0000-4000-a000-000000000010', 1, 'Distribuidora Agro Eje Cafetero', 'DISTRIBUIDORA AGRO EJE CAFETERO',
   '830901234', '9', '830901234', 'Independiente', 3, 10,
   14, 4, 2, 2,
   90, 4.8130000, -75.6960000, '2025-02-28',
   '2025-02-28', '2026-07-14', '12:25:00'),
  ('c1000000-0000-4000-a000-000000000011', 1, 'Arrocera Llanos del Meta S.A.', 'ARROCERA LLANOS DEL META S.A.',
   '900012345', '0', '900012345', 'Independiente', NULL, 11,
   17, 5, 1, 3,
   NULL, 3.9890000, -73.7590000, '2026-09-20',
   '2026-09-20', '2026-09-20', '16:45:00'),
  ('c1000000-0000-4000-a000-000000000012', 1, 'Agroinsumos Villavicencio', 'AGROINSUMOS VILLAVICENCIO',
   '901123450', '1', '901123450', 'Independiente', NULL, 12,
   16, 5, 2, 1,
   30, NULL, NULL, NULL,
   '2026-11-02', '2026-11-09', '14:55:00');

INSERT INTO cliente_cultivo (id_cliente, id_tipo_cultivo) VALUES
  ('c1000000-0000-4000-a000-000000000001', 1),
  ('c1000000-0000-4000-a000-000000000002', 1),
  ('c1000000-0000-4000-a000-000000000002', 2),
  ('c1000000-0000-4000-a000-000000000003', 5),
  ('c1000000-0000-4000-a000-000000000003', 4),
  ('c1000000-0000-4000-a000-000000000004', 3),
  ('c1000000-0000-4000-a000-000000000005', 3),
  ('c1000000-0000-4000-a000-000000000005', 4),
  ('c1000000-0000-4000-a000-000000000006', 3),
  ('c1000000-0000-4000-a000-000000000006', 9),
  ('c1000000-0000-4000-a000-000000000007', 8),
  ('c1000000-0000-4000-a000-000000000008', 6),
  ('c1000000-0000-4000-a000-000000000009', 7),
  ('c1000000-0000-4000-a000-000000000010', 7),
  ('c1000000-0000-4000-a000-000000000010', 11),
  ('c1000000-0000-4000-a000-000000000011', 10),
  ('c1000000-0000-4000-a000-000000000011', 9),
  ('c1000000-0000-4000-a000-000000000012', 10),
  ('c1000000-0000-4000-a000-000000000012', 11);

-- Los productos 7 y 8 quedan sin precio para probar el registro de productos
-- cuyo valor todavía no ha sido definido.
INSERT INTO producto
  (id_producto, id_usuario, referencia, nombre, presentacion, precio_unitario,
   fecha_actualizacion, hora_actualizacion)
VALUES
  ('e1000000-0000-4000-b000-000000000001', 1, 'FER-NPK-15', 'Fertilizante NPK 15-15-15',
   'Bulto 50 kg', 128000.00, '2026-10-01', '08:30:00'),
  ('e1000000-0000-4000-b000-000000000002', 1, 'FER-URE-46', 'Urea 46%',
   'Bulto 50 kg', 135000.00, '2026-10-01', '08:31:00'),
  ('e1000000-0000-4000-b000-000000000003', 1, 'FER-KCL-50', 'Cloruro de potasio',
   'Bulto 50 kg', 142000.00, '2026-10-01', '08:32:00'),
  ('e1000000-0000-4000-b000-000000000004', 1, 'FUN-MAN-80', 'Fungicida Mancozeb 80%',
   'Bolsa 1 kg', 48500.00, '2026-10-01', '08:33:00'),
  ('e1000000-0000-4000-b000-000000000005', 1, 'INS-CLO-48', 'Insecticida Clorpirifos 48%',
   'Botella 1 L', 62000.00, '2026-10-01', '08:34:00'),
  ('e1000000-0000-4000-b000-000000000006', 1, 'HER-GLI-48', 'Herbicida Glifosato 48%',
   'Garrafa 20 L', 310000.00, '2026-10-01', '08:35:00'),
  ('e1000000-0000-4000-b000-000000000007', 1, 'BIO-TRI-500', 'Bioinsumo Trichoderma',
   'Bolsa 500 g', NULL, '2026-10-15', '09:00:00'),
  ('e1000000-0000-4000-b000-000000000008', 1, 'FOL-CAB-1L', 'Fertilizante foliar calcio-boro',
   'Botella 1 L', NULL, '2026-10-15', '09:05:00'),
  ('e1000000-0000-4000-b000-000000000009', 1, 'ENR-RAI-25', 'Enraizador orgánico',
   'Bolsa 25 kg', 98000.00, '2026-10-01', '08:36:00'),
  ('e1000000-0000-4000-b000-000000000010', 1, 'SUP-MIN-25', 'Suplemento mineral ganadero',
   'Bulto 25 kg', 118000.00, '2026-10-01', '08:37:00');

-- El estado de uso indica si el cliente usa el producto (SYS-FR-087). El cliente 11
-- queda sin estado definido porque todavía no ha comprado.
INSERT INTO cliente_producto_interes (id_cliente, id_producto, id_estado_uso) VALUES
  ('c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000008', 2),
  ('c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000001', 1),
  ('c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000009', 1),
  ('c1000000-0000-4000-a000-000000000002', 'e1000000-0000-4000-b000-000000000008', 2),
  ('c1000000-0000-4000-a000-000000000002', 'e1000000-0000-4000-b000-000000000004', 1),
  ('c1000000-0000-4000-a000-000000000003', 'e1000000-0000-4000-b000-000000000007', 3),
  ('c1000000-0000-4000-a000-000000000003', 'e1000000-0000-4000-b000-000000000005', 1),
  ('c1000000-0000-4000-a000-000000000004', 'e1000000-0000-4000-b000-000000000002', 1),
  ('c1000000-0000-4000-a000-000000000005', 'e1000000-0000-4000-b000-000000000001', 1),
  ('c1000000-0000-4000-a000-000000000005', 'e1000000-0000-4000-b000-000000000002', 1),
  ('c1000000-0000-4000-a000-000000000006', 'e1000000-0000-4000-b000-000000000006', 1),
  ('c1000000-0000-4000-a000-000000000007', 'e1000000-0000-4000-b000-000000000010', 2),
  ('c1000000-0000-4000-a000-000000000008', 'e1000000-0000-4000-b000-000000000003', 1),
  ('c1000000-0000-4000-a000-000000000009', 'e1000000-0000-4000-b000-000000000003', 1),
  ('c1000000-0000-4000-a000-000000000009', 'e1000000-0000-4000-b000-000000000001', 1),
  ('c1000000-0000-4000-a000-000000000010', 'e1000000-0000-4000-b000-000000000004', 2),
  ('c1000000-0000-4000-a000-000000000011', 'e1000000-0000-4000-b000-000000000002', NULL),
  ('c1000000-0000-4000-a000-000000000012', 'e1000000-0000-4000-b000-000000000002', 1);

-- En la base de datos se guarda la referencia del archivo y sus datos básicos;
-- el archivo como tal se conserva en el almacenamiento del sistema.
-- El último documento está "Sin cargar": por eso sus datos del archivo y su formato
-- quedan en NULL.
INSERT INTO documento_cliente
  (id_documento, id_cliente, id_tipo_documento, id_formato_archivo, id_estado_documento,
   nombre_archivo, referencia_almacenamiento, tamano_bytes, fecha_carga)
VALUES
  ('d1000000-0000-4000-c000-000000000001', 'c1000000-0000-4000-a000-000000000001', 1, 1, 1,
   'RUT_FloresLaSabana.pdf', 'storage/clientes/c1000000-0001/RUT_FloresLaSabana.pdf', 215430, '2025-03-12'),
  ('d1000000-0000-4000-c000-000000000002', 'c1000000-0000-4000-a000-000000000001', 2, 1, 1,
   'CamaraComercio_FloresLaSabana.pdf', 'storage/clientes/c1000000-0001/CamaraComercio_FloresLaSabana.pdf', 480112, '2025-03-12'),
  ('d1000000-0000-4000-c000-000000000003', 'c1000000-0000-4000-a000-000000000002', 1, 2, 1,
   'RUT_Tequendama.jpg', 'storage/clientes/c1000000-0002/RUT_Tequendama.jpg', 842900, '2025-03-20'),
  ('d1000000-0000-4000-c000-000000000004', 'c1000000-0000-4000-a000-000000000005', 1, 1, 1,
   'RUT_AgroRionegro.pdf', 'storage/clientes/c1000000-0005/RUT_AgroRionegro.pdf', 198250, '2025-04-04'),
  ('d1000000-0000-4000-c000-000000000005', 'c1000000-0000-4000-a000-000000000005', 3, 3, 1,
   'CedulaRepLegal_AgroRionegro.png', 'storage/clientes/c1000000-0005/CedulaRepLegal_AgroRionegro.png', 612300, '2025-04-04'),
  ('d1000000-0000-4000-c000-000000000006', 'c1000000-0000-4000-a000-000000000005', 4, 1, 1,
   'CertBancaria_AgroRionegro.pdf', 'storage/clientes/c1000000-0005/CertBancaria_AgroRionegro.pdf', 150780, '2025-04-05'),
  ('d1000000-0000-4000-c000-000000000007', 'c1000000-0000-4000-a000-000000000009', 2, 1, 1,
   'CamaraComercio_CafeteraMontana.pdf', 'storage/clientes/c1000000-0009/CamaraComercio_CafeteraMontana.pdf', 530640, '2025-03-01'),
  ('d1000000-0000-4000-c000-000000000008', 'c1000000-0000-4000-a000-000000000012', 1, 1, 1,
   'RUT_AgroinsumosVillavicencio.pdf', 'storage/clientes/c1000000-0012/RUT_AgroinsumosVillavicencio.pdf', 187640, '2026-11-02'),
  ('d1000000-0000-4000-c000-000000000009', 'c1000000-0000-4000-a000-000000000012', 2, NULL, 2,
   NULL, NULL, NULL, NULL);

-- Se registran posibles clientes y sus contactos. El tercer prospecto ya se
-- convirtió en el cliente número 12 y, como el cliente, quedó sin coordenadas.
-- El NIT va sin dígito de verificación, igual que en la tabla de clientes.
INSERT INTO prospecto
  (id_prospecto, id_usuario, nombre, nit, dv, telefono, correo, direccion, id_municipio,
   latitud, longitud, id_modelo_negocio, id_sector, id_cliente, fecha_registro,
   fecha_actualizacion, hora_actualizacion)
VALUES
  ('f1000000-0000-4000-d000-000000000001', 1, 'Floramérica del Norte S.A.S.', '901234560', '4',
   '3105550101', 'compras@floramericanorte.test', 'Vereda Chuntame, km 3 vía Madrid', 4,
   4.7420000, -74.2580000, 1, 1, NULL, '2026-10-05', '2026-10-05', '11:30:00'),
  ('f1000000-0000-4000-d000-000000000002', 1, 'Hortalizas Santa Elena', '900345601', '3',
   '3115550102', 'gerencia@hortalizassantaelena.test', 'Vereda Chipre, Rionegro', 6,
   6.1400000, -75.3900000, 1, 2, NULL, '2026-10-12', '2026-10-12', '09:45:00'),
  ('f1000000-0000-4000-d000-000000000003', 1, 'Agroinsumos Villavicencio', '901123450', '1',
   '3125550103', 'ventas@agroinsumosvillavicencio.test', 'Cra 22 # 10-45, Villavicencio', 16,
   NULL, NULL, 3, 5, 'c1000000-0000-4000-a000-000000000012', '2026-10-20', '2026-11-02', '14:50:00'),
  ('f1000000-0000-4000-d000-000000000004', 1, 'Cafés Especiales del Quindío', NULL, NULL,
   '3135550104', NULL, NULL, 15,
   NULL, NULL, 1, 4, NULL, '2026-11-09', '2026-11-09', '15:00:00');

INSERT INTO prospecto_contacto (id_contacto, id_prospecto, nombre, cargo, telefono, correo) VALUES
  (1, 'f1000000-0000-4000-d000-000000000001', 'Andrés Felipe Gómez', 'Jefe de compras', '3105550111', 'agomez@floramericanorte.test'),
  (2, 'f1000000-0000-4000-d000-000000000001', 'Marcela Rincón', 'Ingeniera agrónoma', '3105550112', NULL),
  (3, 'f1000000-0000-4000-d000-000000000002', 'Jorge Iván Castaño', 'Propietario', '3115550121', 'jcastano@hortalizassantaelena.test'),
  (4, 'f1000000-0000-4000-d000-000000000003', 'Patricia Hernández', 'Gerente', '3125550131', 'phernandez@agroinsumosvillavicencio.test'),
  (5, 'f1000000-0000-4000-d000-000000000004', 'Camilo Ospina', 'Administrador', '3135550141', NULL);

INSERT INTO prospecto_seguimiento (id_seguimiento, id_prospecto, fecha, notas) VALUES
  (1, 'f1000000-0000-4000-d000-000000000001', '2026-10-05', 'Primer contacto en feria agrícola. Interesados en fertilizantes para rosa.'),
  (2, 'f1000000-0000-4000-d000-000000000001', '2026-10-26', 'Llamada: piden cotización de NPK 15-15-15 para diciembre.'),
  (3, 'f1000000-0000-4000-d000-000000000002', '2026-10-12', 'Visita inicial. Cultivan papa y fresa en 8 hectáreas.'),
  (4, 'f1000000-0000-4000-d000-000000000003', '2026-10-20', 'Visita al almacén. Distribuyen urea y NPK en Meta y Casanare.'),
  (5, 'f1000000-0000-4000-d000-000000000003', '2026-11-02', 'Documentos recibidos. Se convierte en cliente.'),
  (6, 'f1000000-0000-4000-d000-000000000004', '2026-11-09', 'Contacto por referido. Pendiente agendar visita.');

-- -----------------------------------------------------------------------------
-- 4. MÓDULO 3 | AGENDA Y REGISTRO DE VISITAS
-- Aquí se guarda el historial de visitas y las actividades que debe realizar
-- el RTC. También se relacionan los seguimientos con la visita que los originó.
-- Los números de semana corresponden a la semana ISO de la fecha programada.
-- -----------------------------------------------------------------------------

-- Primero se registran las actividades iniciales, es decir, las que no vienen
-- de una visita anterior y por eso tienen el campo de origen vacío.
INSERT INTO actividad
  (id_actividad, id_usuario, id_cliente, id_tipo_actividad, id_estado_actividad,
   id_resultado_visita, id_actividad_origen, fecha_programada, semana_anio,
   objetivo, notas, fecha_realizacion, fecha_actualizacion, hora_actualizacion)
VALUES
  ('a1000000-0000-4000-e000-000000000001', 1, 'c1000000-0000-4000-a000-000000000001', 1, 2, 2, NULL,
   '2026-10-20', 43, 'Presentar fertilizante foliar calcio-boro',
   'Piden muestra de 1 L para probar en bloque 4.', '2026-10-20', '2026-10-20', '17:30:00'),
  ('a1000000-0000-4000-e000-000000000004', 1, 'c1000000-0000-4000-a000-000000000003', 1, 2, 3, NULL,
   '2026-10-27', 44, 'Presentar Trichoderma para tomate',
   'El agrónomo no estaba; necesita otra visita con el gerente.', '2026-10-27', '2026-10-27', '16:10:00'),
  ('a1000000-0000-4000-e000-000000000006', 1, 'c1000000-0000-4000-a000-000000000005', 1, 2, 4, NULL,
   '2026-11-05', 45, 'Revisar plan de fertilización de papa',
   'Evaluando propuesta de NPK por volumen.', '2026-11-05', '2026-11-05', '15:30:00'),
  ('a1000000-0000-4000-e000-000000000008', 1, 'c1000000-0000-4000-a000-000000000007', 1, 2, 5, NULL,
   '2026-10-14', 42, 'Ofrecer suplemento mineral',
   'Compraron en septiembre, pero desde octubre tienen contrato con otro proveedor hasta 2027.', '2026-10-14', '2026-10-14', '13:10:00'),
  ('a1000000-0000-4000-e000-000000000009', 1, 'c1000000-0000-4000-a000-000000000009', 1, 2, 1, NULL,
   '2026-11-10', 46, 'Planear compra de potasio para cosecha',
   'Interés en 150 bultos de KCl; coordinar entrega.', '2026-11-10', '2026-11-10', '11:00:00'),
  ('a1000000-0000-4000-e000-000000000011', 1, 'c1000000-0000-4000-a000-000000000008', 3, 1, NULL, NULL,
   '2026-11-16', 47, 'Control a 3 meses del registro', NULL, NULL, '2026-08-16', '10:00:00'),
  ('a1000000-0000-4000-e000-000000000012', 1, 'c1000000-0000-4000-a000-000000000008', 4, 1, NULL, NULL,
   '2027-02-16', 7, 'Control a 6 meses del registro', NULL, NULL, '2026-08-16', '10:00:00'),
  ('a1000000-0000-4000-e000-000000000013', 1, 'c1000000-0000-4000-a000-000000000012', 3, 1, NULL, NULL,
   '2027-02-02', 5, 'Control a 3 meses del registro', NULL, NULL, '2026-11-02', '14:00:00'),
  ('a1000000-0000-4000-e000-000000000014', 1, 'c1000000-0000-4000-a000-000000000012', 4, 1, NULL, NULL,
   '2027-05-02', 17, 'Control a 6 meses del registro', NULL, NULL, '2026-11-02', '14:00:00'),
  ('a1000000-0000-4000-e000-000000000015', 1, 'c1000000-0000-4000-a000-000000000006', 1, 3, NULL, NULL,
   '2026-11-11', 46, 'Visita de rutina', 'Cancelada por lluvias en la vía.', NULL, '2026-11-11', '08:50:00'),
  ('a1000000-0000-4000-e000-000000000016', 1, 'c1000000-0000-4000-a000-000000000002', 1, 2, 2, NULL,
   '2026-11-12', 46, 'Presentar foliar calcio-boro para rosa',
   'Piden muestra para probar en dos camas.', '2026-11-12', '2026-11-12', '17:05:00'),
  ('a1000000-0000-4000-e000-000000000017', 1, 'c1000000-0000-4000-a000-000000000012', 1, 2, 1, NULL,
   '2026-11-02', 45, 'Cierre de apertura como cliente',
   'Interés en urea para distribución.', '2026-11-02', '2026-11-02', '14:55:00'),
  ('a1000000-0000-4000-e000-000000000018', 1, 'c1000000-0000-4000-a000-000000000010', 2, 1, NULL, NULL,
   '2026-11-09', 46, 'Seguimiento a conciliación de pago pendiente', NULL, NULL, '2026-11-02', '09:00:00'),
  ('a1000000-0000-4000-e000-000000000019', 1, 'c1000000-0000-4000-a000-000000000004', 1, 1, NULL, NULL,
   '2026-11-20', 47, 'Retomar contacto (sin visita en más de 30 días)', NULL, NULL, '2026-11-13', '09:00:00'),
  -- Visita importada del Excel: el texto de "RESULTADO DE LA ACTIVIDAD" quedó como
  -- nota y la visita no tiene un resultado de la lista (SYS-FR-089).
  ('a1000000-0000-4000-e000-000000000022', 1, 'c1000000-0000-4000-a000-000000000002', 1, 2, NULL, NULL,
   '2026-10-28', 44, 'Visita importada del Excel',
   'Quedaron de definir el pedido de diciembre.', '2026-10-28', '2026-11-01', '08:20:00');

-- Después se agregan los seguimientos que se programaron como resultado de
-- una visita anterior. Por eso se relacionan mediante id_actividad_origen.
INSERT INTO actividad
  (id_actividad, id_usuario, id_cliente, id_tipo_actividad, id_estado_actividad,
   id_resultado_visita, id_actividad_origen, fecha_programada, semana_anio,
   objetivo, notas, fecha_realizacion, fecha_actualizacion, hora_actualizacion)
VALUES
  ('a1000000-0000-4000-e000-000000000002', 1, 'c1000000-0000-4000-a000-000000000001', 2, 2, 1,
   'a1000000-0000-4000-e000-000000000001',
   '2026-11-03', 45, 'Evaluar resultado de la muestra de foliar',
   'Buen resultado en bloque 4; quieren cotizar 40 botellas.', '2026-11-03', '2026-11-03', '16:20:00'),
  ('a1000000-0000-4000-e000-000000000005', 1, 'c1000000-0000-4000-a000-000000000003', 1, 1, NULL,
   'a1000000-0000-4000-e000-000000000004',
   '2026-11-17', 47, 'Reunión con el gerente sobre Trichoderma', NULL, NULL, '2026-10-27', '16:10:00'),
  ('a1000000-0000-4000-e000-000000000007', 1, 'c1000000-0000-4000-a000-000000000005', 2, 1, NULL,
   'a1000000-0000-4000-e000-000000000006',
   '2026-11-19', 47, 'Llevar propuesta de precio por volumen', NULL, NULL, '2026-11-05', '15:30:00'),
  ('a1000000-0000-4000-e000-000000000010', 1, 'c1000000-0000-4000-a000-000000000009', 2, 1, NULL,
   'a1000000-0000-4000-e000-000000000009',
   '2026-11-24', 48, 'Confirmar entrega de potasio', NULL, NULL, '2026-11-10', '11:00:00'),
  ('a1000000-0000-4000-e000-000000000003', 1, 'c1000000-0000-4000-a000-000000000001', 1, 1, NULL,
   'a1000000-0000-4000-e000-000000000002',
   '2026-11-18', 47, 'Entregar muestra y cerrar pedido de foliar', NULL, NULL, '2026-11-03', '16:20:00');

-- -----------------------------------------------------------------------------
-- 5. MÓDULO 4 | OPORTUNIDADES Y COMPROMISOS
-- Se registran las posibles ventas identificadas durante las visitas y los
-- compromisos adquiridos con cada cliente, junto con su estado y fecha.
-- -----------------------------------------------------------------------------

INSERT INTO oportunidad
  (id_oportunidad, id_cliente, id_producto, id_estado_oportunidad, id_actividad,
   cantidad_proyectada, fecha_creacion, fecha_actualizacion, hora_actualizacion)
VALUES
  ('01000000-0000-4000-9000-000000000001', 'c1000000-0000-4000-a000-000000000001',
   'e1000000-0000-4000-b000-000000000008', 1, 'a1000000-0000-4000-e000-000000000002',
   40.00, '2026-11-03', '2026-11-03', '16:25:00'),
  ('01000000-0000-4000-9000-000000000002', 'c1000000-0000-4000-a000-000000000005',
   'e1000000-0000-4000-b000-000000000001', 1, 'a1000000-0000-4000-e000-000000000006',
   200.00, '2026-11-05', '2026-11-05', '15:35:00'),
  ('01000000-0000-4000-9000-000000000003', 'c1000000-0000-4000-a000-000000000009',
   'e1000000-0000-4000-b000-000000000003', 2, 'a1000000-0000-4000-e000-000000000009',
   150.00, '2026-11-10', '2026-11-12', '18:00:00'),
  ('01000000-0000-4000-9000-000000000004', 'c1000000-0000-4000-a000-000000000007',
   'e1000000-0000-4000-b000-000000000010', 4, 'a1000000-0000-4000-e000-000000000008',
   80.00, '2026-10-14', '2026-10-14', '13:15:00'),
  ('01000000-0000-4000-9000-000000000005', 'c1000000-0000-4000-a000-000000000003',
   'e1000000-0000-4000-b000-000000000007', 2, 'a1000000-0000-4000-e000-000000000004',
   20.00, '2026-10-27', '2026-11-10', '11:40:00'),
  ('01000000-0000-4000-9000-000000000006', 'c1000000-0000-4000-a000-000000000012',
   'e1000000-0000-4000-b000-000000000002', 2, 'a1000000-0000-4000-e000-000000000017',
   100.00, '2026-11-02', '2026-11-09', '14:55:00'),
  ('01000000-0000-4000-9000-000000000007', 'c1000000-0000-4000-a000-000000000002',
   'e1000000-0000-4000-b000-000000000008', 1, 'a1000000-0000-4000-e000-000000000016',
   25.00, '2026-11-12', '2026-11-12', '17:10:00'),
  ('01000000-0000-4000-9000-000000000008', 'c1000000-0000-4000-a000-000000000010',
   'e1000000-0000-4000-b000-000000000004', 3, NULL,
   30.00, '2026-11-02', '2026-11-02', '09:10:00');

-- Se incluyen distintos tipos de compromiso y ejemplos de sus estados para
-- poder probar tanto los pendientes como los cumplidos y los incumplidos.
INSERT INTO compromiso
  (id_compromiso, id_cliente, id_producto, id_tipo_compromiso, id_estado_compromiso,
   id_actividad_seguimiento, descripcion, observaciones, fecha_compromiso,
   fecha_actualizacion, hora_actualizacion)
VALUES
  ('b1000000-0000-4000-f000-000000000001', 'c1000000-0000-4000-a000-000000000001',
   'e1000000-0000-4000-b000-000000000008', 1, 1, 'a1000000-0000-4000-e000-000000000003',
   'Entregar muestra de 1 L de foliar calcio-boro', 'Coordinar con el agrónomo del bloque 4',
   '2026-11-18', '2026-11-03', '16:30:00'),
  ('b1000000-0000-4000-f000-000000000002', 'c1000000-0000-4000-a000-000000000003',
   'e1000000-0000-4000-b000-000000000007', 1, 2, 'a1000000-0000-4000-e000-000000000005',
   'Entregar muestra de Trichoderma', 'Entregada al agrónomo en la finca',
   '2026-10-30', '2026-10-30', '11:00:00'),
  ('b1000000-0000-4000-f000-000000000003', 'c1000000-0000-4000-a000-000000000009',
   'e1000000-0000-4000-b000-000000000003', 3, 1, 'a1000000-0000-4000-e000-000000000010',
   'Entregar 150 bultos de KCl en bodega de la finca', 'Camión con rampa; entrega en la mañana',
   '2026-11-24', '2026-11-12', '18:05:00'),
  ('b1000000-0000-4000-f000-000000000004', 'c1000000-0000-4000-a000-000000000005',
   'e1000000-0000-4000-b000-000000000001', 2, 1, 'a1000000-0000-4000-e000-000000000007',
   'Descuento del 5% por compras sobre 150 bultos de NPK', NULL,
   '2026-11-19', '2026-11-05', '15:40:00'),
  ('b1000000-0000-4000-f000-000000000005', 'c1000000-0000-4000-a000-000000000010',
   NULL, 4, 3, 'a1000000-0000-4000-e000-000000000018',
   'Conciliar saldo pendiente de la factura de julio', 'El cliente no respondió en la fecha acordada',
   '2026-10-30', '2026-11-02', '09:00:00'),
  ('b1000000-0000-4000-f000-000000000006', 'c1000000-0000-4000-a000-000000000002',
   'e1000000-0000-4000-b000-000000000004', 5, 2, NULL,
   'Entregar material POP de fungicida para el punto de venta', 'Afiches y pendones entregados',
   '2026-10-13', '2026-10-13', '15:00:00'),
  ('b1000000-0000-4000-f000-000000000007', 'c1000000-0000-4000-a000-000000000002',
   'e1000000-0000-4000-b000-000000000008', 1, 1, NULL,
   'Entregar muestra de foliar calcio-boro para dos camas de rosa', NULL,
   '2026-11-17', '2026-11-12', '17:10:00');

-- Los recordatorios se cargan después de las actividades y los compromisos,
-- ya que pueden estar relacionados con cualquiera de ellos.
INSERT INTO recordatorio
  (id_recordatorio, id_usuario, id_actividad, id_compromiso, fecha_aviso, mensaje, leido, enviado_push)
VALUES
  (1, 1, 'a1000000-0000-4000-e000-000000000011', NULL, '2026-11-16',
   'Hoy vence el control a 3 meses de Aguacates El Edén', FALSE, TRUE),
  (2, 1, 'a1000000-0000-4000-e000-000000000005', NULL, '2026-11-16',
   'Mañana: reunión con el gerente de Agroinversiones Hortícolas (La Esperanza)', FALSE, TRUE),
  (3, 1, 'a1000000-0000-4000-e000-000000000003', NULL, '2026-11-17',
   'Miércoles: entregar muestra de foliar a Flores La Sabana', FALSE, FALSE),
  (4, 1, 'a1000000-0000-4000-e000-000000000018', NULL, '2026-11-12',
   'Seguimiento vencido: Distribuidora Agro Eje Cafetero', TRUE, TRUE),
  (5, 1, NULL, 'b1000000-0000-4000-f000-000000000003', '2026-11-19',
   'Se acerca la fecha de entrega de potasio a Cafetera La Montaña', FALSE, FALSE),
  (6, 1, NULL, 'b1000000-0000-4000-f000-000000000007', '2026-11-16',
   'Entregar muestra de foliar a Floricultivos del Tequendama', FALSE, TRUE);

-- -----------------------------------------------------------------------------
-- 6. MÓDULO 5 | VENTAS REALIZADAS
-- Se guarda el detalle de las ventas, incluyendo cantidad, precio utilizado,
-- valor total, fecha y estado de cada operación.
-- El total corresponde a cantidad por precio unitario. Si no hay precio,
-- el valor total queda en NULL. También se conservan los precios históricos:
-- una venta anterior no cambia aunque después se actualice el precio del producto.
-- -----------------------------------------------------------------------------

INSERT INTO venta
  (id_venta, id_usuario, id_cliente, id_producto, id_estado_venta, id_oportunidad,
   presentacion, semana_anio, fecha, cantidad, precio_unitario, valor_total,
   fecha_cierre, fecha_actualizacion, hora_actualizacion)
VALUES
  ('a2000000-0000-4000-8000-000000000001', 1, 'c1000000-0000-4000-a000-000000000001',
   'e1000000-0000-4000-b000-000000000009', 2, NULL, 'Bolsa 25 kg', 32, '2026-08-04',
   30.00, 98000.00, 2940000.00, '2026-08-04', '2026-08-04', '17:00:00'),
  ('a2000000-0000-4000-8000-000000000002', 1, 'c1000000-0000-4000-a000-000000000001',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 37, '2026-09-08',
   20.00, 120000.00, 2400000.00, '2026-09-08', '2026-09-08', '17:00:00'),
  ('a2000000-0000-4000-8000-000000000003', 1, 'c1000000-0000-4000-a000-000000000001',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 41, '2026-10-06',
   25.00, 128000.00, 3200000.00, '2026-10-06', '2026-10-06', '17:00:00'),
  ('a2000000-0000-4000-8000-000000000004', 1, 'c1000000-0000-4000-a000-000000000002',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 38, '2026-09-15',
   40.00, 120000.00, 4800000.00, '2026-09-15', '2026-09-15', '16:30:00'),
  ('a2000000-0000-4000-8000-000000000005', 1, 'c1000000-0000-4000-a000-000000000002',
   'e1000000-0000-4000-b000-000000000004', 2, NULL, 'Bolsa 1 kg', 42, '2026-10-13',
   60.00, 48500.00, 2910000.00, '2026-10-13', '2026-10-13', '15:00:00'),
  ('a2000000-0000-4000-8000-000000000006', 1, 'c1000000-0000-4000-a000-000000000003',
   'e1000000-0000-4000-b000-000000000005', 2, NULL, 'Botella 1 L', 39, '2026-09-22',
   35.00, 62000.00, 2170000.00, '2026-09-22', '2026-09-22', '12:00:00'),
  ('a2000000-0000-4000-8000-000000000007', 1, 'c1000000-0000-4000-a000-000000000004',
   'e1000000-0000-4000-b000-000000000002', 2, NULL, 'Bulto 50 kg', 43, '2026-10-20',
   50.00, 135000.00, 6750000.00, '2026-10-20', '2026-10-20', '09:15:00'),
  ('a2000000-0000-4000-8000-000000000008', 1, 'c1000000-0000-4000-a000-000000000005',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 35, '2026-08-25',
   100.00, 120000.00, 12000000.00, '2026-08-25', '2026-08-25', '14:00:00'),
  ('a2000000-0000-4000-8000-000000000009', 1, 'c1000000-0000-4000-a000-000000000005',
   'e1000000-0000-4000-b000-000000000002', 2, NULL, 'Bulto 50 kg', 44, '2026-10-27',
   80.00, 135000.00, 10800000.00, '2026-10-27', '2026-10-27', '14:00:00'),
  ('a2000000-0000-4000-8000-000000000010', 1, 'c1000000-0000-4000-a000-000000000006',
   'e1000000-0000-4000-b000-000000000006', 2, NULL, 'Garrafa 20 L', 41, '2026-10-05',
   12.00, 310000.00, 3720000.00, '2026-10-05', '2026-10-05', '10:30:00'),
  ('a2000000-0000-4000-8000-000000000011', 1, 'c1000000-0000-4000-a000-000000000007',
   'e1000000-0000-4000-b000-000000000010', 2, NULL, 'Bulto 25 kg', 40, '2026-09-29',
   90.00, 118000.00, 10620000.00, '2026-09-29', '2026-09-29', '13:00:00'),
  ('a2000000-0000-4000-8000-000000000012', 1, 'c1000000-0000-4000-a000-000000000008',
   'e1000000-0000-4000-b000-000000000003', 2, NULL, 'Bulto 50 kg', 36, '2026-09-01',
   60.00, 142000.00, 8520000.00, '2026-09-01', '2026-09-01', '10:00:00'),
  ('a2000000-0000-4000-8000-000000000013', 1, 'c1000000-0000-4000-a000-000000000009',
   'e1000000-0000-4000-b000-000000000003', 1, '01000000-0000-4000-9000-000000000003',
   'Bulto 50 kg', 46, '2026-11-12',
   150.00, 142000.00, 21300000.00, NULL, '2026-11-12', '18:00:00'),
  ('a2000000-0000-4000-8000-000000000014', 1, 'c1000000-0000-4000-a000-000000000009',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 42, '2026-10-12',
   120.00, 128000.00, 15360000.00, '2026-10-12', '2026-10-12', '12:00:00'),
  ('a2000000-0000-4000-8000-000000000015', 1, 'c1000000-0000-4000-a000-000000000012',
   'e1000000-0000-4000-b000-000000000002', 1, '01000000-0000-4000-9000-000000000006',
   'Bulto 50 kg', 46, '2026-11-09',
   100.00, 135000.00, 13500000.00, NULL, '2026-11-09', '14:55:00'),
  ('a2000000-0000-4000-8000-000000000016', 1, 'c1000000-0000-4000-a000-000000000010',
   'e1000000-0000-4000-b000-000000000004', 2, NULL, 'Bolsa 1 kg', 29, '2026-07-14',
   30.00, 48500.00, 1455000.00, '2026-07-14', '2026-07-14', '12:25:00'),
  ('a2000000-0000-4000-8000-000000000017', 1, 'c1000000-0000-4000-a000-000000000003',
   'e1000000-0000-4000-b000-000000000007', 1, '01000000-0000-4000-9000-000000000005', 'Bolsa 500 g', 46, '2026-11-10',
   20.00, NULL, NULL, NULL, '2026-11-10', '11:40:00');

-- -----------------------------------------------------------------------------
-- 7. MÓDULO 6 | COMPRAS PROYECTADAS
-- Esta información sirve como presupuesto de compras futuras por cliente,
-- producto, año y mes. La cantidad ajustada solo se diligencia cuando el RTC
-- modifica la cantidad que se había proyectado inicialmente.
-- -----------------------------------------------------------------------------

INSERT INTO compra_proyectada
  (id_compra_proyectada, id_cliente, id_producto, anio, mes, cantidad_proyectada, cantidad_ajustada,
   fecha_actualizacion, hora_actualizacion)
VALUES
  (1, 'c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000001', 2026, 12, 25.00, 30.00, '2026-11-05', '16:50:00'),
  (2, 'c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000001', 2027, 1, 25.00, NULL, '2026-10-05', '09:00:00'),
  (3, 'c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000001', 2027, 2, 25.00, NULL, '2026-10-05', '09:00:00'),
  (4, 'c1000000-0000-4000-a000-000000000002', 'e1000000-0000-4000-b000-000000000001', 2026, 12, 40.00, NULL, '2026-10-13', '09:00:00'),
  (5, 'c1000000-0000-4000-a000-000000000005', 'e1000000-0000-4000-b000-000000000001', 2026, 12, 100.00, 120.00, '2026-11-05', '15:45:00'),
  (6, 'c1000000-0000-4000-a000-000000000005', 'e1000000-0000-4000-b000-000000000002', 2026, 12, 80.00, NULL, '2026-10-27', '09:00:00'),
  (7, 'c1000000-0000-4000-a000-000000000009', 'e1000000-0000-4000-b000-000000000003', 2026, 12, 150.00, NULL, '2026-11-10', '09:00:00'),
  (8, 'c1000000-0000-4000-a000-000000000009', 'e1000000-0000-4000-b000-000000000001', 2026, 12, 120.00, 100.00, '2026-11-12', '18:10:00'),
  (9, 'c1000000-0000-4000-a000-000000000012', 'e1000000-0000-4000-b000-000000000002', 2026, 12, 100.00, NULL, '2026-11-09', '09:00:00');

-- -----------------------------------------------------------------------------
-- 8. MÓDULO 7 | IMPORTACIONES Y AUDITORÍA
-- Al final se registran las importaciones de archivos y los eventos importantes
-- realizados por los usuarios, para dejar constancia de la actividad del sistema.
-- -----------------------------------------------------------------------------

INSERT INTO importacion
  (id_importacion, id_usuario, id_estado_importacion, nombre_archivo, fecha, hora,
   registros_nuevos, registros_actualizados, registros_omitidos, registros_por_resolver,
   registros_con_error)
VALUES
  (1, 1, 2, 'Clientes_RTC_Enero2026.xlsx', '2026-01-16', '09:10:00', 350, 0, 0, 0, 3),
  (2, 1, 2, 'Ventas_RTC_Octubre2026.xlsx', '2026-11-01', '08:20:00', 148, 12, 25, 0, 2),
  (3, 1, 3, 'Ventas_RTC_Noviembre2026.xlsx', '2026-11-14', '19:45:00', 0, 0, 0, 0, 0),
  (4, 1, 1, 'Clientes_RTC_Noviembre2026.xlsx', '2026-11-16', '10:15:00', 5, 8, 20, 3, 1);

INSERT INTO registro_auditoria (id_auditoria, id_usuario, id_tipo_evento, fecha, hora, detalle) VALUES
  (1, 1, 1, '2026-11-16', '07:45:00', 'Inicio de sesión desde Android'),
  (2, 2, 1, '2026-11-16', '10:20:00', 'Cuenta bloqueada tras 5 intentos fallidos consecutivos'),
  (3, 1, 2, '2026-11-10', '14:00:00', 'Solicitud de enlace de recuperación de contraseña'),
  (4, 1, 3, '2026-11-02', '15:10:00', 'Carga de documento RUT del cliente Agroinsumos Villavicencio'),
  (5, 1, 4, '2026-11-03', '09:30:00', 'Eliminación de documento duplicado de Flores La Sabana'),
  (6, 1, 5, '2026-11-01', '08:20:00', 'Importación confirmada: Ventas_RTC_Octubre2026.xlsx'),
  (7, 1, 6, '2026-09-08', '17:00:00', 'Cierre de venta a2000000-...-0002'),
  (8, 1, 6, '2026-10-27', '14:00:00', 'Cierre de venta a2000000-...-0009');
  
-- -----------------------------------------------------------------------------
-- 9. VISTAS Y CONSULTAS POR REQUISITO
-- Cada requisito funcional del SyRS que se puede comprobar con datos tiene aquí
-- una vista o una consulta, organizadas por grupo de requisitos. Al final se
-- incluyen los requisitos de seguridad que dejan rastro en la base de datos.
--
-- Cada bloque indica el requisito, si es una VISTA o una CONSULTA y lo que
-- muestra. Después de cada vista hay un SELECT de prueba.
--
-- No tienen vista ni consulta porque no se guardan en la base de datos:
-- SYS-FR-004, 005 y 006 (manejo de la sesión), SYS-FR-016 (compresión de
-- imágenes), SYS-FR-072 a 075 y 078 a 080 (funcionamiento sin conexión e
-- instalación como PWA). SYS-FR-076 se comprueba con la consulta de
-- SYS-FR-068, porque ambas revisan el identificador de los registros.
-- De SYS-FR-090 solo se comprueba lo que queda guardado: el aviso de la vista
-- previa lo muestra la aplicación. En SYS-FR-096 la aplicación valida la contraseña
-- actual y las reglas de la nueva (SYS-SEC-003); aquí solo se revisa el hash.
-- -----------------------------------------------------------------------------

-- Parámetros que usan las consultas. Cambiando estos valores se puede probar
-- el sistema en otra fecha o con otro usuario. Las vistas no los necesitan.
SET @momento_referencia = CAST('2026-11-16 10:30:00' AS DATETIME);
SET @fecha_referencia = DATE(@momento_referencia);
SET @id_usuario_sesion = 1;
SET @mes_calendario = @fecha_referencia;

-- -----------------------------------------------------------------------------
-- 9.1 CUENTA Y ACCESO (SYS-FR-001 a 007 y 094 a 096)
-- -----------------------------------------------------------------------------

-- SYS-FR-001 | Registrar una cuenta de RTC con correo y contraseña.
-- VISTA: cuentas registradas, si el correo ya fue verificado y la fecha en que
-- aceptaron el tratamiento de datos personales (SYS-SEC-014).
CREATE OR REPLACE VIEW v_cuentas_rtc AS
SELECT
  u.id_usuario,
  u.nombre,
  u.correo,
  CASE WHEN u.correo_verificado THEN 'Verificada' ELSE 'Sin verificar' END AS estado_cuenta,
  u.fecha_autorizacion_datos
FROM usuario u;

SELECT * FROM v_cuentas_rtc;

-- SYS-FR-002 | Enviar enlace de verificación y habilitar la cuenta al confirmarlo.
-- CONSULTA: enlaces de verificación enviados, su vigencia en horas (24 horas
-- según SYS-SEC-005) y si el usuario ya confirmó el correo.
SELECT
  u.nombre,
  u.correo,
  tu.fecha_creacion AS fecha_envio,
  TIMESTAMPDIFF(HOUR,
                TIMESTAMP(tu.fecha_creacion, tu.hora_creacion),
                TIMESTAMP(tu.fecha_vencimiento, tu.hora_vencimiento)) AS horas_de_vigencia,
  CASE WHEN tu.usado THEN 'Sí' ELSE 'No' END AS enlace_usado,
  CASE WHEN u.correo_verificado THEN 'Habilitada' ELSE 'Sin habilitar' END AS cuenta
FROM usuario u
INNER JOIN token_usuario tu
  ON tu.id_usuario = u.id_usuario
INNER JOIN tipo_token tt
  ON tu.id_tipo_token = tt.id_tipo_token
WHERE tt.nombre = 'Verificación de correo';

-- SYS-FR-003 | Iniciar sesión con correo y contraseña.
-- CONSULTA: busca la cuenta por correo y solo la devuelve si el correo está
-- verificado y no está bloqueada. La contraseña la compara la aplicación contra
-- el hash bcrypt; aquí nunca se consulta en texto plano.
SELECT
  id_usuario,
  nombre,
  correo
FROM usuario
WHERE correo = 'rtc.demo@agrodata.test'
  AND correo_verificado = TRUE
  AND NOT (intentos_fallidos >= 5
           AND TIMESTAMP(fecha_bloqueo, hora_bloqueo) + INTERVAL 15 MINUTE > @momento_referencia);

-- SYS-FR-007 | Recuperar la contraseña con un enlace de un solo uso.
-- CONSULTA: enlaces de recuperación con su vigencia en minutos (30 según
-- SYS-SEC-005) y su estado a la fecha de referencia: usado, vencido o vigente.
SELECT
  u.correo,
  tu.fecha_creacion,
  tu.hora_creacion,
  TIMESTAMPDIFF(MINUTE,
                TIMESTAMP(tu.fecha_creacion, tu.hora_creacion),
                TIMESTAMP(tu.fecha_vencimiento, tu.hora_vencimiento)) AS minutos_de_vigencia,
  CASE
    WHEN tu.usado THEN 'Usado'
    WHEN TIMESTAMP(tu.fecha_vencimiento, tu.hora_vencimiento) < @momento_referencia THEN 'Vencido'
    ELSE 'Vigente'
  END AS estado_enlace
FROM token_usuario tu
INNER JOIN usuario u
  ON tu.id_usuario = u.id_usuario
INNER JOIN tipo_token tt
  ON tu.id_tipo_token = tt.id_tipo_token
WHERE tt.nombre = 'Recuperación de contraseña'
ORDER BY tu.fecha_creacion, tu.hora_creacion;

-- SYS-FR-094 | Consultar y editar los datos del perfil (nombre).
-- CONSULTA: datos del perfil del usuario en sesión. Después se cambia el nombre
-- dentro de una transacción y se deshace con ROLLBACK para no alterar los datos.
SELECT
  nombre,
  correo,
  fecha_autorizacion_datos
FROM usuario
WHERE id_usuario = @id_usuario_sesion;

START TRANSACTION;

UPDATE usuario
SET nombre = 'Laura Martínez Rojas'
WHERE id_usuario = @id_usuario_sesion;

SELECT
  nombre AS nombre_editado,
  correo
FROM usuario
WHERE id_usuario = @id_usuario_sesion;

ROLLBACK;

-- SYS-FR-095 | Cambiar el correo con un enlace de verificación al correo nuevo.
-- CONSULTA: cambios de correo pendientes con el estado del enlace a la fecha de
-- referencia. El correo anterior sigue siendo el de la cuenta (columna correo)
-- hasta que se confirme el nuevo (columna correo_pendiente).
SELECT
  u.correo AS correo_actual,
  u.correo_pendiente AS correo_nuevo,
  tu.fecha_creacion AS fecha_envio,
  CASE
    WHEN tu.usado THEN 'Usado'
    WHEN TIMESTAMP(tu.fecha_vencimiento, tu.hora_vencimiento) < @momento_referencia THEN 'Vencido'
    ELSE 'Vigente'
  END AS estado_enlace,
  'Correo actual' AS correo_con_el_que_ingresa
FROM usuario u
INNER JOIN token_usuario tu
  ON tu.id_usuario = u.id_usuario
INNER JOIN tipo_token tt
  ON tu.id_tipo_token = tt.id_tipo_token
WHERE tt.nombre = 'Cambio de correo'
  AND u.correo_pendiente IS NOT NULL;

-- SYS-FR-096 | Cambiar la contraseña con la sesión iniciada.
-- CONSULTA (a): contraseñas que no estén guardadas como hash bcrypt. Resultado
-- esperado: vacío.
SELECT
  correo,
  LEFT(contrasena_hash, 7) AS algoritmo_y_costo,
  CHAR_LENGTH(contrasena_hash) AS largo_hash
FROM usuario
WHERE contrasena_hash NOT LIKE '$2b$12$%'
   OR CHAR_LENGTH(contrasena_hash) <> 60;

-- CONSULTA (b): cambio de contraseña dentro de una transacción. El hash nuevo es
-- de ejemplo y el ROLLBACK deja la contraseña como estaba.
SET @hash_anterior = (SELECT contrasena_hash
                      FROM usuario
                      WHERE id_usuario = @id_usuario_sesion);

START TRANSACTION;

UPDATE usuario
SET contrasena_hash = '$2b$12$Q7mZr1VdE4kT8xLw0cJ2uOa5nHsYb3pGiF6eKvR9tXyWqNzA1dMhC'
WHERE id_usuario = @id_usuario_sesion;

SELECT
  correo,
  CASE WHEN contrasena_hash <> @hash_anterior THEN 'Cambió' ELSE 'Sin cambio' END AS resultado,
  CHAR_LENGTH(contrasena_hash) AS largo_hash
FROM usuario
WHERE id_usuario = @id_usuario_sesion;

ROLLBACK;

-- -----------------------------------------------------------------------------
-- 9.2 CLIENTES, PROSPECTOS Y DOCUMENTOS (SYS-FR-008 a 025, 086, 087, 092 y 093)
-- -----------------------------------------------------------------------------

-- SYS-FR-008 | Crear la ficha de un cliente.
-- VISTA: ficha completa del cliente con NIT y dígito de verificación, grupo,
-- target, zona, departamento, municipio, unidad de negocio, tipo, estado y si
-- tiene ubicación guardada. La zona y el departamento salen del municipio.
CREATE OR REPLACE VIEW v_ficha_cliente AS
SELECT
  c.id_cliente,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  c.nit,
  c.dv,
  c.grupo,
  tg.nombre AS target,
  c.numero_excel,
  z.nombre AS zona,
  d.nombre AS departamento,
  m.nombre AS municipio,
  un.nombre AS unidad_negocio,
  tc.nombre AS tipo_cliente,
  ec.nombre AS estado_cliente,
  c.frecuencia_compra_dias,
  CASE
    WHEN c.latitud IS NULL OR c.longitud IS NULL THEN 'Sin ubicación'
    ELSE 'Con ubicación'
  END AS ubicacion,
  c.fecha_registro,
  c.fecha_actualizacion
FROM cliente c
INNER JOIN municipio m
  ON c.id_municipio = m.id_municipio
INNER JOIN departamento d
  ON m.id_departamento = d.id_departamento
INNER JOIN zona z
  ON m.id_zona = z.id_zona
INNER JOIN unidad_negocio un
  ON c.id_unidad_negocio = un.id_unidad_negocio
INNER JOIN tipo_cliente tc
  ON c.id_tipo_cliente = tc.id_tipo_cliente
INNER JOIN estado_cliente ec
  ON c.id_estado_cliente = ec.id_estado_cliente
LEFT JOIN target_cliente tg
  ON c.id_target = tg.id_target;

SELECT * FROM v_ficha_cliente;

-- SYS-FR-009 | Elegir departamento y municipio desde una lista.
-- CONSULTA: municipios agrupados por departamento, que es lo que alimenta las
-- listas desplegables. La aplicación no deja digitar estos campos.
SELECT
  d.nombre AS departamento,
  m.nombre AS municipio
FROM municipio m
INNER JOIN departamento d
  ON m.id_departamento = d.id_departamento
ORDER BY d.nombre, m.nombre;

-- SYS-FR-010 | Editar la ficha de un cliente.
-- CONSULTA: clientes cuya ficha se modificó después del día en que se
-- registraron, del más reciente al más antiguo.
SELECT
  nombre_empresa_finca AS cliente,
  fecha_registro,
  fecha_actualizacion,
  hora_actualizacion
FROM cliente
WHERE fecha_actualizacion > fecha_registro
ORDER BY fecha_actualizacion DESC, hora_actualizacion DESC;

-- SYS-FR-011 | Registrar el tipo de cultivo y los productos de interés.
-- VISTA: una fila por cliente con sus cultivos y productos de interés. Cada
-- lista se arma con una subconsulta para que no se multipliquen las filas.
CREATE OR REPLACE VIEW v_cliente_cultivos_productos AS
SELECT
  c.id_cliente,
  c.nombre_empresa_finca AS cliente,
  (SELECT GROUP_CONCAT(tcu.nombre ORDER BY tcu.nombre SEPARATOR ', ')
   FROM cliente_cultivo cc
   INNER JOIN tipo_cultivo tcu
     ON cc.id_tipo_cultivo = tcu.id_tipo_cultivo
   WHERE cc.id_cliente = c.id_cliente) AS cultivos,
  (SELECT GROUP_CONCAT(p.nombre ORDER BY p.nombre SEPARATOR ', ')
   FROM cliente_producto_interes cpi
   INNER JOIN producto p
     ON cpi.id_producto = p.id_producto
   WHERE cpi.id_cliente = c.id_cliente) AS productos_de_interes
FROM cliente c;

SELECT * FROM v_cliente_cultivos_productos;

-- SYS-FR-012 | Marcar a un cliente como activo, inactivo o potencial.
-- CONSULTA: cantidad de clientes en cada estado.
SELECT
  ec.nombre AS estado,
  COUNT(c.id_cliente) AS total_clientes
FROM estado_cliente ec
LEFT JOIN cliente c
  ON c.id_estado_cliente = ec.id_estado_cliente
GROUP BY ec.id_estado_cliente, ec.nombre;

-- SYS-FR-013 | Buscar y filtrar clientes por nombre, NIT, finca, zona, grupo, tipo y estado.
-- CONSULTA: se apoya en la vista de la ficha. Para probar otro filtro basta
-- con cambiar los valores del WHERE.
SELECT
  cliente,
  nit,
  grupo,
  zona,
  tipo_cliente,
  estado_cliente
FROM v_ficha_cliente
WHERE cliente LIKE '%Agro%'
  AND zona = 'Antioquia'
  AND tipo_cliente = 'B2B'
  AND estado_cliente = 'Activo';

-- SYS-FR-014 | Cargar documentos opcionales en PDF, JPG o PNG de hasta 5 MB.
-- VISTA: documentos de cada cliente con su formato (vacío si aún no se carga), estado, tamaño en MB y si
-- cumple el límite de 5 MB (5.242.880 bytes).
CREATE OR REPLACE VIEW v_documentos_cliente AS
SELECT
  dc.id_documento,
  c.id_cliente,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  td.nombre AS tipo_documento,
  fa.nombre AS formato,
  ed.nombre AS estado_documento,
  dc.nombre_archivo,
  ROUND(dc.tamano_bytes / 1048576, 2) AS tamano_mb,
  CASE
    WHEN dc.tamano_bytes IS NULL THEN 'Sin archivo'
    WHEN dc.tamano_bytes <= 5242880 THEN 'Cumple'
    ELSE 'Excede 5 MB'
  END AS limite_5mb,
  dc.fecha_carga
FROM documento_cliente dc
INNER JOIN cliente c
  ON dc.id_cliente = c.id_cliente
INNER JOIN tipo_documento td
  ON dc.id_tipo_documento = td.id_tipo_documento
LEFT JOIN formato_archivo fa
  ON dc.id_formato_archivo = fa.id_formato_archivo
INNER JOIN estado_documento ed
  ON dc.id_estado_documento = ed.id_estado_documento;

SELECT * FROM v_documentos_cliente;

-- SYS-FR-015 | Un solo documento por tipo y por cliente.
-- CONSULTA: busca clientes con más de un documento del mismo tipo. El
-- resultado esperado es vacío.
SELECT
  c.nombre_empresa_finca AS cliente,
  td.nombre AS tipo_documento,
  COUNT(*) AS documentos
FROM documento_cliente dc
INNER JOIN cliente c
  ON dc.id_cliente = c.id_cliente
INNER JOIN tipo_documento td
  ON dc.id_tipo_documento = td.id_tipo_documento
GROUP BY dc.id_cliente, c.nombre_empresa_finca, dc.id_tipo_documento, td.nombre
HAVING COUNT(*) > 1;

-- SYS-FR-017 | Mostrar cada documento como cargado o sin cargar en la lista.
-- VISTA: una columna por tipo de documento. Si el cliente no tiene registro de
-- ese documento, también aparece como "Sin cargar".
CREATE OR REPLACE VIEW v_estado_documentos_cliente AS
SELECT
  c.id_cliente,
  c.nombre_empresa_finca AS cliente,
  COALESCE(MAX(CASE WHEN td.nombre = 'RUT' THEN ed.nombre END), 'Sin cargar') AS rut,
  COALESCE(MAX(CASE WHEN td.nombre = 'Cámara de Comercio' THEN ed.nombre END), 'Sin cargar') AS camara_comercio,
  COALESCE(MAX(CASE WHEN td.nombre = 'Cédula del representante legal' THEN ed.nombre END), 'Sin cargar') AS cedula_rep_legal,
  COALESCE(MAX(CASE WHEN td.nombre = 'Certificación bancaria' THEN ed.nombre END), 'Sin cargar') AS certificacion_bancaria
FROM cliente c
LEFT JOIN documento_cliente dc
  ON dc.id_cliente = c.id_cliente
LEFT JOIN tipo_documento td
  ON dc.id_tipo_documento = td.id_tipo_documento
LEFT JOIN estado_documento ed
  ON dc.id_estado_documento = ed.id_estado_documento
GROUP BY c.id_cliente, c.nombre_empresa_finca;

SELECT * FROM v_estado_documentos_cliente;

-- SYS-FR-018 | No generar alertas ni bloqueos por documentos sin cargar.
-- CONSULTA: clientes con documentos "Sin cargar" que, aun así, tienen
-- actividades pendientes. Esto muestra que pueden seguir operando.
SELECT
  c.nombre_empresa_finca AS cliente,
  (SELECT COUNT(*)
   FROM documento_cliente dc
   WHERE dc.id_cliente = c.id_cliente
     AND dc.id_estado_documento = 2) AS documentos_sin_cargar,
  (SELECT COUNT(*)
   FROM actividad a
   WHERE a.id_cliente = c.id_cliente
     AND a.id_estado_actividad = 1) AS actividades_pendientes
FROM cliente c
WHERE EXISTS (
  SELECT 1
  FROM documento_cliente dc2
  WHERE dc2.id_cliente = c.id_cliente
    AND dc2.id_estado_documento = 2
);

-- SYS-FR-019 | Consultar y descargar un documento solo el RTC propietario.
-- CONSULTA: documentos cargados de los clientes del usuario en sesión. Si se
-- cambia @id_usuario_sesion por otro usuario, no devuelve ningún documento.
SELECT
  c.nombre_empresa_finca AS cliente,
  td.nombre AS tipo_documento,
  dc.nombre_archivo,
  dc.referencia_almacenamiento
FROM documento_cliente dc
INNER JOIN cliente c
  ON dc.id_cliente = c.id_cliente
INNER JOIN tipo_documento td
  ON dc.id_tipo_documento = td.id_tipo_documento
WHERE c.id_usuario = @id_usuario_sesion
  AND dc.id_estado_documento = 1;

-- SYS-FR-020 | Mostrar la ubicación de los clientes en un mapa e indicar cuáles
-- no tienen ubicación.
-- CONSULTA (a): clientes con latitud y longitud guardadas, que son los que se
-- dibujan en el mapa.
SELECT
  nombre_empresa_finca AS cliente,
  latitud,
  longitud
FROM cliente
WHERE latitud IS NOT NULL
  AND longitud IS NOT NULL;

-- CONSULTA (b): clientes sin ubicación, que la aplicación debe señalar.
SELECT
  nombre_empresa_finca AS cliente
FROM cliente
WHERE latitud IS NULL
   OR longitud IS NULL;

-- SYS-FR-021 | Registrar prospectos diferenciados de los clientes.
-- VISTA: prospectos con su ubicación, modelo de negocio, sector y si ya se
-- convirtieron en cliente.
CREATE OR REPLACE VIEW v_prospectos AS
SELECT
  p.id_prospecto,
  p.id_usuario,
  p.nombre,
  p.nit,
  p.telefono,
  p.correo,
  m.nombre AS municipio,
  mn.nombre AS modelo_negocio,
  s.nombre AS sector,
  CASE WHEN p.id_cliente IS NULL THEN 'Prospecto' ELSE 'Convertido en cliente' END AS situacion,
  p.fecha_registro
FROM prospecto p
LEFT JOIN municipio m
  ON p.id_municipio = m.id_municipio
LEFT JOIN modelo_negocio mn
  ON p.id_modelo_negocio = mn.id_modelo_negocio
LEFT JOIN sector s
  ON p.id_sector = s.id_sector;

SELECT * FROM v_prospectos;

-- SYS-FR-022 | Clasificar prospectos por modelo de negocio y sector.
-- CONSULTA: cantidad de prospectos por cada combinación.
SELECT
  mn.nombre AS modelo_negocio,
  s.nombre AS sector,
  COUNT(*) AS total_prospectos
FROM prospecto p
INNER JOIN modelo_negocio mn
  ON p.id_modelo_negocio = mn.id_modelo_negocio
INNER JOIN sector s
  ON p.id_sector = s.id_sector
GROUP BY mn.nombre, s.nombre
ORDER BY mn.nombre, s.nombre;

-- SYS-FR-023 | Impedir prospectos duplicados.
-- CONSULTA (a): prospectos con el mismo NIT repetido. Resultado esperado: vacío.
SELECT
  nit,
  COUNT(*) AS veces
FROM prospecto
WHERE nit IS NOT NULL
GROUP BY nit
HAVING COUNT(*) > 1;

-- CONSULTA (b): prospectos que todavía no son clientes pero cuyo NIT ya existe
-- como cliente. Resultado esperado: vacío.
SELECT
  p.nombre AS prospecto,
  p.nit,
  c.nombre_empresa_finca AS cliente_existente
FROM prospecto p
INNER JOIN cliente c
  ON c.nit = p.nit
WHERE p.id_cliente IS NULL;

-- SYS-FR-024 | Registrar contactos y seguimientos de un prospecto.
-- VISTA: por prospecto, cuántos contactos y seguimientos tiene y la fecha del
-- último seguimiento.
CREATE OR REPLACE VIEW v_prospecto_historial AS
SELECT
  p.id_prospecto,
  p.nombre AS prospecto,
  (SELECT COUNT(*)
   FROM prospecto_contacto pc
   WHERE pc.id_prospecto = p.id_prospecto) AS contactos,
  (SELECT COUNT(*)
   FROM prospecto_seguimiento ps
   WHERE ps.id_prospecto = p.id_prospecto) AS seguimientos,
  (SELECT MAX(ps.fecha)
   FROM prospecto_seguimiento ps
   WHERE ps.id_prospecto = p.id_prospecto) AS ultimo_seguimiento
FROM prospecto p;

SELECT * FROM v_prospecto_historial;

-- SYS-FR-025 | Convertir un prospecto en cliente conservando sus seguimientos.
-- CONSULTA: prospectos convertidos, el cliente que quedó y los seguimientos
-- que se conservaron.
SELECT
  p.nombre AS prospecto,
  c.nombre_empresa_finca AS cliente_resultante,
  p.fecha_registro AS fecha_como_prospecto,
  c.fecha_registro AS fecha_como_cliente,
  (SELECT COUNT(*)
   FROM prospecto_seguimiento ps
   WHERE ps.id_prospecto = p.id_prospecto) AS seguimientos_conservados
FROM prospecto p
INNER JOIN cliente c
  ON p.id_cliente = c.id_cliente;

-- SYS-FR-086 | Más de un cliente con el mismo NIT, cada uno identificado por NIT
-- más finca, sin repetir las dos cosas juntas.
-- CONSULTA (a): clientes que comparten NIT, cada uno con su finca y su grupo.
-- Resultado esperado: las dos fincas de Agroinversiones Hortícolas.
SELECT
  c.nit,
  c.dv,
  c.nombre_empresa_finca AS finca,
  c.grupo
FROM cliente c
WHERE c.id_usuario = @id_usuario_sesion
  AND EXISTS (
    SELECT 1
    FROM cliente c2
    WHERE c2.id_usuario = c.id_usuario
      AND c2.nit_normalizado = c.nit_normalizado
      AND c2.id_cliente <> c.id_cliente
  )
ORDER BY c.nit, c.nombre_empresa_finca;

-- CONSULTA (b): el mismo NIT con la misma finca más de una vez. Resultado
-- esperado: vacío.
SELECT
  nit_normalizado,
  finca_normalizada,
  COUNT(*) AS repeticiones
FROM cliente
GROUP BY id_usuario, nit_normalizado, finca_normalizada
HAVING COUNT(*) > 1;

-- SYS-FR-087 | Estado de uso del producto por cliente (en uso, sin uso o no
-- codificado), visible en la ficha.
-- VISTA: productos de cada cliente con su estado de uso. Si todavía no se ha
-- definido aparece como "Sin definir".
CREATE OR REPLACE VIEW v_estado_uso_producto AS
SELECT
  c.id_cliente,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  p.presentacion,
  COALESCE(eu.nombre, 'Sin definir') AS estado_de_uso
FROM cliente_producto_interes cpi
INNER JOIN cliente c
  ON cpi.id_cliente = c.id_cliente
INNER JOIN producto p
  ON cpi.id_producto = p.id_producto
LEFT JOIN estado_uso_producto eu
  ON cpi.id_estado_uso = eu.id_estado_uso;

SELECT * FROM v_estado_uso_producto ORDER BY cliente, producto;

-- SYS-FR-092 | Guardar la ubicación del cliente con el GPS del celular.
-- CONSULTA: clientes con y sin ubicación y la fecha en que se guardó.
SELECT
  nombre_empresa_finca AS cliente,
  latitud,
  longitud,
  fecha_captura_ubicacion,
  CASE
    WHEN latitud IS NULL AND longitud IS NULL THEN 'Sin ubicación'
    ELSE 'Con ubicación'
  END AS situacion
FROM cliente
ORDER BY situacion, nombre_empresa_finca;

-- SYS-FR-093 | Guardar la ubicación sin conexión y sincronizarla al recuperarla.
-- Al sincronizar, la ficha queda con la fecha y hora de la última modificación,
-- así que la captura nunca debería ser posterior a esa fecha.
-- CONSULTA: revisión de las ubicaciones guardadas. Resultado esperado: todas
-- "Coherente".
SELECT
  nombre_empresa_finca AS cliente,
  fecha_captura_ubicacion,
  fecha_actualizacion,
  CASE
    WHEN (latitud IS NULL) <> (longitud IS NULL) THEN 'Falta una de las dos coordenadas'
    WHEN fecha_captura_ubicacion IS NULL THEN 'Coordenadas sin fecha de captura'
    WHEN fecha_captura_ubicacion > fecha_actualizacion THEN 'Captura posterior a la última actualización'
    ELSE 'Coherente'
  END AS revision
FROM cliente
WHERE latitud IS NOT NULL
   OR longitud IS NOT NULL
ORDER BY revision, nombre_empresa_finca;

-- -----------------------------------------------------------------------------
-- 9.3 AGENDA Y VISITAS (SYS-FR-026 a 033 y 081 a 085)
-- -----------------------------------------------------------------------------

-- SYS-FR-026 | Programar una visita con fecha, semana del año y objetivo.
-- CONSULTA: visitas que están pendientes, con su fecha, semana y objetivo.
SELECT
  c.nombre_empresa_finca AS cliente,
  a.fecha_programada,
  a.semana_anio,
  a.objetivo
FROM actividad a
INNER JOIN cliente c
  ON a.id_cliente = c.id_cliente
INNER JOIN tipo_actividad ta
  ON a.id_tipo_actividad = ta.id_tipo_actividad
INNER JOIN estado_actividad ea
  ON a.id_estado_actividad = ea.id_estado_actividad
WHERE ta.nombre = 'Visita'
  AND ea.nombre = 'Pendiente'
ORDER BY a.fecha_programada;

-- SYS-FR-027 | Mostrar la agenda organizada por semana del año.
-- VISTA: todas las actividades con su año y semana ISO.
CREATE OR REPLACE VIEW v_agenda_semanal AS
SELECT
  a.id_actividad,
  a.id_usuario,
  YEAR(a.fecha_programada) AS anio,
  a.semana_anio,
  a.fecha_programada,
  c.nombre_empresa_finca AS cliente,
  ta.nombre AS tipo_actividad,
  ea.nombre AS estado_actividad,
  a.objetivo
FROM actividad a
INNER JOIN cliente c
  ON a.id_cliente = c.id_cliente
INNER JOIN tipo_actividad ta
  ON a.id_tipo_actividad = ta.id_tipo_actividad
INNER JOIN estado_actividad ea
  ON a.id_estado_actividad = ea.id_estado_actividad;

-- Agenda de la semana de la fecha de referencia (semana ISO 47)
SELECT
  fecha_programada,
  cliente,
  tipo_actividad,
  estado_actividad,
  objetivo
FROM v_agenda_semanal
WHERE id_usuario = @id_usuario_sesion
  AND anio = YEAR(@fecha_referencia)
  AND semana_anio = WEEK(@fecha_referencia, 3)
ORDER BY fecha_programada;

-- SYS-FR-028 | Consultar las próximas actividades y los compromisos pendientes.
-- CONSULTA: une las actividades pendientes desde la fecha de referencia con los
-- compromisos pendientes, ordenados por fecha.
SELECT
  'Actividad' AS tipo_registro,
  c.nombre_empresa_finca AS cliente,
  ta.nombre AS detalle,
  a.objetivo AS descripcion,
  a.fecha_programada AS fecha
FROM actividad a
INNER JOIN cliente c
  ON a.id_cliente = c.id_cliente
INNER JOIN tipo_actividad ta
  ON a.id_tipo_actividad = ta.id_tipo_actividad
WHERE a.id_usuario = @id_usuario_sesion
  AND a.id_estado_actividad = 1
  AND a.fecha_programada >= @fecha_referencia
UNION ALL
SELECT
  'Compromiso',
  c.nombre_empresa_finca,
  tco.nombre,
  co.descripcion,
  co.fecha_compromiso
FROM compromiso co
INNER JOIN cliente c
  ON co.id_cliente = c.id_cliente
INNER JOIN tipo_compromiso tco
  ON co.id_tipo_compromiso = tco.id_tipo_compromiso
WHERE c.id_usuario = @id_usuario_sesion
  AND co.id_estado_compromiso = 1
ORDER BY fecha;

-- SYS-FR-029 | Registrar el resultado de una visita.
-- VISTA: visitas realizadas con su resultado y las notas del RTC. Las visitas
-- importadas del Excel no tienen resultado de la lista (SYS-FR-089); por eso se
-- unen con LEFT JOIN y aparecen como "Sin resultado (nota libre)".
CREATE OR REPLACE VIEW v_resultados_visita AS
SELECT
  a.id_actividad,
  c.nombre_empresa_finca AS cliente,
  ta.nombre AS tipo_actividad,
  a.fecha_realizacion,
  COALESCE(rv.nombre, 'Sin resultado (nota libre)') AS resultado,
  a.notas
FROM actividad a
INNER JOIN cliente c
  ON a.id_cliente = c.id_cliente
INNER JOIN tipo_actividad ta
  ON a.id_tipo_actividad = ta.id_tipo_actividad
LEFT JOIN resultado_visita rv
  ON a.id_resultado_visita = rv.id_resultado_visita
WHERE a.id_estado_actividad = 2;

SELECT * FROM v_resultados_visita;

-- Verificación: cantidad de visitas por cada uno de los cinco resultados.
SELECT
  resultado,
  COUNT(*) AS total_visitas
FROM v_resultados_visita
GROUP BY resultado
ORDER BY total_visitas DESC;

-- SYS-FR-030 | Programar la siguiente visita o seguimiento desde el registro de una visita.
-- CONSULTA: cada actividad programada a partir de otra, con la fecha de la
-- actividad que la originó (campo id_actividad_origen).
SELECT
  c.nombre_empresa_finca AS cliente,
  o.fecha_realizacion AS fecha_actividad_origen,
  ts.nombre AS tipo_siguiente,
  s.fecha_programada AS fecha_siguiente,
  s.objetivo AS objetivo_siguiente
FROM actividad s
INNER JOIN actividad o
  ON s.id_actividad_origen = o.id_actividad
INNER JOIN cliente c
  ON s.id_cliente = c.id_cliente
INNER JOIN tipo_actividad ts
  ON s.id_tipo_actividad = ts.id_tipo_actividad
ORDER BY c.nombre_empresa_finca, s.fecha_programada;

-- SYS-FR-031 | Mostrar el historial cronológico de visitas de cada cliente.
-- CONSULTA: historial de Flores La Sabana S.A.S. Para ver otro cliente se
-- cambia el id_cliente del WHERE.
SELECT
  a.fecha_programada,
  ta.nombre AS tipo_actividad,
  ea.nombre AS estado,
  rv.nombre AS resultado,
  a.objetivo,
  a.notas
FROM actividad a
INNER JOIN tipo_actividad ta
  ON a.id_tipo_actividad = ta.id_tipo_actividad
INNER JOIN estado_actividad ea
  ON a.id_estado_actividad = ea.id_estado_actividad
LEFT JOIN resultado_visita rv
  ON a.id_resultado_visita = rv.id_resultado_visita
WHERE a.id_cliente = 'c1000000-0000-4000-a000-000000000001'
ORDER BY a.fecha_programada;

-- SYS-FR-032 | Generar un recordatorio automático de cada actividad programada.
-- VISTA: recordatorios con el cliente, la fecha del evento, la fecha del aviso
-- y los días de anticipación. Un recordatorio puede venir de una actividad o
-- de un compromiso.
CREATE OR REPLACE VIEW v_recordatorios AS
SELECT
  r.id_recordatorio,
  r.id_usuario,
  COALESCE(ca.nombre_empresa_finca, cc.nombre_empresa_finca) AS cliente,
  CASE WHEN r.id_actividad IS NOT NULL THEN 'Actividad' ELSE 'Compromiso' END AS origen,
  COALESCE(a.fecha_programada, co.fecha_compromiso) AS fecha_evento,
  r.fecha_aviso,
  DATEDIFF(COALESCE(a.fecha_programada, co.fecha_compromiso), r.fecha_aviso) AS dias_de_anticipacion,
  r.mensaje,
  r.leido,
  r.enviado_push
FROM recordatorio r
LEFT JOIN actividad a
  ON r.id_actividad = a.id_actividad
LEFT JOIN cliente ca
  ON a.id_cliente = ca.id_cliente
LEFT JOIN compromiso co
  ON r.id_compromiso = co.id_compromiso
LEFT JOIN cliente cc
  ON co.id_cliente = cc.id_cliente;

SELECT * FROM v_recordatorios ORDER BY fecha_aviso, id_recordatorio;

-- SYS-FR-033 | Alertar sobre clientes sin visita en los últimos 30 días.
-- CONSULTA: clientes activos cuya última visita realizada fue hace más de 30
-- días o que todavía no tienen ninguna.
SELECT
  c.nombre_empresa_finca AS cliente,
  ec.nombre AS estado_cliente,
  MAX(a.fecha_realizacion) AS ultima_visita,
  DATEDIFF(@fecha_referencia, MAX(a.fecha_realizacion)) AS dias_sin_visita
FROM cliente c
INNER JOIN estado_cliente ec
  ON c.id_estado_cliente = ec.id_estado_cliente
LEFT JOIN actividad a
  ON a.id_cliente = c.id_cliente
 AND a.id_tipo_actividad = 1
 AND a.id_estado_actividad = 2
WHERE c.id_usuario = @id_usuario_sesion
  AND c.id_estado_cliente = 1
GROUP BY c.id_cliente, c.nombre_empresa_finca, ec.nombre
HAVING MAX(a.fecha_realizacion) IS NULL
    OR MAX(a.fecha_realizacion) < DATE_SUB(@fecha_referencia, INTERVAL 30 DAY)
ORDER BY ultima_visita;

-- SYS-FR-081 | Calendario mensual con visitas, compromisos y seguimientos pendientes.
-- VISTA: un día puede tener varios eventos. La categoría separa las visitas, los
-- seguimientos (incluidos los controles a 3 y 6 meses) y los compromisos.
CREATE OR REPLACE VIEW v_calendario_mensual AS
SELECT
  a.id_usuario,
  a.fecha_programada AS fecha,
  YEAR(a.fecha_programada) AS anio,
  MONTH(a.fecha_programada) AS mes,
  DAY(a.fecha_programada) AS dia,
  CASE WHEN a.id_tipo_actividad = 1 THEN 'Visita' ELSE 'Seguimiento' END AS categoria,
  c.nombre_empresa_finca AS cliente,
  a.objetivo AS detalle
FROM actividad a
INNER JOIN cliente c
  ON a.id_cliente = c.id_cliente
WHERE a.id_estado_actividad = 1
UNION ALL
SELECT
  c.id_usuario,
  co.fecha_compromiso,
  YEAR(co.fecha_compromiso),
  MONTH(co.fecha_compromiso),
  DAY(co.fecha_compromiso),
  'Compromiso',
  c.nombre_empresa_finca,
  co.descripcion
FROM compromiso co
INNER JOIN cliente c
  ON co.id_cliente = c.id_cliente
WHERE co.id_estado_compromiso = 1;

SELECT * FROM v_calendario_mensual ORDER BY fecha;

-- SYS-FR-082 | Cambiar de mes en el calendario.
-- CONSULTA: eventos del mes guardado en @mes_calendario. Para ir al mes
-- anterior o siguiente se cambia ese parámetro:
--   SET @mes_calendario = DATE_SUB(@fecha_referencia, INTERVAL 1 MONTH);
--   SET @mes_calendario = DATE_ADD(@fecha_referencia, INTERVAL 1 MONTH);
SELECT
  fecha,
  categoria,
  cliente,
  detalle
FROM v_calendario_mensual
WHERE id_usuario = @id_usuario_sesion
  AND anio = YEAR(@mes_calendario)
  AND mes = MONTH(@mes_calendario)
ORDER BY fecha, categoria;

-- SYS-FR-083 | Mostrar el detalle de las actividades de un día.
-- CONSULTA: lo programado para el 17 de noviembre de 2026.
SELECT
  categoria,
  cliente,
  detalle
FROM v_calendario_mensual
WHERE id_usuario = @id_usuario_sesion
  AND fecha = '2026-11-17';

-- SYS-FR-084 | Diferenciar visitas, compromisos y seguimientos en el calendario.
-- CONSULTA: cuántos eventos de cada categoría tiene el mes. La interfaz usa
-- esta categoría para asignar un color distinto a cada una.
SELECT
  categoria,
  COUNT(*) AS total_eventos
FROM v_calendario_mensual
WHERE id_usuario = @id_usuario_sesion
  AND anio = YEAR(@mes_calendario)
  AND mes = MONTH(@mes_calendario)
GROUP BY categoria;

-- SYS-FR-085 | Calendario sin conexión: mes actual y los 2 siguientes.
-- CONSULTA: eventos que el dispositivo descarga, desde el primer día del mes
-- actual hasta el último día del segundo mes siguiente.
SELECT
  fecha,
  categoria,
  cliente,
  detalle
FROM v_calendario_mensual
WHERE id_usuario = @id_usuario_sesion
  AND fecha >= DATE_FORMAT(@fecha_referencia, '%Y-%m-01')
  AND fecha <= LAST_DAY(DATE_ADD(@fecha_referencia, INTERVAL 2 MONTH))
ORDER BY fecha;

-- -----------------------------------------------------------------------------
-- 9.4 OPORTUNIDADES Y COMPROMISOS (SYS-FR-034 a 043)
-- -----------------------------------------------------------------------------

-- SYS-FR-034 | Crear una oportunidad vinculada a un cliente y a un producto.
-- VISTA: oportunidades con cliente, producto, estado, cantidad proyectada y
-- valor estimado. El valor estimado queda en NULL si el producto no tiene precio.
CREATE OR REPLACE VIEW v_oportunidades AS
SELECT
  o.id_oportunidad,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  eo.nombre AS estado,
  o.cantidad_proyectada,
  o.cantidad_proyectada * p.precio_unitario AS valor_estimado,
  o.fecha_creacion,
  o.id_actividad AS visita_origen
FROM oportunidad o
INNER JOIN cliente c
  ON o.id_cliente = c.id_cliente
INNER JOIN producto p
  ON o.id_producto = p.id_producto
INNER JOIN estado_oportunidad eo
  ON o.id_estado_oportunidad = eo.id_estado_oportunidad;

SELECT * FROM v_oportunidades;

-- SYS-FR-035 | Actualizar el estado de la oportunidad según el resultado del contacto.
-- CONSULTA: resultado de la visita que originó cada oportunidad junto con el
-- estado actual de la oportunidad.
SELECT
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  rv.nombre AS resultado_visita,
  eo.nombre AS estado_oportunidad
FROM oportunidad o
INNER JOIN actividad a
  ON o.id_actividad = a.id_actividad
INNER JOIN resultado_visita rv
  ON a.id_resultado_visita = rv.id_resultado_visita
INNER JOIN estado_oportunidad eo
  ON o.id_estado_oportunidad = eo.id_estado_oportunidad
INNER JOIN cliente c
  ON o.id_cliente = c.id_cliente
INNER JOIN producto p
  ON o.id_producto = p.id_producto
ORDER BY c.nombre_empresa_finca;

-- SYS-FR-036 | Marcar una oportunidad como convertida, en pausa o sin intención.
-- CONSULTA: cantidad de oportunidades y cantidad proyectada por estado.
SELECT
  eo.nombre AS estado,
  COUNT(o.id_oportunidad) AS total_oportunidades,
  COALESCE(SUM(o.cantidad_proyectada), 0) AS cantidad_proyectada
FROM estado_oportunidad eo
LEFT JOIN oportunidad o
  ON o.id_estado_oportunidad = eo.id_estado_oportunidad
GROUP BY eo.id_estado_oportunidad, eo.nombre;

-- SYS-FR-037 | Mostrar todas las oportunidades abiertas en un solo panel.
-- VISTA: se construye sobre la vista anterior, filtrando el estado "Abierta".
CREATE OR REPLACE VIEW v_oportunidades_abiertas AS
SELECT
  id_oportunidad,
  id_usuario,
  cliente,
  producto,
  cantidad_proyectada,
  valor_estimado,
  fecha_creacion
FROM v_oportunidades
WHERE estado = 'Abierta';

SELECT * FROM v_oportunidades_abiertas;

-- SYS-FR-038 | Registrar compromisos de los cinco tipos con su estado.
-- VISTA: compromisos con cliente, producto (si aplica), tipo y estado.
CREATE OR REPLACE VIEW v_compromisos AS
SELECT
  co.id_compromiso,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  tco.nombre AS tipo_compromiso,
  eco.nombre AS estado,
  co.descripcion,
  co.observaciones,
  co.fecha_compromiso
FROM compromiso co
INNER JOIN cliente c
  ON co.id_cliente = c.id_cliente
INNER JOIN tipo_compromiso tco
  ON co.id_tipo_compromiso = tco.id_tipo_compromiso
INNER JOIN estado_compromiso eco
  ON co.id_estado_compromiso = eco.id_estado_compromiso
LEFT JOIN producto p
  ON co.id_producto = p.id_producto;

SELECT * FROM v_compromisos;

-- SYS-FR-039 | Asociar a cada compromiso una actividad de seguimiento.
-- CONSULTA: compromisos con la actividad programada para darles seguimiento.
-- Los que no tienen actividad asociada aparecen con esas columnas vacías.
SELECT
  c.nombre_empresa_finca AS cliente,
  co.descripcion AS compromiso,
  ta.nombre AS tipo_actividad,
  a.fecha_programada AS fecha_seguimiento,
  ea.nombre AS estado_actividad
FROM compromiso co
INNER JOIN cliente c
  ON co.id_cliente = c.id_cliente
LEFT JOIN actividad a
  ON co.id_actividad_seguimiento = a.id_actividad
LEFT JOIN tipo_actividad ta
  ON a.id_tipo_actividad = ta.id_tipo_actividad
LEFT JOIN estado_actividad ea
  ON a.id_estado_actividad = ea.id_estado_actividad
ORDER BY co.fecha_compromiso;

-- SYS-FR-040 | Avisar al RTC 1 día antes de la fecha de un compromiso.
-- CONSULTA: compromisos pendientes con su recordatorio y los días de
-- anticipación. Los que no tienen recordatorio quedan marcados.
SELECT
  c.nombre_empresa_finca AS cliente,
  co.descripcion AS compromiso,
  co.fecha_compromiso,
  r.fecha_aviso,
  DATEDIFF(co.fecha_compromiso, r.fecha_aviso) AS dias_de_anticipacion,
  CASE WHEN r.id_recordatorio IS NULL THEN 'Sin recordatorio' ELSE 'Con recordatorio' END AS aviso
FROM compromiso co
INNER JOIN cliente c
  ON co.id_cliente = c.id_cliente
LEFT JOIN recordatorio r
  ON r.id_compromiso = co.id_compromiso
WHERE co.id_estado_compromiso = 1
ORDER BY co.fecha_compromiso;

-- SYS-FR-041 | Calcular el porcentaje de cumplimiento (cumplidos ÷ pactados × 100).
-- VISTA: porcentaje de cumplimiento por cliente.
CREATE OR REPLACE VIEW v_cumplimiento_compromisos AS
SELECT
  c.id_cliente,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  COUNT(co.id_compromiso) AS compromisos_pactados,
  SUM(co.id_estado_compromiso = 2) AS cumplidos,
  SUM(co.id_estado_compromiso = 3) AS incumplidos,
  SUM(co.id_estado_compromiso = 1) AS pendientes,
  ROUND(SUM(co.id_estado_compromiso = 2) / COUNT(co.id_compromiso) * 100, 2) AS porcentaje_cumplimiento
FROM cliente c
INNER JOIN compromiso co
  ON co.id_cliente = c.id_cliente
GROUP BY c.id_cliente, c.id_usuario, c.nombre_empresa_finca;

SELECT * FROM v_cumplimiento_compromisos;

-- Porcentaje de cumplimiento general de todos los compromisos
SELECT
  COUNT(*) AS compromisos_pactados,
  SUM(id_estado_compromiso = 2) AS cumplidos,
  ROUND(SUM(id_estado_compromiso = 2) / COUNT(*) * 100, 2) AS porcentaje_cumplimiento_general
FROM compromiso;

-- SYS-FR-042 | Conservar los compromisos incumplidos en el historial del cliente.
-- CONSULTA: compromisos incumplidos y sus observaciones.
SELECT
  c.nombre_empresa_finca AS cliente,
  tco.nombre AS tipo_compromiso,
  co.descripcion,
  co.observaciones,
  co.fecha_compromiso
FROM compromiso co
INNER JOIN cliente c
  ON co.id_cliente = c.id_cliente
INNER JOIN tipo_compromiso tco
  ON co.id_tipo_compromiso = tco.id_tipo_compromiso
WHERE co.id_estado_compromiso = 3;

-- SYS-FR-043 | No contar las cantidades proyectadas como ventas efectivas.
-- CONSULTA: por cliente, la cantidad proyectada en oportunidades abiertas y la
-- cantidad realmente vendida. Se calculan por separado y nunca se suman.
SELECT
  c.nombre_empresa_finca AS cliente,
  COALESCE((SELECT SUM(o.cantidad_proyectada)
            FROM oportunidad o
            WHERE o.id_cliente = c.id_cliente
              AND o.id_estado_oportunidad = 1), 0) AS proyectado_en_oportunidades_abiertas,
  COALESCE((SELECT SUM(v.cantidad)
            FROM venta v
            WHERE v.id_cliente = c.id_cliente), 0) AS vendido_efectivamente
FROM cliente c
WHERE c.id_usuario = @id_usuario_sesion
ORDER BY c.nombre_empresa_finca;

-- -----------------------------------------------------------------------------
-- 9.5 PRODUCTOS Y VENTAS (SYS-FR-044 a 051)
-- -----------------------------------------------------------------------------

-- SYS-FR-044 | Cargar el catálogo de productos y ofrecerlo en una lista desplegable.
-- VISTA: catálogo con el texto que se mostraría como opción de la lista y si el
-- producto ya tiene precio.
CREATE OR REPLACE VIEW v_catalogo_productos AS
SELECT
  id_producto,
  id_usuario,
  referencia,
  nombre,
  presentacion,
  precio_unitario,
  CONCAT_WS(' - ', referencia, nombre, presentacion) AS opcion_lista,
  CASE WHEN precio_unitario IS NULL THEN 'Sin precio' ELSE 'Con precio' END AS situacion_precio
FROM producto;

SELECT * FROM v_catalogo_productos ORDER BY referencia;

-- SYS-FR-045 | Agregar un producto nuevo cuando no exista en la lista.
-- CONSULTA: referencias repetidas por usuario. Solo se puede agregar un producto
-- si su referencia no existe, así que el resultado esperado es vacío. El
-- INSERT de prueba de un producto está más abajo, en la sección INSERT.
SELECT
  id_usuario,
  referencia,
  COUNT(*) AS veces
FROM producto
GROUP BY id_usuario, referencia
HAVING COUNT(*) > 1;

-- SYS-FR-046 | Registrar el precio unitario, vacío hasta que el RTC lo digite.
-- CONSULTA: productos que todavía no tienen precio.
SELECT
  referencia,
  nombre,
  presentacion,
  precio_unitario
FROM producto
WHERE precio_unitario IS NULL;

-- SYS-FR-047 | No calcular el valor de una venta si el producto no tiene precio.
-- CONSULTA: ventas de productos sin precio. Su valor total debe ser NULL.
SELECT
  v.id_venta,
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  v.cantidad,
  v.precio_unitario,
  v.valor_total
FROM venta v
INNER JOIN cliente c
  ON v.id_cliente = c.id_cliente
INNER JOIN producto p
  ON v.id_producto = p.id_producto
WHERE v.precio_unitario IS NULL;

-- SYS-FR-048 | Registrar ventas con valor total = cantidad × precio unitario.
-- VISTA: detalle de ventas con el valor guardado y el valor calculado.
CREATE OR REPLACE VIEW v_ventas_detalle AS
SELECT
  v.id_venta,
  v.id_usuario,
  c.id_cliente,
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  v.presentacion,
  ev.nombre AS estado_venta,
  v.fecha,
  v.semana_anio,
  v.cantidad,
  v.precio_unitario,
  v.valor_total,
  v.cantidad * v.precio_unitario AS valor_calculado,
  v.fecha_cierre
FROM venta v
INNER JOIN cliente c
  ON v.id_cliente = c.id_cliente
INNER JOIN producto p
  ON v.id_producto = p.id_producto
INNER JOIN estado_venta ev
  ON v.id_estado_venta = ev.id_estado_venta;

SELECT * FROM v_ventas_detalle ORDER BY fecha;

-- Verificación: ventas donde el valor guardado no coincide con el calculado.
-- Resultado esperado: vacío.
SELECT
  id_venta,
  cliente,
  valor_total,
  valor_calculado
FROM v_ventas_detalle
WHERE valor_total <> valor_calculado;

-- SYS-FR-049 | Conservar el precio y el valor de cada venta ante cambios de precio.
-- CONSULTA: ventas cuyo precio en el momento de la venta es distinto al precio
-- actual del producto. Se ve que las ventas anteriores no se alteraron.
SELECT
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  v.fecha,
  v.precio_unitario AS precio_en_la_venta,
  p.precio_unitario AS precio_actual,
  p.precio_unitario - v.precio_unitario AS diferencia
FROM venta v
INNER JOIN cliente c
  ON v.id_cliente = c.id_cliente
INNER JOIN producto p
  ON v.id_producto = p.id_producto
WHERE v.precio_unitario <> p.precio_unitario
ORDER BY v.fecha;

-- SYS-FR-050 | Consultar las ventas por cliente o por período.
-- CONSULTA (a): ventas de octubre de 2026.
SELECT
  fecha,
  cliente,
  producto,
  cantidad,
  valor_total
FROM v_ventas_detalle
WHERE fecha BETWEEN '2026-10-01' AND '2026-10-31'
ORDER BY fecha;

-- CONSULTA (b): ventas de un cliente (Agropecuaria Rionegro Ltda.).
SELECT
  fecha,
  producto,
  cantidad,
  valor_total
FROM v_ventas_detalle
WHERE id_cliente = 'c1000000-0000-4000-a000-000000000005'
ORDER BY fecha;

-- SYS-FR-051 | Botón "Cerrar venta" sin exigir comprobantes de entrega.
-- CONSULTA: ventas registradas que todavía no se han cerrado. Las cerradas
-- tienen fecha de cierre y las pendientes la tienen vacía.
SELECT
  id_venta,
  cliente,
  producto,
  fecha,
  valor_total,
  fecha_cierre
FROM v_ventas_detalle
WHERE estado_venta = 'Registrada'
ORDER BY fecha;

-- -----------------------------------------------------------------------------
-- 9.6 SEGUIMIENTO POR HISTORIAL Y PRESUPUESTO (SYS-FR-052 a 059)
-- -----------------------------------------------------------------------------

-- SYS-FR-052 | Mostrar el historial de compras de cada cliente.
-- CONSULTA: compras de Agropecuaria Rionegro Ltda. con producto, fecha y
-- cantidad. Para otro cliente se cambia el id_cliente.
SELECT
  fecha,
  producto,
  presentacion,
  cantidad
FROM v_ventas_detalle
WHERE id_cliente = 'c1000000-0000-4000-a000-000000000005'
ORDER BY fecha;

-- SYS-FR-053 | Mostrar las compras proyectadas por cliente, producto y mes.
-- VISTA: proyección de compras. La cantidad vigente es la ajustada por el RTC
-- cuando existe y, si no, la proyectada inicialmente.
CREATE OR REPLACE VIEW v_compras_proyectadas AS
SELECT
  cp.id_compra_proyectada,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  cp.anio,
  cp.mes,
  cp.cantidad_proyectada,
  cp.cantidad_ajustada,
  COALESCE(cp.cantidad_ajustada, cp.cantidad_proyectada) AS cantidad_vigente
FROM compra_proyectada cp
INNER JOIN cliente c
  ON cp.id_cliente = c.id_cliente
INNER JOIN producto p
  ON cp.id_producto = p.id_producto;

SELECT * FROM v_compras_proyectadas ORDER BY anio, mes, cliente;

-- SYS-FR-054 | Filtrar los clientes por mes de compra.
-- CONSULTA: clientes que compraron en octubre de 2026 y cuántas compras hicieron.
SELECT
  cliente,
  COUNT(*) AS compras_en_el_mes,
  MAX(fecha) AS ultima_compra_del_mes
FROM v_ventas_detalle
WHERE fecha >= '2026-10-01'
  AND fecha < '2026-11-01'
GROUP BY id_cliente, cliente
ORDER BY cliente;

-- SYS-FR-055 | Programar seguimientos según la frecuencia de compra.
-- VISTA: por cliente, su frecuencia de compra, la última compra y la fecha en
-- que le correspondería volver a comprar.
CREATE OR REPLACE VIEW v_frecuencia_compra AS
SELECT
  c.id_cliente,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  ec.nombre AS estado_cliente,
  c.frecuencia_compra_dias,
  MAX(v.fecha) AS ultima_compra,
  DATE_ADD(MAX(v.fecha), INTERVAL c.frecuencia_compra_dias DAY) AS proxima_compra_estimada
FROM cliente c
INNER JOIN estado_cliente ec
  ON c.id_estado_cliente = ec.id_estado_cliente
LEFT JOIN venta v
  ON v.id_cliente = c.id_cliente
WHERE c.frecuencia_compra_dias IS NOT NULL
GROUP BY c.id_cliente, c.id_usuario, c.nombre_empresa_finca, ec.nombre, c.frecuencia_compra_dias;

SELECT * FROM v_frecuencia_compra ORDER BY proxima_compra_estimada;

-- SYS-FR-056 | Programar controles a los 3 y 6 meses del registro de cada cliente nuevo.
-- CONSULTA: controles programados frente a la fecha que les corresponde según
-- la fecha de registro del cliente (3 o 6 meses después).
SELECT
  cliente,
  control,
  fecha_registro,
  fecha_programada,
  fecha_esperada,
  CASE WHEN fecha_programada = fecha_esperada THEN 'Sí' ELSE 'No' END AS coincide
FROM (
  SELECT
    c.nombre_empresa_finca AS cliente,
    ta.nombre AS control,
    c.fecha_registro,
    a.fecha_programada,
    DATE_ADD(c.fecha_registro,
             INTERVAL (CASE WHEN a.id_tipo_actividad = 3 THEN 3 ELSE 6 END) MONTH) AS fecha_esperada
  FROM actividad a
  INNER JOIN cliente c
    ON a.id_cliente = c.id_cliente
  INNER JOIN tipo_actividad ta
    ON a.id_tipo_actividad = ta.id_tipo_actividad
  WHERE a.id_tipo_actividad IN (3, 4)
) AS controles
ORDER BY cliente, fecha_programada;

-- SYS-FR-057 | Registrar el resultado de cada control y conservar el historial.
-- CONSULTA: controles a 3 y 6 meses con su estado y, si ya se hicieron, el
-- resultado y las notas.
SELECT
  c.nombre_empresa_finca AS cliente,
  ta.nombre AS control,
  ea.nombre AS estado,
  rv.nombre AS resultado,
  a.fecha_realizacion,
  a.notas
FROM actividad a
INNER JOIN cliente c
  ON a.id_cliente = c.id_cliente
INNER JOIN tipo_actividad ta
  ON a.id_tipo_actividad = ta.id_tipo_actividad
INNER JOIN estado_actividad ea
  ON a.id_estado_actividad = ea.id_estado_actividad
LEFT JOIN resultado_visita rv
  ON a.id_resultado_visita = rv.id_resultado_visita
WHERE a.id_tipo_actividad IN (3, 4)
ORDER BY a.fecha_programada;

-- SYS-FR-058 | Ajustar manualmente lo estimado para un cliente.
-- CONSULTA: proyecciones que el RTC modificó, con la diferencia frente a la
-- cantidad proyectada inicialmente.
SELECT
  cliente,
  producto,
  anio,
  mes,
  cantidad_proyectada,
  cantidad_ajustada,
  cantidad_ajustada - cantidad_proyectada AS diferencia
FROM v_compras_proyectadas
WHERE cantidad_ajustada IS NOT NULL
ORDER BY cliente, anio, mes;

-- SYS-FR-059 | Mostrar los clientes que requieren seguimiento según su historial.
-- CONSULTA: clientes cuya próxima compra estimada ya pasó a la fecha de
-- referencia, del más atrasado al menos atrasado.
SELECT
  cliente,
  estado_cliente,
  frecuencia_compra_dias,
  ultima_compra,
  proxima_compra_estimada,
  DATEDIFF(@fecha_referencia, proxima_compra_estimada) AS dias_de_atraso
FROM v_frecuencia_compra
WHERE id_usuario = @id_usuario_sesion
  AND proxima_compra_estimada <= @fecha_referencia
ORDER BY dias_de_atraso DESC;

-- -----------------------------------------------------------------------------
-- 9.7 REPORTES, IMPORTACIÓN Y EXPORTACIÓN (SYS-FR-060 a 070 y 088 a 091)
-- -----------------------------------------------------------------------------

-- SYS-FR-060 | Panel de inicio con el resumen de lo que el RTC tiene pendiente.
-- CONSULTA: una sola fila con los indicadores del panel. Las ventas del mes se
-- calculan con el mes de la fecha de referencia.
SELECT
  (SELECT COUNT(*)
   FROM actividad
   WHERE id_usuario = @id_usuario_sesion
     AND id_estado_actividad = 1
     AND fecha_programada >= @fecha_referencia) AS actividades_programadas,
  (SELECT COUNT(*)
   FROM compromiso co
   INNER JOIN cliente c
     ON co.id_cliente = c.id_cliente
   WHERE c.id_usuario = @id_usuario_sesion
     AND co.id_estado_compromiso = 1) AS compromisos_pendientes,
  (SELECT COUNT(*)
   FROM v_oportunidades_abiertas
   WHERE id_usuario = @id_usuario_sesion) AS oportunidades_abiertas,
  (SELECT COUNT(*)
   FROM v_frecuencia_compra
   WHERE id_usuario = @id_usuario_sesion
     AND proxima_compra_estimada <= @fecha_referencia) AS clientes_por_seguir,
  (SELECT COUNT(*)
   FROM venta
   WHERE id_usuario = @id_usuario_sesion
     AND fecha BETWEEN DATE_FORMAT(@fecha_referencia, '%Y-%m-01') AND LAST_DAY(@fecha_referencia)) AS ventas_del_mes,
  (SELECT COALESCE(SUM(valor_total), 0)
   FROM venta
   WHERE id_usuario = @id_usuario_sesion
     AND fecha BETWEEN DATE_FORMAT(@fecha_referencia, '%Y-%m-01') AND LAST_DAY(@fecha_referencia)) AS valor_ventas_del_mes;

-- SYS-FR-061 | Calcular valor total de ventas, cantidades y productos más vendidos.
-- CONSULTA (a): valor total y cantidad total de las ventas. Las ventas sin
-- precio no suman al valor porque su total es NULL.
SELECT
  COUNT(*) AS total_ventas,
  SUM(cantidad) AS cantidad_total,
  SUM(valor_total) AS valor_total_ventas
FROM venta
WHERE id_usuario = @id_usuario_sesion;

-- VISTA (b): productos más vendidos en general.
CREATE OR REPLACE VIEW v_productos_mas_vendidos AS
SELECT
  p.id_producto,
  p.nombre AS producto,
  COUNT(v.id_venta) AS numero_ventas,
  SUM(v.cantidad) AS cantidad_vendida,
  COALESCE(SUM(v.valor_total), 0) AS valor_vendido
FROM producto p
INNER JOIN venta v
  ON v.id_producto = p.id_producto
GROUP BY p.id_producto, p.nombre;

SELECT * FROM v_productos_mas_vendidos ORDER BY cantidad_vendida DESC LIMIT 5;

-- VISTA (c): productos vendidos a cada cliente. Sirve también para ver los
-- productos más vendidos por cliente.
CREATE OR REPLACE VIEW v_ventas_cliente_producto AS
SELECT
  c.id_cliente,
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  COUNT(v.id_venta) AS numero_ventas,
  SUM(v.cantidad) AS cantidad_vendida,
  COALESCE(SUM(v.valor_total), 0) AS valor_vendido
FROM venta v
INNER JOIN cliente c
  ON v.id_cliente = c.id_cliente
INNER JOIN producto p
  ON v.id_producto = p.id_producto
GROUP BY c.id_cliente, c.nombre_empresa_finca, p.id_producto, p.nombre;

SELECT * FROM v_ventas_cliente_producto ORDER BY cliente, cantidad_vendida DESC;

-- La comparación entre oportunidades proyectadas y ventas efectivas
-- (también parte de SYS-FR-061) está en la consulta de SYS-FR-043.

-- SYS-FR-062 | Generar reportes por período y por cliente.
-- CONSULTA: ventas agrupadas por mes y cliente.
SELECT
  DATE_FORMAT(fecha, '%Y-%m') AS periodo,
  cliente,
  COUNT(*) AS numero_ventas,
  SUM(cantidad) AS cantidad_vendida,
  COALESCE(SUM(valor_total), 0) AS valor_vendido
FROM v_ventas_detalle
WHERE id_usuario = @id_usuario_sesion
GROUP BY periodo, id_cliente, cliente
ORDER BY periodo, cliente;

-- SYS-FR-063 | Exportar a Excel o CSV clientes, visitas, compromisos, oportunidades y ventas.
-- CONSULTA: cantidad de registros del RTC que se exportarían de cada tipo.
SELECT 'Clientes' AS entidad, COUNT(*) AS registros_a_exportar
FROM cliente
WHERE id_usuario = @id_usuario_sesion
UNION ALL
SELECT 'Visitas y seguimientos', COUNT(*)
FROM actividad
WHERE id_usuario = @id_usuario_sesion
UNION ALL
SELECT 'Compromisos', COUNT(*)
FROM compromiso co
INNER JOIN cliente c
  ON co.id_cliente = c.id_cliente
WHERE c.id_usuario = @id_usuario_sesion
UNION ALL
SELECT 'Oportunidades', COUNT(*)
FROM oportunidad o
INNER JOIN cliente c
  ON o.id_cliente = c.id_cliente
WHERE c.id_usuario = @id_usuario_sesion
UNION ALL
SELECT 'Ventas', COUNT(*)
FROM venta
WHERE id_usuario = @id_usuario_sesion;

-- SYS-FR-064 | Importar el Excel del RTC con un mapeo de columnas definido.
-- VISTA: historial de importaciones con el usuario, el archivo, el estado y el
-- resultado de cada una.
CREATE OR REPLACE VIEW v_importaciones AS
SELECT
  i.id_importacion,
  i.id_usuario,
  u.nombre AS usuario,
  i.nombre_archivo,
  i.fecha,
  i.hora,
  ei.nombre AS estado,
  i.registros_nuevos,
  i.registros_actualizados,
  i.registros_omitidos,
  i.registros_por_resolver,
  i.registros_con_error,
  i.registros_nuevos + i.registros_actualizados + i.registros_omitidos
    + i.registros_por_resolver + i.registros_con_error AS total_registros
FROM importacion i
INNER JOIN usuario u
  ON i.id_usuario = u.id_usuario
INNER JOIN estado_importacion ei
  ON i.id_estado_importacion = ei.id_estado_importacion;

SELECT * FROM v_importaciones ORDER BY fecha, hora;

-- SYS-FR-065 | Mostrar antes de confirmar los registros nuevos, actualizados,
-- omitidos, por resolver y con error.
-- CONSULTA: importaciones que están en vista previa, esperando confirmación.
SELECT
  nombre_archivo,
  registros_nuevos,
  registros_actualizados,
  registros_omitidos,
  registros_por_resolver,
  registros_con_error
FROM v_importaciones
WHERE estado = 'Vista previa';

-- SYS-FR-066 | Reimportar sin duplicar clientes, productos ni ventas.
-- CONSULTA: busca duplicados con las mismas claves que usa la importación:
-- clientes por NIT normalizado (sin dígito de verificación) y finca normalizada,
-- productos por referencia y ventas por cliente, producto, presentación, semana
-- y fecha. Resultado esperado: vacío.
SELECT
  'Cliente' AS entidad,
  CONCAT(nit_normalizado, ' | ', finca_normalizada) AS clave,
  COUNT(*) AS repeticiones
FROM cliente
GROUP BY id_usuario, nit_normalizado, finca_normalizada
HAVING COUNT(*) > 1
UNION ALL
SELECT
  'Producto',
  referencia,
  COUNT(*)
FROM producto
GROUP BY id_usuario, referencia
HAVING COUNT(*) > 1
UNION ALL
SELECT
  'Venta',
  CONCAT_WS(' | ', id_cliente, id_producto, presentacion, semana_anio, fecha),
  COUNT(*)
FROM venta
GROUP BY id_cliente, id_producto, presentacion, semana_anio, fecha
HAVING COUNT(*) > 1;

-- SYS-FR-067 | No sobrescribir sin aviso los datos editados dentro de la aplicación.
-- CONSULTA: clientes modificados después de la última importación confirmada
-- de clientes. Son los que una nueva importación debe tratar con cuidado.
SELECT
  c.nombre_empresa_finca AS cliente,
  c.fecha_actualizacion,
  c.hora_actualizacion
FROM cliente c
WHERE c.fecha_actualizacion > (
  SELECT MAX(i.fecha)
  FROM importacion i
  WHERE i.id_estado_importacion = 2
    AND i.nombre_archivo LIKE 'Clientes%'
)
ORDER BY c.fecha_actualizacion DESC;

-- SYS-FR-068 | Asignar un identificador único propio a cada cliente, producto y venta.
-- CONSULTA: por tabla, el total de registros, los identificadores distintos y
-- cuántos tienen 36 caracteres (formato UUID que genera el dispositivo).
SELECT
  'Cliente' AS entidad,
  COUNT(*) AS total_registros,
  COUNT(DISTINCT id_cliente) AS ids_distintos,
  SUM(CHAR_LENGTH(id_cliente) = 36) AS ids_de_36_caracteres
FROM cliente
UNION ALL
SELECT
  'Producto',
  COUNT(*),
  COUNT(DISTINCT id_producto),
  SUM(CHAR_LENGTH(id_producto) = 36)
FROM producto
UNION ALL
SELECT
  'Venta',
  COUNT(*),
  COUNT(DISTINCT id_venta),
  SUM(CHAR_LENGTH(id_venta) = 36)
FROM venta;

-- SYS-FR-069 | Listar los NIT que tienen varias fincas.
-- CONSULTA: NIT que aparecen en más de una finca y el nombre de cada una.
SELECT
  nit_normalizado,
  COUNT(*) AS fincas,
  GROUP_CONCAT(nombre_empresa_finca ORDER BY nombre_empresa_finca SEPARATOR ' | ') AS nombres_fincas
FROM cliente
GROUP BY nit_normalizado
HAVING COUNT(DISTINCT nombre_empresa_finca) > 1;

-- SYS-FR-070 | Conservar el valor unitario y el valor total de las ventas importadas.
-- CONSULTA: por mes, cuántas ventas conservan su valor y cuántas quedaron sin
-- valor porque su producto no tenía precio.
SELECT
  DATE_FORMAT(fecha, '%Y-%m') AS periodo,
  COUNT(*) AS total_ventas,
  SUM(valor_total IS NOT NULL) AS con_valor,
  SUM(valor_total IS NULL) AS sin_valor,
  COALESCE(SUM(valor_total), 0) AS valor_acumulado
FROM venta
GROUP BY periodo
ORDER BY periodo;

-- SYS-FR-088 | Asignar el departamento a partir del municipio (CIUDAD) y marcar
-- como error los municipios que no existan o que sean ambiguos.
-- CONSULTA (a): nombres de municipio que están en más de un departamento.
SELECT
  m.nombre AS municipio,
  COUNT(*) AS departamentos,
  GROUP_CONCAT(d.nombre ORDER BY d.nombre SEPARATOR ' | ') AS lista_departamentos
FROM municipio m
INNER JOIN departamento d
  ON m.id_departamento = d.id_departamento
GROUP BY m.nombre
HAVING COUNT(*) > 1;

-- CONSULTA (b): simulación de la columna CIUDAD de un Excel con cuatro filas:
-- una válida, una escrita sin tilde, una que no existe y una ambigua.
SELECT
  e.ciudad AS ciudad_del_excel,
  COUNT(m.id_municipio) AS coincidencias,
  CASE
    WHEN COUNT(m.id_municipio) = 0 THEN 'Error: municipio no encontrado'
    WHEN COUNT(m.id_municipio) > 1 THEN 'Error: municipio ambiguo, el RTC lo elige'
    ELSE 'Asignado'
  END AS resultado,
  GROUP_CONCAT(d.nombre ORDER BY d.nombre SEPARATOR ' | ') AS departamento
FROM (
  SELECT 'Funza' AS ciudad
  UNION ALL
  SELECT 'Chinchina'
  UNION ALL
  SELECT 'Villa Inventada'
  UNION ALL
  SELECT 'La Unión'
) AS e
LEFT JOIN municipio m
  ON m.nombre = e.ciudad
LEFT JOIN departamento d
  ON m.id_departamento = d.id_departamento
GROUP BY e.ciudad;

-- SYS-FR-089 | Importar el texto de "RESULTADO DE LA ACTIVIDAD" como nota de la
-- visita, sin asignarle un resultado de la lista.
-- CONSULTA (a): visitas realizadas que tienen nota pero ningún resultado.
SELECT
  c.nombre_empresa_finca AS cliente,
  a.fecha_realizacion,
  a.notas AS texto_importado
FROM actividad a
INNER JOIN cliente c
  ON a.id_cliente = c.id_cliente
WHERE a.id_estado_actividad = 2
  AND a.id_resultado_visita IS NULL
  AND a.notas IS NOT NULL
ORDER BY a.fecha_realizacion;

-- CONSULTA (b): la misma visita desde v_resultados_visita, donde debe aparecer
-- como "Sin resultado (nota libre)" y no desaparecer de la lista.
SELECT
  cliente,
  fecha_realizacion,
  resultado,
  notas
FROM v_resultados_visita
WHERE resultado = 'Sin resultado (nota libre)';

-- SYS-FR-090 | No importar como visita el texto idéntico repetido en todas las
-- filas de una misma columna semanal.
-- La aplicación los descarta y los muestra en la vista previa con el motivo.
-- CONSULTA (a): no debería haber la misma nota en visitas de clientes distintos
-- dentro de una misma semana. Resultado esperado: vacío.
SELECT
  YEAR(a.fecha_programada) AS anio,
  a.semana_anio,
  a.notas,
  COUNT(DISTINCT a.id_cliente) AS clientes
FROM actividad a
WHERE a.notas IS NOT NULL
GROUP BY YEAR(a.fecha_programada), a.semana_anio, a.notas
HAVING COUNT(DISTINCT a.id_cliente) > 1;

-- CONSULTA (b): importaciones que tuvieron registros omitidos.
SELECT
  nombre_archivo,
  estado,
  registros_omitidos
FROM v_importaciones
WHERE registros_omitidos > 0
ORDER BY fecha, hora;

-- SYS-FR-091 | Exportar en el formato del Excel del RTC, con el NUMERO
-- consecutivo y el usuario de la cuenta como representante técnico comercial.
-- VISTA: clientes con el número que llevarían en el archivo. El NUMERO se genera
-- al exportar según el orden de registro; el numero_excel guardado solo es una
-- referencia y no se usa para identificar al cliente.
CREATE OR REPLACE VIEW v_exportacion_clientes AS
SELECT
  c.id_usuario,
  ROW_NUMBER() OVER (PARTITION BY c.id_usuario
                     ORDER BY c.fecha_registro, c.nombre_empresa_finca) AS numero,
  u.nombre AS representante_tecnico_comercial,
  c.nit,
  c.dv,
  c.nombre_empresa_finca AS finca,
  z.nombre AS zona,
  m.nombre AS ciudad
FROM cliente c
INNER JOIN usuario u
  ON c.id_usuario = u.id_usuario
INNER JOIN municipio m
  ON c.id_municipio = m.id_municipio
INNER JOIN zona z
  ON m.id_zona = z.id_zona;

SELECT * FROM v_exportacion_clientes
WHERE id_usuario = @id_usuario_sesion
ORDER BY numero;

-- Verificación: la numeración no debe tener saltos ni repetidos.
SELECT
  COUNT(*) AS total_clientes,
  MAX(numero) AS ultimo_numero,
  CASE WHEN COUNT(*) = MAX(numero) THEN 'Consecutivo' ELSE 'Con saltos' END AS verificacion
FROM v_exportacion_clientes
WHERE id_usuario = @id_usuario_sesion;

-- -----------------------------------------------------------------------------
-- 9.8 SIN CONEXIÓN (SYS-FR-071 y 077)
-- Solo se incluyen los requisitos de este grupo que se pueden comprobar con
-- los datos de la base de datos.
-- -----------------------------------------------------------------------------

-- SYS-FR-071 | Descargar al dispositivo los datos del RTC.
-- CONSULTA: cantidad de registros que se descargarían de cada tipo. La agenda
-- solo incluye el mes actual y los 2 siguientes.
SELECT 'Fichas de clientes' AS dato, COUNT(*) AS registros_a_descargar
FROM cliente
WHERE id_usuario = @id_usuario_sesion
UNION ALL
SELECT 'Catálogo de productos', COUNT(*)
FROM producto
WHERE id_usuario = @id_usuario_sesion
UNION ALL
SELECT 'Oportunidades', COUNT(*)
FROM oportunidad o
INNER JOIN cliente c
  ON o.id_cliente = c.id_cliente
WHERE c.id_usuario = @id_usuario_sesion
UNION ALL
SELECT 'Ventas', COUNT(*)
FROM venta
WHERE id_usuario = @id_usuario_sesion
UNION ALL
SELECT 'Agenda (mes actual y 2 siguientes)', COUNT(*)
FROM actividad
WHERE id_usuario = @id_usuario_sesion
  AND fecha_programada >= DATE_FORMAT(@fecha_referencia, '%Y-%m-01')
  AND fecha_programada <= LAST_DAY(DATE_ADD(@fecha_referencia, INTERVAL 2 MONTH));

-- SYS-FR-077 | Resolver conflictos de sincronización conservando la modificación más reciente.
-- CONSULTA: los 10 registros modificados más recientemente. Cada tabla guarda
-- fecha y hora de actualización, que son las que se comparan para decidir cuál
-- versión se conserva.
SELECT
  entidad,
  id_registro,
  fecha_hora_actualizacion
FROM (
  SELECT 'Cliente' AS entidad, id_cliente AS id_registro,
         TIMESTAMP(fecha_actualizacion, hora_actualizacion) AS fecha_hora_actualizacion
  FROM cliente
  UNION ALL
  SELECT 'Actividad', id_actividad, TIMESTAMP(fecha_actualizacion, hora_actualizacion)
  FROM actividad
  UNION ALL
  SELECT 'Oportunidad', id_oportunidad, TIMESTAMP(fecha_actualizacion, hora_actualizacion)
  FROM oportunidad
  UNION ALL
  SELECT 'Compromiso', id_compromiso, TIMESTAMP(fecha_actualizacion, hora_actualizacion)
  FROM compromiso
  UNION ALL
  SELECT 'Venta', id_venta, TIMESTAMP(fecha_actualizacion, hora_actualizacion)
  FROM venta
) AS modificaciones
ORDER BY fecha_hora_actualizacion DESC
LIMIT 10;

-- -----------------------------------------------------------------------------
-- 9.9 SEGURIDAD (SYS-SEC-002, 004, 011, 014 y 020)
-- Requisitos de seguridad que dejan información en la base de datos.
-- SYS-SEC-014 se muestra en la vista v_cuentas_rtc (fecha de autorización).
-- -----------------------------------------------------------------------------

-- SYS-SEC-002 | Cada RTC accede únicamente a sus propios clientes, documentos y registros.
-- CONSULTA: cantidad de registros que pertenece a cada usuario. La aplicación
-- siempre filtra por id_usuario, así un RTC no ve lo de otro.
SELECT
  u.nombre AS usuario,
  (SELECT COUNT(*)
   FROM cliente c
   WHERE c.id_usuario = u.id_usuario) AS clientes,
  (SELECT COUNT(*)
   FROM documento_cliente dc
   INNER JOIN cliente c
     ON dc.id_cliente = c.id_cliente
   WHERE c.id_usuario = u.id_usuario) AS documentos,
  (SELECT COUNT(*)
   FROM actividad a
   WHERE a.id_usuario = u.id_usuario) AS actividades,
  (SELECT COUNT(*)
   FROM venta v
   WHERE v.id_usuario = u.id_usuario) AS ventas
FROM usuario u;

-- SYS-SEC-004 | Bloquear el ingreso 15 minutos tras 5 intentos fallidos.
-- CONSULTA: cuentas bloqueadas a la fecha de referencia y la hora en que se
-- desbloquean.
SELECT
  correo,
  intentos_fallidos,
  TIMESTAMP(fecha_bloqueo, hora_bloqueo) AS bloqueada_desde,
  TIMESTAMP(fecha_bloqueo, hora_bloqueo) + INTERVAL 15 MINUTE AS se_desbloquea_a_las
FROM usuario
WHERE intentos_fallidos >= 5
  AND TIMESTAMP(fecha_bloqueo, hora_bloqueo) + INTERVAL 15 MINUTE > @momento_referencia;

-- SYS-SEC-011 | Guardar las contraseñas solo como hash con sal.
-- CONSULTA: muestra el tipo de algoritmo y el largo del hash de cada usuario.
-- Un hash bcrypt empieza por $2b$ y mide 60 caracteres. No se muestra completo.
SELECT
  correo,
  LEFT(contrasena_hash, 7) AS algoritmo_y_costo,
  CHAR_LENGTH(contrasena_hash) AS largo_hash
FROM usuario;

-- SYS-SEC-020 | Registrar con fecha, hora y usuario los eventos importantes.
-- VISTA: registro de auditoría con el nombre del usuario y el tipo de evento.
CREATE OR REPLACE VIEW v_auditoria AS
SELECT
  ra.id_auditoria,
  ra.id_usuario,
  u.nombre AS usuario,
  tea.nombre AS evento,
  ra.fecha,
  ra.hora,
  ra.detalle
FROM registro_auditoria ra
INNER JOIN usuario u
  ON ra.id_usuario = u.id_usuario
INNER JOIN tipo_evento_auditoria tea
  ON ra.id_tipo_evento = tea.id_tipo_evento;

SELECT * FROM v_auditoria ORDER BY fecha DESC, hora DESC;

-- Verificación: cantidad de eventos registrados por tipo.
SELECT
  evento,
  COUNT(*) AS total_eventos
FROM v_auditoria
GROUP BY evento
ORDER BY total_eventos DESC;

-- -----------------------------------------------------------------------------
-- Consultas SELECT
-- -----------------------------------------------------------------------------

-- Consulta 1. Mostrar todos los clientes
USE agrodata_crm;
SELECT * FROM cliente;
-- Consulta 2. Mostrar todos los productos
SELECT * FROM producto;
-- Consulta 3. Mostrar los clientes activos
SELECT *
FROM cliente
WHERE id_estado_cliente = 1;
-- Consulta 4. Mostrar los productos que tienen precio registrado
SELECT nombre, referencia, presentacion, precio_unitario
FROM producto
WHERE precio_unitario IS NOT NULL;
-- Consulta 5. Buscar clientes registrados después de una fecha
SELECT nombre_empresa_finca, nit, fecha_registro
FROM cliente
WHERE fecha_registro >= '2026-01-01';

-- -----------------------------------------------------------------------------
-- Consultas con JOIN
-- -----------------------------------------------------------------------------


-- Consulta 1. Mostrar clientes con su municipio y departamento
SELECT
    c.nombre_empresa_finca AS cliente,
    m.nombre AS municipio,
    d.nombre AS departamento
FROM cliente c
INNER JOIN municipio m
    ON c.id_municipio = m.id_municipio
INNER JOIN departamento d
    ON m.id_departamento = d.id_departamento;
  
-- Consulta 2. Mostrar las ventas con el nombre del cliente y del producto
SELECT
    v.id_venta,
    c.nombre_empresa_finca AS cliente,
    p.nombre AS producto,
    v.cantidad,
    v.precio_unitario,
    v.valor_total
FROM venta v
INNER JOIN cliente c
    ON v.id_cliente = c.id_cliente
INNER JOIN producto p
    ON v.id_producto = p.id_producto;

 -- Consulta 3. Mostrar las oportunidades comerciales
 
 SELECT
    o.id_oportunidad,
    c.nombre_empresa_finca AS cliente,
    p.nombre AS producto,
    eo.nombre AS estado,
    o.cantidad_proyectada
FROM oportunidad o
INNER JOIN cliente c
    ON o.id_cliente = c.id_cliente
INNER JOIN producto p
    ON o.id_producto = p.id_producto
INNER JOIN estado_oportunidad eo
    ON o.id_estado_oportunidad = eo.id_estado_oportunidad;


-- -----------------------------------------------------------------------------
-- SUBCONSULTAS
-- -----------------------------------------------------------------------------

-- Subconsulta 1. Mostrar los clientes que han realizado ventas.
SELECT
    nombre_empresa_finca,
    nit
FROM cliente
WHERE id_cliente IN (
    SELECT id_cliente
    FROM venta
);

-- Subconsulta 2. Mostrar los productos cuyo precio
-- es superior al precio promedio de todos los productos.
SELECT
    nombre,
    referencia,
    precio_unitario
FROM producto
WHERE precio_unitario > (
    SELECT AVG(precio_unitario)
    FROM producto
);

-- Subconsulta 3. Mostrar los clientes que todavía
-- no tienen ninguna venta registrada.
SELECT
    nombre_empresa_finca,
    nit
FROM cliente c
WHERE NOT EXISTS (
    SELECT 1
    FROM venta v
    WHERE v.id_cliente = c.id_cliente
);


-- -----------------------------------------------------------------------------
-- INSERT
-- Registrar un producto de prueba
-- -----------------------------------------------------------------------------

INSERT INTO producto
    (id_producto, id_usuario, referencia, nombre, presentacion,
     precio_unitario, fecha_actualizacion, hora_actualizacion)
VALUES
    ('e1000000-0000-4000-b000-000000000011',
     1,
     'DEM-001',
     'Producto de prueba AgroData',
     'Bolsa 1 kg',
     50000.00,
     '2026-11-16',
     '12:00:00');

-- Verificar que el producto fue insertado
SELECT *
FROM producto
WHERE id_producto = 'e1000000-0000-4000-b000-000000000011';


-- -----------------------------------------------------------------------------
-- UPDATE
-- Actualizar el precio del producto de prueba
-- -----------------------------------------------------------------------------

UPDATE producto
SET
    precio_unitario = 55000.00,
    fecha_actualizacion = '2026-11-16',
    hora_actualizacion = '12:15:00'
WHERE id_producto = 'e1000000-0000-4000-b000-000000000011';

-- Verificar que el precio fue actualizado
SELECT
    nombre,
    referencia,
    precio_unitario,
    fecha_actualizacion
FROM producto
WHERE id_producto = 'e1000000-0000-4000-b000-000000000011';


-- -----------------------------------------------------------------------------
-- DELETE
-- Eliminar el producto de prueba
-- -----------------------------------------------------------------------------

DELETE FROM producto
WHERE id_producto = 'e1000000-0000-4000-b000-000000000011';

-- Verificar que el producto fue eliminado
SELECT *
FROM producto
WHERE id_producto = 'e1000000-0000-4000-b000-000000000011';


-- -----------------------------------------------------------------------------
-- VERIFICACION DE DATOS Y CONSULTAS
-- -----------------------------------------------------------------------------

-- Verificación 1. Contar los clientes registrados
SELECT COUNT(*) AS total_clientes
FROM cliente;

-- Verificación 2. Contar los productos registrados
SELECT COUNT(*) AS total_productos
FROM producto;

-- Verificación 3. Comprobar que no existan ventas
-- relacionadas con clientes inexistentes
SELECT
    v.id_venta,
    v.id_cliente
FROM venta v
LEFT JOIN cliente c
    ON v.id_cliente = c.id_cliente
WHERE c.id_cliente IS NULL;

-- Verificación 4. Comprobar que no existan ventas
-- relacionadas con productos inexistentes
SELECT
    v.id_venta,
    v.id_producto
FROM venta v
LEFT JOIN producto p
    ON v.id_producto = p.id_producto
WHERE p.id_producto IS NULL;

-- Verificación 5. Consultar las ventas con sus clientes
-- y productos relacionados
SELECT
    c.nombre_empresa_finca AS cliente,
    p.nombre AS producto,
    v.cantidad,
    v.precio_unitario,
    v.valor_total
FROM venta v
INNER JOIN cliente c
    ON v.id_cliente = c.id_cliente
INNER JOIN producto p
    ON v.id_producto = p.id_producto;

-- Verificación 6. Comprobar los precios de los productos
SELECT
    nombre,
    referencia,
    precio_unitario
FROM producto
ORDER BY nombre;

