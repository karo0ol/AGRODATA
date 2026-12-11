-- ----
-- 1. Creación de cuentas
-- Las contrasenas se guardan cifradas, el script no contiene ninguna contrasena en texto plano.
-- ----

CREATE USER IF NOT EXISTS 'agrodata_admin'@'localhost'
  IDENTIFIED WITH caching_sha2_password AS 0x244124303035245733044D050A042A365B0773551F201B163B72515244796232332E48743163444D4936566A637371542E495A44347844644E4738556D7246736153482F6F44;
CREATE USER IF NOT EXISTS 'agrodata_app'@'localhost'
  IDENTIFIED WITH caching_sha2_password AS 0x2441243030352415671433650B3F34142E636D46265357675022592E444F4E73565A64455A703031494678484931756739543971525865635A6D6F6A4331392F66684A4A4330;
CREATE USER IF NOT EXISTS 'agrodata_backup'@'localhost'
  IDENTIFIED WITH caching_sha2_password AS 0x24412430303524222507351C6A515A134C6337744F2D5E217F2B32756C6E42324F7068546E617767617075564B54304B70686D6D397737625551766B6C764232447A6762462F;


-- Limpiar permisos anteriores de las tres cuentas para poder ejecutar este script, sin dejar permisos de una version anterior.

REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'agrodata_admin'@'localhost';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'agrodata_app'@'localhost';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'agrodata_backup'@'localhost';

-- ----
-- 2. agrodata_admin: control completo sobre agrodata_crm
-- Crea, modifica, borra tablas y da permisos dentro de esta base de datos
-- ----

GRANT ALL PRIVILEGES ON agrodata_crm.* TO 'agrodata_admin'@'localhost' WITH GRANT OPTION;

-- ----
-- 3. agrodata_app: la aplicacion
-- No tiene CREATE, ALTER, DROP ni GRANT: si alguien logra inyectar SQL
-- No puede borrar tablas ni cambiar la estructura.
-- Da acceso tabla por tabla en cuatro niveles. Ejecutar despues del DDL y de las vistas del DML
-- ----

-- 3.1 Catalogos de solo lectura (listas desplegables). La aplicacion no los modifica.
-- Los 25 catalogos del DDL.

GRANT SELECT ON agrodata_crm.departamento TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_actividad TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_compromiso TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_documento TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_importacion TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_oportunidad TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_uso_producto TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.estado_venta TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.formato_archivo TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.modelo_negocio TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.municipio TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.resultado_visita TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.sector TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.target_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_actividad TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_compromiso TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_cultivo TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_documento TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_evento_auditoria TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.tipo_token TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.unidad_medida TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.unidad_negocio TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.zona TO 'agrodata_app'@'localhost';

-- 3.2 Tablas de negocio: consultar, agregar, modificar y eliminar.
-- 17 tablas.

GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.actividad TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.cliente TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.cliente_cultivo TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.cliente_producto_interes TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.compra_proyectada TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.compromiso TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.documento_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.importacion TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.oportunidad TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.producto TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.prospecto TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.prospecto_contacto TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.prospecto_seguimiento TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.recordatorio TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.suscripcion_push TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.token_usuario TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON agrodata_crm.usuario TO 'agrodata_app'@'localhost';

-- 3.3 Ventas: consultar, agregar y modificar. Sin DELETE.
-- Las ventas anulada no se eliminan, se marcan con fecha_anulacion con UPDATE.

GRANT SELECT, INSERT, UPDATE ON agrodata_crm.venta TO 'agrodata_app'@'localhost';

-- 3.4 Auditoria y conflictos de sincronizacion: la aplicacion solo puede leer y agregar eventos.
-- Sin UPDATE ni DELETE, nadie puede alterar ni borrar el historial desde la aplicacion.

GRANT SELECT, INSERT ON agrodata_crm.registro_auditoria TO 'agrodata_app'@'localhost';
GRANT SELECT, INSERT ON agrodata_crm.historial_conflicto TO 'agrodata_app'@'localhost';

-- 3.5 Vistas: solo lectura. Son las 25 vistas del DML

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
GRANT SELECT ON agrodata_crm.v_estado_uso_producto TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_exportacion_clientes TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_ficha_cliente TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_frecuencia_compra TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_importaciones TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_oportunidades TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_oportunidades_abiertas TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_productos_mas_vendidos TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_prospecto_historial TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_prospectos TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_recordatorios TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_resultados_visita TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_ventas_cliente_producto TO 'agrodata_app'@'localhost';
GRANT SELECT ON agrodata_crm.v_ventas_detalle TO 'agrodata_app'@'localhost';

-- ----
-- 4. agrodata_backup: copia de seguridad diaria
-- Solo hace lectura. LOCK TABLES para evitar que cambien los datos mientras se copian y SHOW VIEW permite copiar tambien las vistas.
-- ----

