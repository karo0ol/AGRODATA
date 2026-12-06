CREATE DATABASE IF NOT EXISTS agrodata_crm
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agrodata_crm;

-- ==
-- 1. Tablas Catalogo (ENUMS o listas desplegables)
-- ==

-- Listas de ubicacion
CREATE TABLE departamento (
  id_departamento INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_departamento)
);

CREATE TABLE zona (
  id_zona INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_zona)
);

-- Cada municipio pertenece a un departamento y a una zona comercial
CREATE TABLE municipio (
  id_municipio INT NOT NULL AUTO_INCREMENT,
  id_departamento INT NOT NULL,
  id_zona INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  PRIMARY KEY (id_municipio),
  UNIQUE (id_departamento, nombre),                 -- un nombre puede estar en otro departamento (SYS-FR-088)
  FOREIGN KEY (id_departamento) REFERENCES departamento (id_departamento),
  FOREIGN KEY (id_zona) REFERENCES zona (id_zona)
);

CREATE TABLE unidad_negocio (
  id_unidad_negocio INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_unidad_negocio)
);

-- (B2B, B2C)
CREATE TABLE tipo_cliente (
  id_tipo_cliente INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_tipo_cliente)
);

-- (activo, inactivo, nuevo)
CREATE TABLE estado_cliente (          
  id_estado_cliente INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_estado_cliente)
);

-- (grande, mediano, pequeno)
CREATE TABLE target_cliente (
  id_target INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_target)
);

CREATE TABLE tipo_cultivo (
  id_tipo_cultivo INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_tipo_cultivo)
);

-- (en uso, sin uso, no codificado)
CREATE TABLE estado_uso_producto (
  id_estado_uso INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_estado_uso)
);

-- (RUT, Camara de Comercio, cedula rep. legal, certificacion bancaria, autorizacion de datos)
CREATE TABLE tipo_documento (          
  id_tipo_documento INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_tipo_documento)
);

-- (PDF, JPG, PNG)
CREATE TABLE formato_archivo (         
  id_formato_archivo INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(10) NOT NULL,
  PRIMARY KEY (id_formato_archivo)
);

-- (cargado, sin cargar)
CREATE TABLE estado_documento (        
  id_estado_documento INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_estado_documento)
);

-- (litro, kilogramo, metro)
CREATE TABLE unidad_medida (
  id_unidad_medida INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_unidad_medida)
);

-- Prospectos
CREATE TABLE modelo_negocio (
  id_modelo_negocio INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_modelo_negocio)
);

CREATE TABLE sector (
  id_sector INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_sector)
);

-- (visita, seguimiento, control 3 meses, control 6 meses, congreso, vacaciones)
CREATE TABLE tipo_actividad (          
  id_tipo_actividad INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  PRIMARY KEY (id_tipo_actividad)
);

-- (programada, realizada, cancelada, reprogramada, sin registrar)
CREATE TABLE estado_actividad (        
  id_estado_actividad INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_estado_actividad)
);

-- (mostro interes, pidio muestra, necesita otra visita, evaluando, sin intencion)
CREATE TABLE resultado_visita (        
  id_resultado_visita INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id_resultado_visita)
);

-- (abierta, convertida en venta, en pausa, sin intencion de compra)
CREATE TABLE estado_oportunidad (      
  id_estado_oportunidad INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  PRIMARY KEY (id_estado_oportunidad)
);

-- (muestra, promocion, entrega, conciliacion de pago, marketing, accion / otro)
CREATE TABLE tipo_compromiso (         
  id_tipo_compromiso INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(60) NOT NULL,
  PRIMARY KEY (id_tipo_compromiso)
);

-- (pendiente, cumplido, incumplido)
CREATE TABLE estado_compromiso (       
  id_estado_compromiso INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_estado_compromiso)
);

-- (cerrada, anulada)
CREATE TABLE estado_venta (            
  id_estado_venta INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_estado_venta)
);

-- (inicio de sesion, cambio y recuperacion de clave, documentos, importacion, exportacion, anonimizacion, cierre de venta)
CREATE TABLE tipo_evento_auditoria (   
  id_tipo_evento INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(60) NOT NULL,
  PRIMARY KEY (id_tipo_evento)
);

