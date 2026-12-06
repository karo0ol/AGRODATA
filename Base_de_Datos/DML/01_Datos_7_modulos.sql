-- =============================================================================
-- AGRODATA CRM | DML | PESTAÑA 1 de 7: DATOS DE LOS 7 MÓDULOS
-- =============================================================================
-- 
--    Este archivo solo carga datos de prueba (INSERT). Se divide en una base de
--    catálogos y los 7 módulos del sistema:
--      Base      Catálogos (departamentos, municipios, estados, tipos...)
--      Módulo 1  Cuentas y acceso
--      Módulo 2  Clientes, productos, documentos y prospectos
--      Módulo 3  Agenda y registro de visitas
--      Módulo 4  Oportunidades y compromisos
--      Módulo 5  Ventas realizadas
--      Módulo 6  Compras proyectadas
--      Módulo 7  Importaciones y auditoría
--    El orden importa: primero se inserta lo que otras tablas necesitan (llaves
--    foráneas). Todos los datos son ficticios.
-- =============================================================================

USE agrodata_crm;
SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- 1. DATOS GENERALES Y TABLAS DE CATÁLOGO
-- Se cargan primero los valores que utilizan otras tablas, como departamentos,
-- municipios, tipos de cliente, estados y demás opciones del sistema.
-- -----------------------------------------------------------------------------
--   Primero van los catálogos (listas fijas) porque las demás tablas los
--   referencian con llaves foráneas. Si no existen, los INSERT de los
--   módulos fallan.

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
  (3, 'Nuevo');

-- Target o tamaño del cliente: grande, mediano o pequeño (SYS-FR-008).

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

-- Estados de uso (SYS-FR-087). "No codificado": el producto no está en el sistema
-- de compras del cliente. "Sin uso": está en su sistema, pero no lo solicita.

INSERT INTO estado_uso_producto (id_estado_uso, nombre) VALUES
  (1, 'En uso'),
  (2, 'Sin uso'),
  (3, 'No codificado');

INSERT INTO tipo_documento (id_tipo_documento, nombre) VALUES
  (1, 'RUT'),
  (2, 'Cámara de Comercio'),
  (3, 'Cédula del representante legal'),
  (4, 'Certificación bancaria'),
  (5, 'Autorización de tratamiento de datos');

INSERT INTO formato_archivo (id_formato_archivo, nombre) VALUES
  (1, 'PDF'),
  (2, 'JPG'),
  (3, 'PNG');

INSERT INTO estado_documento (id_estado_documento, nombre) VALUES
  (1, 'Cargado'),
  (2, 'Sin cargar');

INSERT INTO unidad_medida (id_unidad_medida, nombre) VALUES
  (1, 'Litro'),
  (2, 'Kilogramo'),
  (3, 'Metro');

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
  (4, 'Control 6 meses'),
  (5, 'Congreso'),
  (6, 'Vacaciones');

INSERT INTO estado_actividad (id_estado_actividad, nombre) VALUES
  (1, 'Programada'),
  (2, 'Realizada'),
  (3, 'Cancelada'),
  (4, 'Reprogramada'),
  (5, 'Sin registrar');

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
  (5, 'Apoyo en marketing'),
  (6, 'Acción / otro');

INSERT INTO estado_compromiso (id_estado_compromiso, nombre) VALUES
  (1, 'Pendiente'),
  (2, 'Cumplido'),
  (3, 'Incumplido');

INSERT INTO estado_venta (id_estado_venta, nombre) VALUES
  (1, 'Anulada'),
  (2, 'Cerrada');

INSERT INTO tipo_evento_auditoria (id_tipo_evento, nombre) VALUES
  (1, 'Inicio de sesión'),
  (2, 'Recuperación de contraseña'),
  (3, 'Carga de documento'),
  (4, 'Eliminación de documento'),
  (5, 'Importación de Excel'),
  (6, 'Cierre de venta'),
  (7, 'Cambio de correo o contraseña'),
  (8, 'Exportación'),
  (9, 'Anonimización');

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
--    Se crean las cuentas del RTC. La contraseña se guarda como hash bcrypt,
--    nunca en texto plano. Hay dos cuentas para comprobar que cada RTC solo
--    ve su propia información.