GRANT SELECT, LOCK TABLES, SHOW VIEW ON agrodata_crm.* TO 'agrodata_backup'@'localhost';

-- ----
-- ############################## VERIFICACIONES ##############################
-- ----

-- ----
-- 5. Revisar los permisos que se dieron
-- ----

SHOW GRANTS FOR 'agrodata_admin'@'localhost';
SHOW GRANTS FOR 'agrodata_backup'@'localhost';

-- agrodata_app tiene muchas filas (una por tabla y vista). Esta consulta las resume por nivel.
-- El resultado esperado debe ser: Solo lectura = 50, Lectura y agregar = 2, Lectura, agregar y modificar = 1,
-- Lectura y escritura completa = 17 (en total los 70 objetos de la base).

SELECT tipo_permiso, COUNT(*) AS objetos
FROM (
  SELECT
    table_name,
    CASE
      WHEN SUM(privilege_type <> 'SELECT') = 0 THEN 'Solo lectura'
      WHEN SUM(privilege_type IN ('UPDATE', 'DELETE')) = 0 THEN 'Lectura y agregar'
      WHEN SUM(privilege_type = 'DELETE') = 0 THEN 'Lectura, agregar y modificar'
      ELSE 'Lectura y escritura completa'
    END AS tipo_permiso
  FROM information_schema.table_privileges
  WHERE grantee = "'agrodata_app'@'localhost'"
    AND table_schema = 'agrodata_crm'
  GROUP BY table_name
) AS resumen
GROUP BY tipo_permiso;

-- Verificar que no quede ninguna tabla o vista sin permiso para la aplicacion.
-- Resultado esperado: vacio. Si aparece algo, es un objeto nuevo del DDL que falta en la seccion 3.

SELECT t.table_name, t.table_type
FROM information_schema.tables t
LEFT JOIN information_schema.table_privileges p
  ON p.table_schema = t.table_schema
 AND p.table_name = t.table_name
 AND p.grantee = "'agrodata_app'@'localhost'"
WHERE t.table_schema = 'agrodata_crm'
  AND p.table_name IS NULL;

-- Verificar que las tres cuentas guardan la contrasena cifrada y no en texto plano.
-- Resultado esperado: plugin = caching_sha2_password y hash_bytes = 70 (7 del prefijo + 20 de sal + 43 de hash).

SELECT user AS cuenta, plugin, LENGTH(authentication_string) AS hash_bytes
FROM mysql.user
WHERE user IN ('agrodata_admin', 'agrodata_app', 'agrodata_backup');

-- ----
-- 6. Ejemplos de REVOKE y de cambio de contrasena. COMENTADOS PARA NO EJECUTARLOS.
-- ----

-- Quitar a la aplicacion la posibilidad de borrar compromisos:
-- REVOKE DELETE ON agrodata_crm.compromiso FROM 'agrodata_app'@'localhost';
-- Volver a darselo:
-- GRANT DELETE ON agrodata_crm.compromiso TO 'agrodata_app'@'localhost';
-- Eliminar una cuenta por completo:
-- DROP USER 'agrodata_backup'@'localhost';

-- Cambiar la contrasena de una cuenta. Ejecutarlo desde la consola, no dejarlo escrito en ningun script.
-- El servidor la cifra solo; en la base queda unicamente el hash.
-- ALTER USER 'agrodata_app'@'localhost' IDENTIFIED WITH caching_sha2_password BY 'EscribaAquiLaClaveNueva';

-- Obtener el hash de la cuenta para pegarlo en la seccion 1 (despues de cambiar la contrasena):
-- SELECT CONCAT('0x', HEX(authentication_string)) AS hash_hex
-- FROM mysql.user
-- WHERE user = 'agrodata_app' AND host = 'localhost';

-- ----
-- 7. Aislamiento entre RTC: ejemplos para el backend
-- Esto NO lo controla el DCL: lo hace la aplicacion en cada consulta, usando el
-- id_usuario de la sesion.
-- ----

USE agrodata_crm;

SET @id_usuario_sesion = 1;

-- Directo: la tabla tiene id_usuario.

SELECT id_cliente, nombre_empresa_finca
FROM cliente
WHERE id_usuario = @id_usuario_sesion;

-- Directo en una vista que trae id_usuario.

SELECT id_cliente, cliente, producto, estado_de_uso
FROM v_estado_uso_producto
WHERE id_usuario = @id_usuario_sesion;

-- Con JOIN a cliente: oportunidades, compromisos, documentos, compras proyectadas, cultivos y productos de interes del cliente.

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

-- Con JOIN a producto: una vista sin id_usuario, como v_productos_mas_vendidos.

SELECT vp.producto, vp.numero_ventas, vp.cantidad_vendida
FROM v_productos_mas_vendidos vp
INNER JOIN producto p ON vp.id_producto = p.id_producto
WHERE p.id_usuario = @id_usuario_sesion;