-- (vista previa, confirmada, cancelada)
CREATE TABLE estado_importacion (      
  id_estado_importacion INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30) NOT NULL,
  PRIMARY KEY (id_estado_importacion)
);

-- Tokens de verificacion, recuperacion (verificacion de correo, recuperacion de contrasena)
CREATE TABLE tipo_token (              
  id_tipo_token INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(40) NOT NULL,
  PRIMARY KEY (id_tipo_token)
);


-- ==
-- 2. M1 - CUENTA Y ACCESO
-- ==


CREATE TABLE usuario (
  id_usuario INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  correo_pendiente VARCHAR(150) NULL,              
  contrasena_hash VARCHAR(255) NOT NULL,
  correo_verificado BOOLEAN NOT NULL DEFAULT FALSE,
  fecha_autorizacion_datos DATE NOT NULL,         
  version_politica VARCHAR(10) NOT NULL DEFAULT '1.0',  
  tolerancia_seguimiento INT NOT NULL DEFAULT 20,   
  PRIMARY KEY (id_usuario),
  CHECK (tolerancia_seguimiento BETWEEN 0 AND 100)
);

CREATE TABLE token_usuario (
  id_token INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  id_tipo_token INT NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  fecha_creacion DATE NOT NULL,
  hora_creacion TIME NOT NULL,
  fecha_vencimiento DATE NOT NULL,
  hora_vencimiento TIME NOT NULL,
  usado BOOLEAN NOT NULL DEFAULT FALSE,            -- de un solo uso
  PRIMARY KEY (id_token),
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_tipo_token) REFERENCES tipo_token (id_tipo_token)
);

CREATE TABLE suscripcion_push (
  id_suscripcion INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  endpoint VARCHAR(500) NOT NULL,
  clave_p256dh VARCHAR(255) NOT NULL,
  clave_auth VARCHAR(255) NOT NULL,
  fecha_registro DATE NOT NULL,
  PRIMARY KEY (id_suscripcion),
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
);

-- ==
-- 3. M2 - CLIENTES, PROSPECTOS Y DOCUMENTOS
-- Los id de las tablas que se crean sin conexion son VARCHAR(36)
-- porque el dispositivo genera el identificador.
-- ==

CREATE TABLE cliente (
  id_cliente VARCHAR(36) NOT NULL,
  id_usuario INT NOT NULL,                          -- RTC propietario
  nombre_empresa_finca VARCHAR(150) NULL,           -- finca o, si no tiene, nombre de la empresa (NULL si se anonimiza)
  finca_normalizada VARCHAR(150) NULL,              -- en mayusculas, sin tildes y sin espacios sobrantes (SYS-FR-066)
  nit VARCHAR(20) NULL,                             -- NIT o cedula sin DV; un mismo NIT puede tener varias fincas
  dv CHAR(1) NULL,                                  -- digito de verificacion del NIT
  nit_normalizado VARCHAR(20) NULL,                 -- solo digitos, sin DV
  es_persona_natural BOOLEAN NOT NULL DEFAULT FALSE,  -- empresa o persona natural (SYS-FR-135)
  contacto_generico VARCHAR(150) NULL,              -- telefono o correo general (SYS-FR-136)
  nombre_contacto VARCHAR(100) NULL,
  telefono_contacto VARCHAR(30) NULL,
  grupo VARCHAR(100) NOT NULL DEFAULT 'Independiente',
  id_target INT NOT NULL,                           
  numero_excel INT NULL,                            
  id_municipio INT NOT NULL,                        -- la zona y el departamento salen del municipio
  id_unidad_negocio INT NULL,                       -- opcional (SYS-FR-008)
  id_tipo_cliente INT NOT NULL,
  id_estado_cliente INT NOT NULL,
  frecuencia_compra_dias INT NULL,                  -- SYS-FR-055: cada cuantos dias compra normalmente
  frecuencia_ajustada_dias INT NULL,                -- ajuste manual del RTC (SYS-FR-058)
  patron_compra VARCHAR(10) NOT NULL DEFAULT 'Regular',  -- Regular o Por meses (SYS-FR-139)
  latitud DECIMAL(10,7) NULL,                       -- SYS-FR-020 y 092: ubicacion guardada con el GPS (vacia si aun no se guarda)
  longitud DECIMAL(10,7) NULL,
  fecha_captura_ubicacion DATE NULL,                -- dia en que se guardo la ubicacion (SYS-FR-092)
  fecha_registro DATE NOT NULL,                     -- base para controles a 3 y 6 meses
  fecha_actualizacion DATE NOT NULL,                -- sincronizacion (SYS-FR-077)
  hora_actualizacion TIME NOT NULL,
  version INT NOT NULL DEFAULT 1,
  fecha_anonimizacion DATE NULL,                    -- SYS-FR-122
  PRIMARY KEY (id_cliente),
  UNIQUE (id_usuario, nit_normalizado, finca_normalizada),   -- la llave es NIT + finca (SYS-FR-086)
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_municipio) REFERENCES municipio (id_municipio),
  FOREIGN KEY (id_unidad_negocio) REFERENCES unidad_negocio (id_unidad_negocio),
  FOREIGN KEY (id_tipo_cliente) REFERENCES tipo_cliente (id_tipo_cliente),
  FOREIGN KEY (id_estado_cliente) REFERENCES estado_cliente (id_estado_cliente),
  FOREIGN KEY (id_target) REFERENCES target_cliente (id_target),
  CHECK (patron_compra IN ('Regular', 'Por meses'))
);


