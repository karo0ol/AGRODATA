-- =============================================================================
-- AGRODATA CRM | DML | PESTAÑA 2 de 7: VISTAS
-- =============================================================================
--
-- Orden de ejecución: 2.º, después de 01. Las vistas no usan parámetros.
--    Una VISTA es una consulta guardada con nombre: se crea una vez y luego se usa
--    como si fuera una tabla (SELECT * FROM nombre_vista).
--    Aquí están las 25 vistas del proyecto, ordenadas por grupo de requisitos del
--    SyRS. Cada una indica el requisito que comprueba y debajo tiene un SELECT de
--    prueba para mostrar el resultado.
--    Ventaja para explicar: se evita repetir JOIN largos en cada consulta; las
--    consultas de la pestaña 03 reutilizan estas vistas.
-- =============================================================================

USE agrodata_crm;
SET NAMES utf8mb4;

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
  u.fecha_autorizacion_datos,
  u.version_politica
FROM usuario u;

SELECT * FROM v_cuentas_rtc;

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
LEFT JOIN unidad_negocio un
  ON c.id_unidad_negocio = un.id_unidad_negocio
INNER JOIN tipo_cliente tc
  ON c.id_tipo_cliente = tc.id_tipo_cliente
INNER JOIN estado_cliente ec
  ON c.id_estado_cliente = ec.id_estado_cliente
LEFT JOIN target_cliente tg
  ON c.id_target = tg.id_target;

SELECT * FROM v_ficha_cliente;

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
  COALESCE(MAX(CASE WHEN td.nombre = 'Certificación bancaria' THEN ed.nombre END), 'Sin cargar') AS certificacion_bancaria,
  COALESCE(MAX(CASE WHEN td.nombre = 'Autorización de tratamiento de datos' THEN ed.nombre END), 'Sin cargar') AS autorizacion_datos
FROM cliente c
LEFT JOIN documento_cliente dc
  ON dc.id_cliente = c.id_cliente
LEFT JOIN tipo_documento td
  ON dc.id_tipo_documento = td.id_tipo_documento
LEFT JOIN estado_documento ed
  ON dc.id_estado_documento = ed.id_estado_documento
GROUP BY c.id_cliente, c.nombre_empresa_finca;

SELECT * FROM v_estado_documentos_cliente;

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

-- SYS-FR-087 | Estado de uso del producto por cliente (en uso, sin uso o no
-- codificado), visible en la ficha.
-- VISTA: productos de cada cliente con su estado de uso. Todo producto inicia
-- como "No codificado" (SYS-FR-097).


CREATE OR REPLACE VIEW v_estado_uso_producto AS
SELECT
  c.id_cliente,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  p.nombre AS producto,
  p.presentacion,
  eu.nombre AS estado_de_uso
FROM cliente_producto_interes cpi
INNER JOIN cliente c
  ON cpi.id_cliente = c.id_cliente
INNER JOIN producto p
  ON cpi.id_producto = p.id_producto
INNER JOIN estado_uso_producto eu
  ON cpi.id_estado_uso = eu.id_estado_uso;

SELECT * FROM v_estado_uso_producto ORDER BY cliente, producto;

-- -----------------------------------------------------------------------------
-- 9.3 AGENDA Y VISITAS (SYS-FR-026 a 033 y 081 a 085)
-- -----------------------------------------------------------------------------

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

SELECT * FROM v_agenda_semanal ORDER BY fecha_programada;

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

-- SYS-FR-081 | Calendario mensual con visitas (incluidas las "Sin registrar"),
-- compromisos y seguimientos pendientes.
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
WHERE a.id_estado_actividad IN (1, 4, 5)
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
WHERE co.id_estado_compromiso = 1
  AND co.fecha_compromiso IS NOT NULL;

SELECT * FROM v_calendario_mensual ORDER BY fecha;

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

-- SYS-FR-038 | Registrar compromisos de los seis tipos con su estado.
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

-- SYS-FR-041 | Calcular el porcentaje de cumplimiento:
-- cumplidos ÷ (cumplidos + incumplidos) × 100. Los pendientes no cuentan.
-- VISTA: porcentaje de cumplimiento por cliente. Si solo tiene pendientes muestra
-- "Sin datos".
CREATE OR REPLACE VIEW v_cumplimiento_compromisos AS
SELECT
  c.id_cliente,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  COUNT(co.id_compromiso) AS compromisos_pactados,
  SUM(co.id_estado_compromiso = 2) AS cumplidos,
  SUM(co.id_estado_compromiso = 3) AS incumplidos,
  SUM(co.id_estado_compromiso = 1) AS pendientes,
  COALESCE(CAST(ROUND(SUM(co.id_estado_compromiso = 2)
    / NULLIF(SUM(co.id_estado_compromiso IN (2, 3)), 0) * 100, 2) AS CHAR), 'Sin datos') AS porcentaje_cumplimiento
