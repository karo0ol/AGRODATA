-- =============================================================================
-- AGRODATA CRM | DML | PESTAÑA 3 de 7: CONSULTAS POR REQUISITO
-- =============================================================================
--
-- Orden de ejecución: 3.º, después de 02 (varias consultas usan las vistas).
--    Cada requisito del SyRS que se puede comprobar con datos tiene aquí su consulta.
--    Se usan JOIN, GROUP BY, CASE, subconsultas y transacciones.
--    Primero se definen PARÁMETROS (@fecha_referencia, @id_usuario_sesion): al
--    cambiarlos se prueba el sistema en otra fecha o con otro usuario.
--    Las que dicen "Resultado esperado: vacío" son validaciones: si no devuelven
--    filas, la regla se cumple.
--    Las transacciones (START TRANSACTION ... ROLLBACK) muestran un cambio y luego
--    lo deshacen, para no dañar los datos de prueba.
--    Sugerencia: en la exposición mostrar 2 o 3 ejemplos, no todas.
-- =============================================================================

USE agrodata_crm;
SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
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
-- SYS-SEC-004 (límite de intentos por dirección IP) lo aplica el servicio de
-- autenticación, por eso no tiene consulta.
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

-- SYS-FR-002 | Enviar enlace de verificación y habilitar la cuenta al confirmarlo.
-- CONSULTA: enlaces de verificación enviados, su vigencia en horas (1 hora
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
-- verificado. La contraseña la compara la aplicación contra el hash bcrypt; aquí
-- nunca se consulta en texto plano.
SELECT
  id_usuario,
  nombre,
  correo
FROM usuario
WHERE correo = 'rtc.demo@agrodata.test'
  AND correo_verificado = TRUE;

-- SYS-FR-007 | Recuperar la contraseña con un enlace de un solo uso.
-- CONSULTA: enlaces de recuperación con su vigencia en minutos (60 según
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

-- SYS-FR-012 | Marcar a un cliente como activo, inactivo o nuevo.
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
     AND a.id_estado_actividad IN (1, 4, 5)) AS actividades_pendientes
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
-- CONSULTA: visitas programadas o reprogramadas, con su fecha, semana y objetivo.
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
  AND ea.nombre IN ('Programada', 'Reprogramada')
ORDER BY a.fecha_programada;

-- SYS-FR-027 | Mostrar la agenda organizada por semana del año.
-- (La vista de este requisito, v_agenda_semanal, está en 02_vistas.sql)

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
-- CONSULTA: une las actividades programadas desde la fecha de referencia con los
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
  AND a.id_estado_actividad IN (1, 4)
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
-- (La vista de este requisito, v_resultados_visita, está en 02_vistas.sql)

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

-- SYS-FR-033 | Alertar sobre clientes sin visita en los últimos 30 días.
-- CONSULTA: clientes activos y nuevos cuya última visita (realizada o sin
-- registrar) fue hace más de 30 días o que todavía no tienen ninguna.
SELECT
  c.nombre_empresa_finca AS cliente,
  ec.nombre AS estado_cliente,
  MAX(COALESCE(a.fecha_realizacion, a.fecha_programada)) AS ultima_visita,
  DATEDIFF(@fecha_referencia, MAX(COALESCE(a.fecha_realizacion, a.fecha_programada))) AS dias_sin_visita
FROM cliente c
INNER JOIN estado_cliente ec
  ON c.id_estado_cliente = ec.id_estado_cliente
LEFT JOIN actividad a
  ON a.id_cliente = c.id_cliente
 AND a.id_tipo_actividad = 1
 AND a.id_estado_actividad IN (2, 5)
WHERE c.id_usuario = @id_usuario_sesion
  AND c.id_estado_cliente IN (1, 3)
GROUP BY c.id_cliente, c.nombre_empresa_finca, ec.nombre
HAVING MAX(COALESCE(a.fecha_realizacion, a.fecha_programada)) IS NULL
    OR MAX(COALESCE(a.fecha_realizacion, a.fecha_programada)) < DATE_SUB(@fecha_referencia, INTERVAL 30 DAY)
ORDER BY ultima_visita;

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

-- SYS-FR-041 | Calcular el porcentaje de cumplimiento:
-- cumplidos ÷ (cumplidos + incumplidos) × 100.
-- (La vista de este requisito, v_cumplimiento_compromisos, está en 02_vistas.sql)

-- Porcentaje de cumplimiento general de todos los compromisos
SELECT
  COUNT(*) AS compromisos_pactados,
  SUM(id_estado_compromiso = 2) AS cumplidos,
  ROUND(SUM(id_estado_compromiso = 2)
    / NULLIF(SUM(id_estado_compromiso IN (2, 3)), 0) * 100, 2) AS porcentaje_cumplimiento_general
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
            WHERE v.id_cliente = c.id_cliente
              AND v.id_estado_venta = 2), 0) AS vendido_efectivamente