CREATE TABLE cliente_cultivo (
  id_cliente VARCHAR(36) NOT NULL,
  id_tipo_cultivo INT NOT NULL,
  PRIMARY KEY (id_cliente, id_tipo_cultivo),
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  FOREIGN KEY (id_tipo_cultivo) REFERENCES tipo_cultivo (id_tipo_cultivo)
);

CREATE TABLE producto (
  id_producto VARCHAR(36) NOT NULL,
  id_usuario INT NOT NULL,
  referencia VARCHAR(50) NOT NULL,
  nombre VARCHAR(150) NULL,
  presentacion VARCHAR(50) NULL,
  contenido DECIMAL(10,2) NULL,                     -- contenido de la presentacion (SYS-FR-044)
  id_unidad_medida INT NOT NULL,                    -- SYS-FR-160
  precio_unitario DECIMAL(15,2) NULL,               -- vacio hasta que el RTC lo digite
  fecha_actualizacion DATE NOT NULL,
  hora_actualizacion TIME NOT NULL,
  version INT NOT NULL DEFAULT 1,
  PRIMARY KEY (id_producto),
  UNIQUE (id_usuario, referencia),                  -- evita duplicados al importar el Excel
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_unidad_medida) REFERENCES unidad_medida (id_unidad_medida)
);

CREATE TABLE cliente_producto_interes (
  id_cliente VARCHAR(36) NOT NULL,
  id_producto VARCHAR(36) NOT NULL,
  id_estado_uso INT NOT NULL,                       -- SYS-FR-087 y 097 (inicia en no codificado)
  PRIMARY KEY (id_cliente, id_producto),
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  FOREIGN KEY (id_producto) REFERENCES producto (id_producto),
  FOREIGN KEY (id_estado_uso) REFERENCES estado_uso_producto (id_estado_uso)
);

CREATE TABLE documento_cliente (
  id_documento VARCHAR(36) NOT NULL,
  id_cliente VARCHAR(36) NOT NULL,
  id_tipo_documento INT NOT NULL,
  id_formato_archivo INT NULL,                      -- NULL mientras el documento esta "Sin cargar"
  id_estado_documento INT NOT NULL,
  nombre_archivo VARCHAR(255) NULL,                 -- nombre generico: Documento 1, Documento 2 (SYS-FR-014)
  nota VARCHAR(255) NULL,
  referencia_almacenamiento VARCHAR(500) NULL,      -- el archivo NO se guarda en la BD
  tamano_bytes INT NULL,
  fecha_carga DATE NULL,
  PRIMARY KEY (id_documento),
  UNIQUE (id_cliente, id_tipo_documento),           -- un solo documento por tipo y por cliente (SYS-FR-015)
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  FOREIGN KEY (id_tipo_documento) REFERENCES tipo_documento (id_tipo_documento),
  FOREIGN KEY (id_formato_archivo) REFERENCES formato_archivo (id_formato_archivo),
  FOREIGN KEY (id_estado_documento) REFERENCES estado_documento (id_estado_documento)
);