FROM cliente c
INNER JOIN compromiso co
  ON co.id_cliente = c.id_cliente
GROUP BY c.id_cliente, c.id_usuario, c.nombre_empresa_finca;

SELECT * FROM v_cumplimiento_compromisos;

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
  contenido,
  id_unidad_medida,
  precio_unitario,
  CONCAT_WS(' - ', referencia, nombre, presentacion) AS opcion_lista,
  CASE WHEN precio_unitario IS NULL THEN 'Sin precio' ELSE 'Con precio' END AS situacion_precio
FROM producto;

SELECT * FROM v_catalogo_productos ORDER BY referencia;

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
  um.nombre AS unidad_medida,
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
  ON v.id_estado_venta = ev.id_estado_venta
INNER JOIN unidad_medida um
  ON v.id_unidad_medida = um.id_unidad_medida;

SELECT * FROM v_ventas_detalle ORDER BY fecha;

-- -----------------------------------------------------------------------------
-- 9.6 SEGUIMIENTO POR HISTORIAL Y PRESUPUESTO (SYS-FR-052 a 059)
-- -----------------------------------------------------------------------------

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

-- SYS-FR-055 | Programar seguimientos según la frecuencia de compra.
-- VISTA: por cliente, su frecuencia de compra, la última compra y la fecha en
-- que le correspondería volver a comprar. Se usa la frecuencia ajustada por el RTC
-- cuando existe (SYS-FR-058) y no se cuentan las ventas anuladas.
CREATE OR REPLACE VIEW v_frecuencia_compra AS
SELECT
  c.id_cliente,
  c.id_usuario,
  c.nombre_empresa_finca AS cliente,
  ec.nombre AS estado_cliente,
  c.patron_compra,
  COALESCE(c.frecuencia_ajustada_dias, c.frecuencia_compra_dias) AS frecuencia_compra_dias,
  u.tolerancia_seguimiento,
  MAX(v.fecha) AS ultima_compra,
  DATE_ADD(MAX(v.fecha),
    INTERVAL COALESCE(c.frecuencia_ajustada_dias, c.frecuencia_compra_dias) DAY) AS proxima_compra_estimada
FROM cliente c
INNER JOIN usuario u
  ON c.id_usuario = u.id_usuario
INNER JOIN estado_cliente ec
  ON c.id_estado_cliente = ec.id_estado_cliente
LEFT JOIN venta v
  ON v.id_cliente = c.id_cliente
 AND v.id_estado_venta = 2
WHERE COALESCE(c.frecuencia_ajustada_dias, c.frecuencia_compra_dias) IS NOT NULL
GROUP BY c.id_cliente, c.id_usuario, c.nombre_empresa_finca, ec.nombre, c.patron_compra,
  c.frecuencia_ajustada_dias, c.frecuencia_compra_dias, u.tolerancia_seguimiento;

SELECT * FROM v_frecuencia_compra ORDER BY proxima_compra_estimada;

-- -----------------------------------------------------------------------------
-- 9.7 REPORTES, IMPORTACIÓN Y EXPORTACIÓN (SYS-FR-060 a 070 y 088 a 091)
-- -----------------------------------------------------------------------------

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
WHERE v.id_estado_venta = 2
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
WHERE v.id_estado_venta = 2
GROUP BY c.id_cliente, c.nombre_empresa_finca, p.id_producto, p.nombre;

SELECT * FROM v_ventas_cliente_producto ORDER BY cliente, cantidad_vendida DESC;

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
  ON m.id_zona = z.id_zona
WHERE c.fecha_anonimizacion IS NULL;

-- Usuario para la consulta de prueba
SET @id_usuario_sesion = 1;

SELECT * FROM v_exportacion_clientes
WHERE id_usuario = @id_usuario_sesion
ORDER BY numero;

-- -----------------------------------------------------------------------------
-- 9.9 SEGURIDAD (SYS-SEC-002, 011, 014 y 020)
-- -----------------------------------------------------------------------------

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