FROM cliente c
WHERE c.id_usuario = @id_usuario_sesion
ORDER BY c.nombre_empresa_finca;

-- -----------------------------------------------------------------------------
-- 9.5 PRODUCTOS Y VENTAS (SYS-FR-044 a 051)
-- -----------------------------------------------------------------------------

-- SYS-FR-045 | Agregar un producto nuevo cuando no exista en la lista.
-- CONSULTA: referencias repetidas por usuario. Solo se puede agregar un producto
-- si su referencia no existe, así que el resultado esperado es vacío. El
-- INSERT de prueba de un producto está en la pestaña 06_insert_update_delete.sql.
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
-- (La vista de este requisito, v_ventas_detalle, está en 02_vistas.sql)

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
  AND estado_venta = 'Cerrada'
ORDER BY fecha;

-- CONSULTA (b): ventas de un cliente (Agropecuaria Rionegro Ltda.).
SELECT
  fecha,
  producto,
  cantidad,
  valor_total
FROM v_ventas_detalle
WHERE id_cliente = 'c1000000-0000-4000-a000-000000000005'
  AND estado_venta = 'Cerrada'
ORDER BY fecha;

-- SYS-FR-051 | Botón "Cerrar venta" sin exigir comprobantes de entrega.
-- CONSULTA: toda venta queda finalizada al guardarla, así que no debe haber ventas
-- cerradas sin fecha de cierre. Resultado esperado: vacío.
SELECT
  id_venta,
  cliente,
  producto,
  fecha,
  valor_total,
  fecha_cierre
FROM v_ventas_detalle
WHERE estado_venta = 'Cerrada'
  AND fecha_cierre IS NULL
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
  AND estado_venta = 'Cerrada'
ORDER BY fecha;

-- SYS-FR-054 | Filtrar los clientes por mes de compra.
-- CONSULTA: clientes que compraron en octubre de 2026 y cuántas compras hicieron.
SELECT
  cliente,
  COUNT(*) AS compras_en_el_mes,
  MAX(fecha) AS ultima_compra_del_mes
FROM v_ventas_detalle
WHERE fecha >= '2026-10-01'
  AND fecha < '2026-11-01'
  AND estado_venta = 'Cerrada'
GROUP BY id_cliente, cliente
ORDER BY cliente;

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
-- CONSULTA: clientes activos y nuevos con patrón regular cuyos días sin comprar
-- superan su frecuencia más la tolerancia (20 % por defecto), del más atrasado al
-- menos atrasado.
SELECT
  cliente,
  estado_cliente,
  frecuencia_compra_dias,
  ultima_compra,
  proxima_compra_estimada,
  DATEDIFF(@fecha_referencia, proxima_compra_estimada) AS dias_de_atraso