CREATE TABLE prospecto (
  id_prospecto VARCHAR(36) NOT NULL,
  id_usuario INT NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  nit VARCHAR(20) NULL,
  dv CHAR(1) NULL,
  telefono VARCHAR(30) NULL,
  correo VARCHAR(150) NULL,
  direccion VARCHAR(200) NULL,
  id_municipio INT NOT NULL,                        -- obligatorio (SYS-FR-021)
  latitud DECIMAL(10,7) NULL,
  longitud DECIMAL(10,7) NULL,
  id_modelo_negocio INT NULL,
  id_sector INT NULL,
  id_cliente VARCHAR(36) NULL,                      -- se llena al convertirlo en cliente
  fecha_conversion DATE NULL,                       -- SYS-FR-025
  fecha_registro DATE NOT NULL,
  fecha_actualizacion DATE NOT NULL,                -- sincronizacion (SYS-FR-077)
  hora_actualizacion TIME NOT NULL,
  version INT NOT NULL DEFAULT 1,
  PRIMARY KEY (id_prospecto),
  UNIQUE (id_usuario, nit),                         -- evita prospectos duplicados (SYS-FR-023)
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_municipio) REFERENCES municipio (id_municipio),
  FOREIGN KEY (id_modelo_negocio) REFERENCES modelo_negocio (id_modelo_negocio),
  FOREIGN KEY (id_sector) REFERENCES sector (id_sector),
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente)
);

CREATE TABLE prospecto_contacto (
  id_contacto INT NOT NULL AUTO_INCREMENT,
  id_prospecto VARCHAR(36) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  cargo VARCHAR(80) NULL,
  telefono VARCHAR(30) NULL,
  correo VARCHAR(150) NULL,
  PRIMARY KEY (id_contacto),
  FOREIGN KEY (id_prospecto) REFERENCES prospecto (id_prospecto)
);

CREATE TABLE prospecto_seguimiento (
  id_seguimiento INT NOT NULL AUTO_INCREMENT,
  id_prospecto VARCHAR(36) NOT NULL,
  fecha DATE NOT NULL,
  notas TEXT NULL,
  PRIMARY KEY (id_seguimiento),
  FOREIGN KEY (id_prospecto) REFERENCES prospecto (id_prospecto)
);

-- ==
-- 4. M3 - AGENDA Y REGISTRO DE VISITAS
-- Una sola tabla para visitas, seguimientos, controles (3 y 6 meses) y actividades del RTC
-- ==

CREATE TABLE actividad (
  id_actividad VARCHAR(36) NOT NULL,
  id_usuario INT NOT NULL,
  id_cliente VARCHAR(36) NULL,                      -- NULL si es de un prospecto o del RTC
  id_prospecto VARCHAR(36) NULL,                    -- visitas a prospectos (SYS-FR-132)
  id_tipo_actividad INT NOT NULL,
  id_estado_actividad INT NOT NULL,
  id_resultado_visita INT NULL,                     -- se llena al registrar la visita 
  id_actividad_origen VARCHAR(36) NULL,             -- visita que programo esta 
  fecha_programada DATE NOT NULL,
  hora_programada TIME NULL,                        -- opcional (SYS-FR-103)
  semana_anio INT NOT NULL,
  objetivo VARCHAR(255) NULL,
  notas TEXT NULL,
  fecha_realizacion DATE NULL,
  con_conflicto BOOLEAN NOT NULL DEFAULT FALSE,     -- SYS-FR-117
  fecha_actualizacion DATE NOT NULL,
  hora_actualizacion TIME NOT NULL,
  version INT NOT NULL DEFAULT 1,
  PRIMARY KEY (id_actividad),
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  FOREIGN KEY (id_prospecto) REFERENCES prospecto (id_prospecto),
  FOREIGN KEY (id_tipo_actividad) REFERENCES tipo_actividad (id_tipo_actividad),
  FOREIGN KEY (id_estado_actividad) REFERENCES estado_actividad (id_estado_actividad),
  FOREIGN KEY (id_resultado_visita) REFERENCES resultado_visita (id_resultado_visita),
  FOREIGN KEY (id_actividad_origen) REFERENCES actividad (id_actividad),
  CHECK (id_cliente IS NULL OR id_prospecto IS NULL)
);