-- El primer usuario representa una cuenta activa del RTC, con un cambio de correo
-- El segundo es otro RTC sin clientes asignados (SYS-SEC-002).

INSERT INTO usuario
  (id_usuario, nombre, correo, correo_pendiente, contrasena_hash, correo_verificado,
   fecha_autorizacion_datos, version_politica, tolerancia_seguimiento)
VALUES
  (1, 'Laura Martínez', 'rtc.demo@agrodata.test', 'laura.martinez@agrodata.test',
   '$2b$12$9KYYscZIGYp0RSs13diNbOdeEjndJFtpbutjqn2qVvOLAWQS12aXi',
   TRUE, '2026-01-15', '1.0', 20),
  (2, 'Carlos Ramírez', 'rtc2.demo@agrodata.test', NULL,
   '$2b$12$9KYYscZIGYp0RSs13diNbOdeEjndJFtpbutjqn2qVvOLAWQS12aXi',
   TRUE, '2026-10-01', '1.0', 20);

-- Se guardan únicamente los hashes de los tokens, no los códigos originales.
-- El token 5 es el enlace de cambio de correo de la cuenta 1 (vence en 1 hora).

INSERT INTO token_usuario
  (id_token, id_usuario, id_tipo_token, token_hash,
   fecha_creacion, hora_creacion, fecha_vencimiento, hora_vencimiento, usado)
VALUES
  (1, 1, 1, '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b',
   '2026-01-15', '08:05:00', '2026-01-15', '09:05:00', TRUE),
  (2, 1, 2, '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
   '2026-11-10', '14:00:00', '2026-11-10', '15:00:00', TRUE),
  (3, 1, 2, 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
   '2026-11-16', '09:10:00', '2026-11-16', '10:10:00', FALSE),
  (4, 2, 1, '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
   '2026-10-01', '10:00:00', '2026-10-01', '11:00:00', TRUE),
  (5, 1, 3, 'b17a0ae3cfa2ba1b0436c802a564d0288c3eb89f69e0d95a32f70aa101f74bb8',
   '2026-11-16', '10:00:00', '2026-11-16', '11:00:00', FALSE);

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
--    Es el módulo más grande: 12 clientes con casos distintos (con y sin
--    ubicación, documentos cargados y sin cargar, productos sin precio,
--    prospectos) para poder probar las consultas.

