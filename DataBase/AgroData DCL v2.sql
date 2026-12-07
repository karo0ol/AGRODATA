
-- ----
-- 1. Crear las cuentas (CREATE USER)
-- ----

CREATE USER IF NOT EXISTS 'agrodata_admin'@'localhost'  IDENTIFIED BY 'Admin#Cambiar2026';
CREATE USER IF NOT EXISTS 'agrodata_app'@'localhost'    IDENTIFIED BY 'App#Cambiar2026';
CREATE USER IF NOT EXISTS 'agrodata_backup'@'localhost' IDENTIFIED BY 'Backup#Cambiar2026';

-- Limpia los permisos anteriores de las tres cuentas para poder volver a ejecutar este script sin que queden permisos de una version anterior.

REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'agrodata_admin'@'localhost';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'agrodata_app'@'localhost';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'agrodata_backup'@'localhost';

-- ----
-- 2. agrodata_admin: control total sobre la base agrodata_crm
-- Puede crear, modificar y borrar tablas y dar permisos dentro de esta base de datos
-- ----

GRANT ALL PRIVILEGES ON agrodata_crm.* TO 'agrodata_admin'@'localhost';

-- ----
-- 3. agrodata_app: la aplicacion
-- No tiene CREATE, ALTER, DROP ni GRANT: si alguien logra inyectar SQL
-- (SYS-SEC-015), no puede borrar tablas ni cambiar la estructura.
-- Se otorga tabla por tabla en tres niveles.
-- ----

-- 3.1 Catalogos de solo lectura (listas desplegables). La aplicacion no los modifica.

GRANT SELECT ON agrodata_crm.departamento TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.municipio TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.zona TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.unidad_negocio TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_cultivo TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_documento TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.formato_archivo TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_documento TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.modelo_negocio TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.sector TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_actividad TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_actividad TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.resultado_visita TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_oportunidad TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_compromiso TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_compromiso TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_venta TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_evento_auditoria TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_importacion TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_token TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_uso_producto TO 'agrodata_app'@'localhost';

-- 3.2 Tablas de negocio: consultar, agregar, modificar y eliminar. grupo_cliente y target_cliente quedan aquí 

GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.actividad TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.cliente TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.cliente_cultivo TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.cliente_producto_interes TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.compra_proyectada TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.compromiso TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.documento_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.grupo_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.importacion TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.oportunidad TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.producto TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.producto_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.prospecto TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.prospecto_contacto TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.prospecto_seguimiento TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.recordatorio TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.suscripcion_push TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.target_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.token_usuario TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.usuario TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.venta TO 'agrodata_app'@'localhost';

-- 3.3 Auditoria: la aplicacion solo puede leer y agregar eventos.
-- Sin UPDATE ni DELETE, nadie puede alterar ni borrar el historial desde la aplicacion.

GRANT SELECT, INSERT ON agrodata_crm.registro_auditoria TO 'agrodata_app'@'localhost';

-- 3.4 Vistas: solo lectura.

GRANT SELECT ON agrodata_crm.v_agenda_semanal TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_auditoria TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_calendario_mensual TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_catalogo_productos TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_cliente_cultivos_productos TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_compras_proyectadas TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_compromisos TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_cuentas_rtc TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_cumplimiento_compromisos TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_documentos_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_estado_documentos_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_ficha_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_frecuencia_compra TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_importaciones TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_oportunidades TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_oportunidades_abiertas TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_producto_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_productos_mas_vendidos TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_prospecto_historial TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_prospectos TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_recordatorios TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_resultados_visita TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_ventas_cliente_producto TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_ventas_detalle TO 'agrodata_app'@'localhost';

-- ----
-- 4. agrodata_backup: copia de seguridad diaria (SW-REL-003)
-- Solo lee. LOCK TABLES evitara que cambien los datos mientras se copian y SHOW VIEW permite copiar tambien las vistas.
-- ----
GRANT SELECT, LOCK TABLES, SHOW VIEW ON agrodata_crm.* TO 'agrodata_backup'@'localhost';

-- ----
-- 5. Revisar los permisos concedidos
-- ----

SHOW GRANTS FOR 'agrodata_admin'@'localhost';
SHOW GRANTS FOR 'agrodata_backup'@'localhost';

-- agrodata_app tiene muchas filas (una por tabla y vista). Esta consulta las resume:

SELECT
  CASE
    WHEN privilege_type = 'SELECT' THEN 'Solo lectura'
    ELSE 'Escritura'
  END AS tipo_permiso,
  COUNT(DISTINCT table_name) AS objetos
FROM information_schema.table_privileges
WHERE grantee = "'agrodata_app'@'localhost'"
  AND table_schema = 'agrodata_crm'
GROUP BY tipo_permiso;

-- ----
-- 6. Ejemplos de REVOKE (quitar permisos). COMENTADOS PARA NO EJECUTARLOS.
-- ----

-- Quitar a la aplicacion la posibilidad de borrar ventas:
-- REVOKE DELETE ON agrodata_crm.venta FROM 'agrodata_app'@'localhost';
-- Volver a darselo:
-- GRANT DELETE ON agrodata_crm.venta TO 'agrodata_app'@'localhost';
-- Eliminar una cuenta por completo:
-- DROP USER 'agrodata_backup'@'localhost';

-- ----
-- 7. Aislamiento entre RTC (SYS-SEC-002): ejemplos para el backend
-- Esto NO lo controla el DCL: lo hace la aplicacion en cada consulta, usando el
-- id_usuario de la sesion. Solo cliente, producto, prospecto, actividad y venta
-- tienen id_usuario; en las demas tablas se llega al dueno con un JOIN.
-- ----

SET @id_usuario_sesion = 1;

-- Directo: la tabla tiene id_usuario.

SELECT id_cliente, nombre_empresa_finca
FROM cliente
WHERE id_usuario = @id_usuario_sesion;

-- Con JOIN a cliente: oportunidades, compromisos, documentos, compras proyectadas y productos del cliente.

SELECT o.id_oportunidad, c.nombre_empresa_finca, o.cantidad_proyectada
FROM oportunidad o
INNER JOIN cliente c ON o.id_cliente = c.id_cliente
WHERE c.id_usuario = @id_usuario_sesion;

SELECT d.id_documento, c.nombre_empresa_finca, d.nombre_archivo
FROM documento_cliente d
INNER JOIN cliente c ON d.id_cliente = c.id_cliente
WHERE c.id_usuario = @id_usuario_sesion;

-- Con JOIN a prospecto: contactos y seguimientos de prospectos.

SELECT pc.id_contacto, p.nombre AS prospecto, pc.nombre AS contacto
FROM prospecto_contacto pc
INNER JOIN prospecto p ON pc.id_prospecto = p.id_prospecto
WHERE p.id_usuario = @id_usuario_sesion;