CREATE TABLE recordatorio (
  id_recordatorio INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  id_actividad VARCHAR(36) NULL,
  id_compromiso VARCHAR(36) NULL,                   -- FK se agrega abajo (compromiso se crea despues)
  id_compra_proyectada INT NULL,                    -- FK se agrega abajo (SYS-FR-138)
  fecha_aviso DATE NOT NULL,
  mensaje VARCHAR(255) NOT NULL,
  leido BOOLEAN NOT NULL DEFAULT FALSE,
  enviado_push BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id_recordatorio),
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_actividad) REFERENCES actividad (id_actividad),
  CHECK ((id_actividad IS NOT NULL) + (id_compromiso IS NOT NULL)
       + (id_compra_proyectada IS NOT NULL) = 1)   -- viene de una actividad, un compromiso o una compra proyectada
);

-- ==
-- 5. M4 - OPORTUNIDADES Y COMPROMISOS
-- ==

CREATE TABLE oportunidad (
  id_oportunidad VARCHAR(36) NOT NULL,
  id_cliente VARCHAR(36) NOT NULL,
  id_producto VARCHAR(36) NOT NULL,
  id_estado_oportunidad INT NOT NULL,
  id_actividad VARCHAR(36) NULL,                    -- visita que la origino o actualizo
  cantidad_proyectada DECIMAL(12,2) NOT NULL,       -- NO es venta efectiva
  fecha_creacion DATE NOT NULL,
  fecha_actualizacion DATE NOT NULL,
  hora_actualizacion TIME NOT NULL,
  version INT NOT NULL DEFAULT 1,
  PRIMARY KEY (id_oportunidad),
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  FOREIGN KEY (id_producto) REFERENCES producto (id_producto),
  FOREIGN KEY (id_estado_oportunidad) REFERENCES estado_oportunidad (id_estado_oportunidad),
  FOREIGN KEY (id_actividad) REFERENCES actividad (id_actividad)
);

CREATE TABLE compromiso (
  id_compromiso VARCHAR(36) NOT NULL,
  id_cliente VARCHAR(36) NOT NULL,
  id_producto VARCHAR(36) NULL,                     -- NULL si el compromiso no es de un producto
  id_tipo_compromiso INT NOT NULL,
  id_estado_compromiso INT NOT NULL,
  id_actividad_seguimiento VARCHAR(36) NULL,     
  descripcion VARCHAR(255) NOT NULL,
  observaciones TEXT NULL,
  fecha_compromiso DATE NULL,                       -- fecha o semana (SYS-FR-038)
  anio INT NULL,
  semana_anio INT NULL,
  fecha_actualizacion DATE NOT NULL,
  hora_actualizacion TIME NOT NULL,
  version INT NOT NULL DEFAULT 1,
  PRIMARY KEY (id_compromiso),
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  FOREIGN KEY (id_producto) REFERENCES producto (id_producto),
  FOREIGN KEY (id_tipo_compromiso) REFERENCES tipo_compromiso (id_tipo_compromiso),
  FOREIGN KEY (id_estado_compromiso) REFERENCES estado_compromiso (id_estado_compromiso),
  FOREIGN KEY (id_actividad_seguimiento) REFERENCES actividad (id_actividad),
  CHECK (fecha_compromiso IS NOT NULL OR (anio IS NOT NULL AND semana_anio IS NOT NULL))
);

ALTER TABLE recordatorio
  ADD FOREIGN KEY (id_compromiso) REFERENCES compromiso (id_compromiso);

-- ==
-- 6. M5 - VENTAS REALIZADAS
-- ==