-- Se incluyen 12 clientes con diferentes situaciones para probar el sistema:
-- - Dos fincas comparten el mismo NIT, pero se registran por separado (la llave
--   es NIT + finca) y pertenecen al mismo grupo.
-- - Un cliente cumple tres meses de registro en la fecha de referencia.
-- - También hay clientes inactivos, nuevos y sin visitas recientes.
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
   '900012345', '0', '900012345', 'Independiente', 2, 11,
   17, 5, 1, 3,
   NULL, 3.9890000, -73.7590000, '2026-09-20',
   '2026-09-20', '2026-09-20', '16:45:00'),
  ('c1000000-0000-4000-a000-000000000012', 1, 'Agroinsumos Villavicencio', 'AGROINSUMOS VILLAVICENCIO',
   '901123450', '1', '901123450', 'Independiente', 3, 12,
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
  (id_producto, id_usuario, referencia, nombre, presentacion, contenido, id_unidad_medida,
   precio_unitario, fecha_actualizacion, hora_actualizacion)
VALUES
  ('e1000000-0000-4000-b000-000000000001', 1, 'FER-NPK-15', 'Fertilizante NPK 15-15-15',
   'Bulto 50 kg', 50.00, 2, 128000.00, '2026-10-01', '08:30:00'),
  ('e1000000-0000-4000-b000-000000000002', 1, 'FER-URE-46', 'Urea 46%',
   'Bulto 50 kg', 50.00, 2, 135000.00, '2026-10-01', '08:31:00'),
  ('e1000000-0000-4000-b000-000000000003', 1, 'FER-KCL-50', 'Cloruro de potasio',
   'Bulto 50 kg', 50.00, 2, 142000.00, '2026-10-01', '08:32:00'),
  ('e1000000-0000-4000-b000-000000000004', 1, 'FUN-MAN-80', 'Fungicida Mancozeb 80%',
   'Bolsa 1 kg', 1.00, 2, 48500.00, '2026-10-01', '08:33:00'),
  ('e1000000-0000-4000-b000-000000000005', 1, 'INS-CLO-48', 'Insecticida Clorpirifos 48%',
   'Botella 1 L', 1.00, 1, 62000.00, '2026-10-01', '08:34:00'),
  ('e1000000-0000-4000-b000-000000000006', 1, 'HER-GLI-48', 'Herbicida Glifosato 48%',
   'Garrafa 20 L', 20.00, 1, 310000.00, '2026-10-01', '08:35:00'),
  ('e1000000-0000-4000-b000-000000000007', 1, 'BIO-TRI-500', 'Bioinsumo Trichoderma',
   'Bolsa 500 g', 0.50, 2, NULL, '2026-10-15', '09:00:00'),
  ('e1000000-0000-4000-b000-000000000008', 1, 'FOL-CAB-1L', 'Fertilizante foliar calcio-boro',
   'Botella 1 L', 1.00, 1, NULL, '2026-10-15', '09:05:00'),
  ('e1000000-0000-4000-b000-000000000009', 1, 'ENR-RAI-25', 'Enraizador orgánico',
   'Bolsa 25 kg', 25.00, 2, 98000.00, '2026-10-01', '08:36:00'),
  ('e1000000-0000-4000-b000-000000000010', 1, 'SUP-MIN-25', 'Suplemento mineral ganadero',
   'Bulto 25 kg', 25.00, 2, 118000.00, '2026-10-01', '08:37:00');

-- El estado de uso indica si el cliente usa el producto (SYS-FR-087). El cliente 11
-- queda en "No codificado", que es el estado inicial, porque todavía no ha comprado.

INSERT INTO cliente_producto_interes (id_cliente, id_producto, id_estado_uso) VALUES
  ('c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000008', 2),
  ('c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000001', 1),
  ('c1000000-0000-4000-a000-000000000001', 'e1000000-0000-4000-b000-000000000009', 1),
  ('c1000000-0000-4000-a000-000000000002', 'e1000000-0000-4000-b000-000000000008', 2),
  ('c1000000-0000-4000-a000-000000000002', 'e1000000-0000-4000-b000-000000000004', 1),
  ('c1000000-0000-4000-a000-000000000003', 'e1000000-0000-4000-b000-000000000007', 1),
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
  ('c1000000-0000-4000-a000-000000000011', 'e1000000-0000-4000-b000-000000000002', 3),
  ('c1000000-0000-4000-a000-000000000012', 'e1000000-0000-4000-b000-000000000002', 1);

-- En la base de datos se guarda la referencia del archivo y sus datos básicos;
-- el archivo como tal se conserva en el almacenamiento del sistema.
-- El nombre del archivo es genérico y la nota permite identificarlo (SYS-FR-014).
-- El último documento está "Sin cargar": por eso sus datos del archivo y su formato
-- quedan en NULL.

INSERT INTO documento_cliente
  (id_documento, id_cliente, id_tipo_documento, id_formato_archivo, id_estado_documento,
   nombre_archivo, nota, referencia_almacenamiento, tamano_bytes, fecha_carga)
VALUES
  ('d1000000-0000-4000-c000-000000000001', 'c1000000-0000-4000-a000-000000000001', 1, 1, 1,
   'Documento 1', 'RUT', 'storage/clientes/c1000000-0001/documento_1.pdf', 215430, '2025-03-12'),
  ('d1000000-0000-4000-c000-000000000002', 'c1000000-0000-4000-a000-000000000001', 2, 1, 1,
   'Documento 2', 'Cámara de Comercio', 'storage/clientes/c1000000-0001/documento_2.pdf', 480112, '2025-03-12'),
  ('d1000000-0000-4000-c000-000000000003', 'c1000000-0000-4000-a000-000000000002', 1, 2, 1,
   'Documento 1', 'RUT', 'storage/clientes/c1000000-0002/documento_1.jpg', 842900, '2025-03-20'),
  ('d1000000-0000-4000-c000-000000000004', 'c1000000-0000-4000-a000-000000000005', 1, 1, 1,
   'Documento 1', 'RUT', 'storage/clientes/c1000000-0005/documento_1.pdf', 198250, '2025-04-04'),
  ('d1000000-0000-4000-c000-000000000005', 'c1000000-0000-4000-a000-000000000005', 3, 3, 1,
   'Documento 2', 'Cédula del representante legal', 'storage/clientes/c1000000-0005/documento_2.png', 612300, '2025-04-04'),
  ('d1000000-0000-4000-c000-000000000006', 'c1000000-0000-4000-a000-000000000005', 4, 1, 1,
   'Documento 3', 'Certificación bancaria', 'storage/clientes/c1000000-0005/documento_3.pdf', 150780, '2025-04-05'),
  ('d1000000-0000-4000-c000-000000000007', 'c1000000-0000-4000-a000-000000000009', 2, 1, 1,
   'Documento 1', 'Cámara de Comercio', 'storage/clientes/c1000000-0009/documento_1.pdf', 530640, '2025-03-01'),
  ('d1000000-0000-4000-c000-000000000008', 'c1000000-0000-4000-a000-000000000012', 1, 1, 1,
   'Documento 1', 'RUT', 'storage/clientes/c1000000-0012/documento_1.pdf', 187640, '2026-11-02'),
  ('d1000000-0000-4000-c000-000000000009', 'c1000000-0000-4000-a000-000000000012', 2, NULL, 2,
   NULL, NULL, NULL, NULL, NULL);

-- Se registran posibles clientes y sus contactos. El tercer prospecto ya se
-- convirtió en el cliente número 12 y, como el cliente, quedó sin coordenadas.
-- El NIT va sin dígito de verificación, igual que en la tabla de clientes.

INSERT INTO prospecto
  (id_prospecto, id_usuario, nombre, nit, dv, telefono, correo, direccion, id_municipio,
   latitud, longitud, id_modelo_negocio, id_sector, id_cliente, fecha_conversion, fecha_registro,
   fecha_actualizacion, hora_actualizacion)
VALUES
  ('f1000000-0000-4000-d000-000000000001', 1, 'Floramérica del Norte S.A.S.', '901234560', '4',
   '3105550101', 'compras@floramericanorte.test', 'Vereda Chuntame, km 3 vía Madrid', 4,
   4.7420000, -74.2580000, 1, 1, NULL, NULL, '2026-10-05', '2026-10-05', '11:30:00'),
  ('f1000000-0000-4000-d000-000000000002', 1, 'Hortalizas Santa Elena', '900345601', '3',
   '3115550102', 'gerencia@hortalizassantaelena.test', 'Vereda Chipre, Rionegro', 6,
   6.1400000, -75.3900000, 1, 2, NULL, NULL, '2026-10-12', '2026-10-12', '09:45:00'),
  ('f1000000-0000-4000-d000-000000000003', 1, 'Agroinsumos Villavicencio', '901123450', '1',
   '3125550103', 'ventas@agroinsumosvillavicencio.test', 'Cra 22 # 10-45, Villavicencio', 16,
   NULL, NULL, 3, 5, 'c1000000-0000-4000-a000-000000000012', '2026-11-02', '2026-10-20', '2026-11-02', '14:50:00'),
  ('f1000000-0000-4000-d000-000000000004', 1, 'Cafés Especiales del Quindío', NULL, NULL,
   '3135550104', NULL, NULL, 15,
   NULL, NULL, 1, 4, NULL, NULL, '2026-11-09', '2026-11-09', '15:00:00');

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
-- ----------------------------------------------------------------------------
--    La agenda guarda visitas y seguimientos. Primero las actividades
--    iniciales y después los seguimientos que salen de ellas, porque dependen
--    de la actividad anterior.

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
  ('a1000000-0000-4000-e000-000000000018', 1, 'c1000000-0000-4000-a000-000000000010', 2, 5, NULL, NULL,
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

--    Las oportunidades son posibles ventas detectadas en las visitas; los
--    compromisos son lo que el RTC queda en hacer. Los recordatorios van al
--    final porque dependen de ambos.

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

--    Ventas realizadas: valor total = cantidad x precio unitario. Se guarda
--    el precio usado en el momento de la venta.

INSERT INTO venta
  (id_venta, id_usuario, id_cliente, id_producto, id_estado_venta, id_oportunidad,
   presentacion, id_unidad_medida, semana_anio, fecha, cantidad, precio_unitario, valor_total,
   fecha_cierre, fecha_actualizacion, hora_actualizacion)
VALUES
  ('a2000000-0000-4000-8000-000000000001', 1, 'c1000000-0000-4000-a000-000000000001',
   'e1000000-0000-4000-b000-000000000009', 2, NULL, 'Bolsa 25 kg', 2, 32, '2026-08-04',
   30.00, 98000.00, 2940000.00, '2026-08-04', '2026-08-04', '17:00:00'),
  ('a2000000-0000-4000-8000-000000000002', 1, 'c1000000-0000-4000-a000-000000000001',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 2, 37, '2026-09-08',
   20.00, 120000.00, 2400000.00, '2026-09-08', '2026-09-08', '17:00:00'),
  ('a2000000-0000-4000-8000-000000000003', 1, 'c1000000-0000-4000-a000-000000000001',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 2, 41, '2026-10-06',
   25.00, 128000.00, 3200000.00, '2026-10-06', '2026-10-06', '17:00:00'),
  ('a2000000-0000-4000-8000-000000000004', 1, 'c1000000-0000-4000-a000-000000000002',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 2, 38, '2026-09-15',
   40.00, 120000.00, 4800000.00, '2026-09-15', '2026-09-15', '16:30:00'),
  ('a2000000-0000-4000-8000-000000000005', 1, 'c1000000-0000-4000-a000-000000000002',
   'e1000000-0000-4000-b000-000000000004', 2, NULL, 'Bolsa 1 kg', 2, 42, '2026-10-13',
   60.00, 48500.00, 2910000.00, '2026-10-13', '2026-10-13', '15:00:00'),
  ('a2000000-0000-4000-8000-000000000006', 1, 'c1000000-0000-4000-a000-000000000003',
   'e1000000-0000-4000-b000-000000000005', 2, NULL, 'Botella 1 L', 1, 39, '2026-09-22',
   35.00, 62000.00, 2170000.00, '2026-09-22', '2026-09-22', '12:00:00'),
  ('a2000000-0000-4000-8000-000000000007', 1, 'c1000000-0000-4000-a000-000000000004',
   'e1000000-0000-4000-b000-000000000002', 2, NULL, 'Bulto 50 kg', 2, 43, '2026-10-20',
   50.00, 135000.00, 6750000.00, '2026-10-20', '2026-10-20', '09:15:00'),
  ('a2000000-0000-4000-8000-000000000008', 1, 'c1000000-0000-4000-a000-000000000005',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 2, 35, '2026-08-25',
   100.00, 120000.00, 12000000.00, '2026-08-25', '2026-08-25', '14:00:00'),
  ('a2000000-0000-4000-8000-000000000009', 1, 'c1000000-0000-4000-a000-000000000005',
   'e1000000-0000-4000-b000-000000000002', 2, NULL, 'Bulto 50 kg', 2, 44, '2026-10-27',
   80.00, 135000.00, 10800000.00, '2026-10-27', '2026-10-27', '14:00:00'),
  ('a2000000-0000-4000-8000-000000000010', 1, 'c1000000-0000-4000-a000-000000000006',
   'e1000000-0000-4000-b000-000000000006', 2, NULL, 'Garrafa 20 L', 1, 41, '2026-10-05',
   12.00, 310000.00, 3720000.00, '2026-10-05', '2026-10-05', '10:30:00'),
  ('a2000000-0000-4000-8000-000000000011', 1, 'c1000000-0000-4000-a000-000000000007',
   'e1000000-0000-4000-b000-000000000010', 2, NULL, 'Bulto 25 kg', 2, 40, '2026-09-29',
   90.00, 118000.00, 10620000.00, '2026-09-29', '2026-09-29', '13:00:00'),
  ('a2000000-0000-4000-8000-000000000012', 1, 'c1000000-0000-4000-a000-000000000008',
   'e1000000-0000-4000-b000-000000000003', 2, NULL, 'Bulto 50 kg', 2, 36, '2026-09-01',
   60.00, 142000.00, 8520000.00, '2026-09-01', '2026-09-01', '10:00:00'),
  ('a2000000-0000-4000-8000-000000000013', 1, 'c1000000-0000-4000-a000-000000000009',
   'e1000000-0000-4000-b000-000000000003', 2, '01000000-0000-4000-9000-000000000003',
   'Bulto 50 kg', 2, 46, '2026-11-12',
   150.00, 142000.00, 21300000.00, '2026-11-12', '2026-11-12', '18:00:00'),
  ('a2000000-0000-4000-8000-000000000014', 1, 'c1000000-0000-4000-a000-000000000009',
   'e1000000-0000-4000-b000-000000000001', 2, NULL, 'Bulto 50 kg', 2, 42, '2026-10-12',
   120.00, 128000.00, 15360000.00, '2026-10-12', '2026-10-12', '12:00:00'),
  ('a2000000-0000-4000-8000-000000000015', 1, 'c1000000-0000-4000-a000-000000000012',
   'e1000000-0000-4000-b000-000000000002', 2, '01000000-0000-4000-9000-000000000006',
   'Bulto 50 kg', 2, 46, '2026-11-09',
   100.00, 135000.00, 13500000.00, '2026-11-09', '2026-11-09', '14:55:00'),
  ('a2000000-0000-4000-8000-000000000016', 1, 'c1000000-0000-4000-a000-000000000010',
   'e1000000-0000-4000-b000-000000000004', 2, NULL, 'Bolsa 1 kg', 2, 29, '2026-07-14',
   30.00, 48500.00, 1455000.00, '2026-07-14', '2026-07-14', '12:25:00'),
  ('a2000000-0000-4000-8000-000000000017', 1, 'c1000000-0000-4000-a000-000000000003',
   'e1000000-0000-4000-b000-000000000007', 2, '01000000-0000-4000-9000-000000000005', 'Bolsa 500 g', 2, 46, '2026-11-10',
   20.00, NULL, NULL, '2026-11-10', '2026-11-10', '11:40:00');

-- -----------------------------------------------------------------------------
-- 7. MÓDULO 6 | COMPRAS PROYECTADAS
-- Esta información sirve como presupuesto de compras futuras por cliente,
-- producto, año y mes. La cantidad ajustada solo se diligencia cuando el RTC
-- modifica la cantidad que se había proyectado inicialmente.
-- -----------------------------------------------------------------------------
--    Compras proyectadas: funciona como presupuesto de compras futuras por
--    cliente.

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
--    Se registran las importaciones de Excel y la auditoría (quién hizo qué,
--    con fecha y hora).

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
  (2, 2, 1, '2026-11-16', '10:20:00', 'Inicio de sesión desde computador'),
  (3, 1, 2, '2026-11-10', '14:00:00', 'Solicitud de enlace de recuperación de contraseña'),
  (4, 1, 3, '2026-11-02', '15:10:00', 'Carga de documento RUT del cliente Agroinsumos Villavicencio'),
  (5, 1, 4, '2026-11-03', '09:30:00', 'Eliminación de documento duplicado de Flores La Sabana'),
  (6, 1, 5, '2026-11-01', '08:20:00', 'Importación confirmada: Ventas_RTC_Octubre2026.xlsx'),
  (7, 1, 6, '2026-09-08', '17:00:00', 'Cierre de venta a2000000-...-0002'),
  (8, 1, 6, '2026-10-27', '14:00:00', 'Cierre de venta a2000000-...-0009');

-- -----------------------------------------------------------------------------
-- 9. SINCRONIZACIÓN
-- Cuando dos dispositivos cambian el mismo campo, queda el valor que llegó primero
-- y el otro se guarda en el historial de conflictos (SYS-FR-077).
-- -----------------------------------------------------------------------------

INSERT INTO historial_conflicto
  (id_conflicto, id_usuario, tabla_afectada, id_registro, campo, valor_descartado,
   dispositivo, fecha, hora)
VALUES
  (1, 1, 'cliente', 'c1000000-0000-4000-a000-000000000002', 'grupo', 'Grupo Tequendama',
   'Computador de escritorio', '2026-11-12', '17:20:00');