FROM v_frecuencia_compra
WHERE id_usuario = @id_usuario_sesion
  AND estado_cliente <> 'Inactivo'
  AND patron_compra = 'Regular'
  AND DATEDIFF(@fecha_referencia, ultima_compra)
      > frecuencia_compra_dias * (1 + tolerancia_seguimiento / 100)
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
     AND id_estado_actividad IN (1, 4)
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
     AND estado_cliente <> 'Inactivo'
     AND patron_compra = 'Regular'
     AND DATEDIFF(@fecha_referencia, ultima_compra)
         > frecuencia_compra_dias * (1 + tolerancia_seguimiento / 100)) AS clientes_por_seguir,
  (SELECT COUNT(*)
   FROM venta
   WHERE id_usuario = @id_usuario_sesion
     AND id_estado_venta = 2
     AND fecha BETWEEN DATE_FORMAT(@fecha_referencia, '%Y-%m-01') AND LAST_DAY(@fecha_referencia)) AS ventas_del_mes,
  (SELECT COALESCE(SUM(valor_total), 0)
   FROM venta
   WHERE id_usuario = @id_usuario_sesion
     AND id_estado_venta = 2
     AND fecha BETWEEN DATE_FORMAT(@fecha_referencia, '%Y-%m-01') AND LAST_DAY(@fecha_referencia)) AS valor_ventas_del_mes;

-- SYS-FR-061 | Calcular valor total de ventas, cantidades y productos más vendidos.
-- CONSULTA (a): valor total y cantidad total de las ventas. Las ventas sin
-- precio no suman al valor porque su total es NULL y se informan aparte.
SELECT
  COUNT(*) AS total_ventas,
  SUM(cantidad) AS cantidad_total,
  SUM(valor_total) AS valor_total_ventas,
  SUM(valor_total IS NULL) AS ventas_sin_valor
FROM venta
WHERE id_usuario = @id_usuario_sesion
  AND id_estado_venta = 2;

-- CONSULTA (b): contenido vendido por unidad de medida, sin sumar unidades distintas.
SELECT
  um.nombre AS unidad_medida,
  SUM(v.cantidad) AS envases,
  SUM(v.cantidad * p.contenido) AS contenido_vendido
FROM venta v
INNER JOIN producto p
  ON v.id_producto = p.id_producto
INNER JOIN unidad_medida um
  ON v.id_unidad_medida = um.id_unidad_medida
WHERE v.id_usuario = @id_usuario_sesion
  AND v.id_estado_venta = 2
GROUP BY um.id_unidad_medida, um.nombre;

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
  AND estado_venta = 'Cerrada'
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
-- (La vista de este requisito, v_exportacion_clientes, está en 02_vistas.sql)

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

-- SYS-FR-077 | Resolver conflictos de sincronización con un número de versión.
-- Si dos dispositivos cambian el mismo campo, queda el valor que llegó primero y
-- el otro se guarda en el historial de conflictos.
-- CONSULTA (a): valores que no prevalecieron.
SELECT
  tabla_afectada,
  id_registro,
  campo,
  valor_descartado,
  dispositivo,
  fecha,
  hora
FROM historial_conflicto
WHERE id_usuario = @id_usuario_sesion;

-- CONSULTA (b): los 10 registros modificados más recientemente.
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
-- 9.9 SEGURIDAD (SYS-SEC-002, 011, 014 y 020)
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

-- SYS-SEC-011 | Guardar las contraseñas solo como hash con sal.
-- CONSULTA: muestra el tipo de algoritmo y el largo del hash de cada usuario.
-- Un hash bcrypt empieza por $2b$ y mide 60 caracteres. No se muestra completo.
SELECT
  correo,
  LEFT(contrasena_hash, 7) AS algoritmo_y_costo,
  CHAR_LENGTH(contrasena_hash) AS largo_hash
FROM usuario;

-- SYS-SEC-020 | Registrar con fecha, hora y usuario los eventos importantes.
-- (La vista de este requisito, v_auditoria, está en 02_vistas.sql)

-- Verificación: cantidad de eventos registrados por tipo.
SELECT
  evento,
  COUNT(*) AS total_eventos
FROM v_auditoria
GROUP BY evento
ORDER BY total_eventos DESC;