CREATE TABLE venta (
  id_venta VARCHAR(36) NOT NULL,
  id_usuario INT NOT NULL,
  id_cliente VARCHAR(36) NOT NULL,
  id_producto VARCHAR(36) NOT NULL,
  id_estado_venta INT NOT NULL,
  id_oportunidad VARCHAR(36) NULL,                  -- si viene de una oportunidad convertida
  presentacion VARCHAR(50) NULL,
  id_unidad_medida INT NOT NULL,                    -- unidad con la que se hizo la venta (SYS-FR-160)
  semana_anio INT NOT NULL,
  fecha DATE NOT NULL,
  cantidad DECIMAL(12,2) NOT NULL,
  precio_unitario DECIMAL(15,2) NULL,               -- precio usado, no cambia despues
  valor_total DECIMAL(15,2) NULL,                   -- NULL si el producto no tenia precio
  fecha_cierre DATE NULL,                           -- boton "Cerrar venta"
  fecha_anulacion DATE NULL,                        -- una venta anulada no se elimina (SYS-FR-147)
  fecha_actualizacion DATE NOT NULL,
  hora_actualizacion TIME NOT NULL,
  version INT NOT NULL DEFAULT 1,
  PRIMARY KEY (id_venta),
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  FOREIGN KEY (id_producto) REFERENCES producto (id_producto),
  FOREIGN KEY (id_estado_venta) REFERENCES estado_venta (id_estado_venta),
  FOREIGN KEY (id_oportunidad) REFERENCES oportunidad (id_oportunidad),
  FOREIGN KEY (id_unidad_medida) REFERENCES unidad_medida (id_unidad_medida)
);

-- ==
-- 7. M6 - SEGUIMIENTO POR HISTORIAL Y PRESUPUESTO
-- ==

CREATE TABLE compra_proyectada (
  id_compra_proyectada INT NOT NULL AUTO_INCREMENT,
  id_cliente VARCHAR(36) NOT NULL,
  id_producto VARCHAR(36) NOT NULL,
  anio INT NOT NULL,
  mes INT NOT NULL,                                 -- 1 a 12
  cantidad_proyectada DECIMAL(12,2) NOT NULL,
  cantidad_ajustada DECIMAL(12,2) NULL,             -- ajuste manual del RTC
  fecha_actualizacion DATE NOT NULL,
  hora_actualizacion TIME NOT NULL,
  version INT NOT NULL DEFAULT 1,
  PRIMARY KEY (id_compra_proyectada),
  UNIQUE (id_cliente, id_producto, anio, mes),
  FOREIGN KEY (id_cliente) REFERENCES cliente (id_cliente),
  FOREIGN KEY (id_producto) REFERENCES producto (id_producto),
  CHECK (mes BETWEEN 1 AND 12)
);

ALTER TABLE recordatorio
  ADD FOREIGN KEY (id_compra_proyectada) REFERENCES compra_proyectada (id_compra_proyectada);

-- ==
-- 8. M7 - IMPORTACION Y AUDITORIA
-- ==

CREATE TABLE importacion (
  id_importacion INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  id_estado_importacion INT NOT NULL,
  nombre_archivo VARCHAR(255) NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  registros_nuevos INT NOT NULL DEFAULT 0,
  registros_actualizados INT NOT NULL DEFAULT 0,
  registros_omitidos INT NOT NULL DEFAULT 0,
  registros_por_resolver INT NOT NULL DEFAULT 0,    -- NIT con varias fincas, finca vacia (SYS-FR-065 y 069)
  registros_con_error INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id_importacion),
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_estado_importacion) REFERENCES estado_importacion (id_estado_importacion)
);

CREATE TABLE registro_auditoria (
  id_auditoria INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  id_tipo_evento INT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  detalle VARCHAR(255) NULL,
  PRIMARY KEY (id_auditoria),
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_tipo_evento) REFERENCES tipo_evento_auditoria (id_tipo_evento)
);

-- ==
-- 9. M8 - SINCRONIZACION
-- ==

CREATE TABLE historial_conflicto (
  id_conflicto INT NOT NULL AUTO_INCREMENT,
  id_usuario INT NOT NULL,
  tabla_afectada VARCHAR(50) NOT NULL,
  id_registro VARCHAR(36) NOT NULL,
  campo VARCHAR(50) NOT NULL,
  valor_descartado TEXT NULL,                       -- valor que no prevalecio (SYS-FR-077 y 123)
  dispositivo VARCHAR(100) NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  PRIMARY KEY (id_conflicto),
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
);
