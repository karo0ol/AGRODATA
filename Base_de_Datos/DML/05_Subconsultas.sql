-- =============================================================================
-- AGRODATA CRM | DML | PESTAÑA 5 de 7: SUBCONSULTAS
-- =============================================================================
--
-- Orden de ejecución: Cuando quiera, después de 01.
--
--    Una subconsulta es un SELECT dentro de otro SELECT.
--      1. IN: clientes cuyo id aparece en la tabla de ventas.
--      2. Comparación con AVG: productos con precio mayor al promedio.
--      3. NOT EXISTS: clientes que no tienen ninguna venta (subconsulta
--         correlacionada, porque usa c.id_cliente de la consulta de afuera).
--    Son 30 subconsultas. De la 4 en adelante están agrupadas por tema y usan
--    además NOT IN, EXISTS, ANY, ALL, subconsultas en el SELECT, en el FROM
--    y en el HAVING.
-- =============================================================================

USE agrodata_crm;
SET NAMES utf8mb4;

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
-- CLIENTES Y PROSPECTOS
-- -----------------------------------------------------------------------------

-- Subconsulta 4. Mostrar los clientes ubicados en municipios
-- del departamento de Antioquia.
SELECT
    nombre_empresa_finca,
    nit
FROM cliente
WHERE id_municipio IN (
    SELECT id_municipio
    FROM municipio
    WHERE id_departamento = (
        SELECT id_departamento
        FROM departamento
        WHERE nombre = 'Antioquia'
    )
);

-- Subconsulta 5. Mostrar los clientes que no han cargado
-- ningún documento.
SELECT
    nombre_empresa_finca,
    nit
FROM cliente
WHERE id_cliente NOT IN (
    SELECT id_cliente
    FROM documento_cliente
    WHERE id_estado_documento = 1
);

-- Subconsulta 6. Mostrar cada cliente con la cantidad
-- de cultivos que tiene registrados.
SELECT
    c.nombre_empresa_finca AS cliente,
    (SELECT COUNT(*)
     FROM cliente_cultivo cc
     WHERE cc.id_cliente = c.id_cliente) AS total_cultivos
FROM cliente c
ORDER BY total_cultivos DESC, cliente;

-- Subconsulta 7. Mostrar los clientes que comparten el NIT
-- con otro cliente, es decir, que tienen varias fincas.
SELECT
    nombre_empresa_finca,
    nit
FROM cliente
WHERE nit_normalizado IN (
    SELECT nit_normalizado
    FROM cliente
    GROUP BY nit_normalizado
    HAVING COUNT(*) > 1
);

-- Subconsulta 8. Mostrar los prospectos que están en un municipio
-- donde ya hay al menos un cliente.
SELECT
    p.nombre AS prospecto,
    p.fecha_registro
FROM prospecto p
WHERE p.id_cliente IS NULL
  AND EXISTS (
    SELECT 1
    FROM cliente c
    WHERE c.id_municipio = p.id_municipio
);

-- Subconsulta 9. Mostrar los prospectos que tienen más
-- contactos que el promedio de contactos por prospecto.
SELECT
    p.nombre AS prospecto
FROM prospecto p
WHERE (
    SELECT COUNT(*)
    FROM prospecto_contacto pc
    WHERE pc.id_prospecto = p.id_prospecto
) > (
    SELECT AVG(total)
    FROM (
        SELECT COUNT(*) AS total
        FROM prospecto_contacto
        GROUP BY id_prospecto
    ) AS contactos
);

-- -----------------------------------------------------------------------------
-- AGENDA Y VISITAS
-- -----------------------------------------------------------------------------

-- Subconsulta 10. Mostrar los clientes que no tienen
-- ninguna visita realizada.
SELECT
    c.nombre_empresa_finca AS cliente
FROM cliente c
WHERE NOT EXISTS (
    SELECT 1
    FROM actividad a
    WHERE a.id_cliente = c.id_cliente
      AND a.id_tipo_actividad = 1
      AND a.id_estado_actividad = 2
);

-- Subconsulta 11. Mostrar la fecha de la última actividad
-- realizada a cada cliente.
SELECT
    c.nombre_empresa_finca AS cliente,
    (SELECT MAX(a.fecha_realizacion)
     FROM actividad a
     WHERE a.id_cliente = c.id_cliente
       AND a.id_estado_actividad = 2) AS ultima_actividad
FROM cliente c
ORDER BY ultima_actividad DESC;

-- Subconsulta 12. Mostrar los clientes que en alguna visita
-- pidieron una muestra o mostraron interés.
SELECT
    nombre_empresa_finca,
    nit
FROM cliente
WHERE id_cliente IN (
    SELECT id_cliente
    FROM actividad
    WHERE id_resultado_visita IN (
        SELECT id_resultado_visita
        FROM resultado_visita
        WHERE nombre IN ('Mostró interés', 'Pidió muestra')
    )
);

-- Subconsulta 13. Mostrar las actividades que dieron origen
-- a otra visita o seguimiento.
SELECT
    a.fecha_programada,
    a.objetivo
FROM actividad a
WHERE EXISTS (
    SELECT 1
    FROM actividad s
    WHERE s.id_actividad_origen = a.id_actividad
)
ORDER BY a.fecha_programada;

-- -----------------------------------------------------------------------------
-- OPORTUNIDADES Y COMPROMISOS
-- -----------------------------------------------------------------------------

-- Subconsulta 14. Mostrar las oportunidades cuya cantidad
-- proyectada es mayor al promedio.
SELECT
    id_oportunidad,
    id_cliente,
    cantidad_proyectada
FROM oportunidad
WHERE cantidad_proyectada > (
    SELECT AVG(cantidad_proyectada)
    FROM oportunidad
);

-- Subconsulta 15. Mostrar los clientes que tienen oportunidades
-- abiertas.
SELECT
    c.nombre_empresa_finca AS cliente
FROM cliente c
WHERE EXISTS (
    SELECT 1
    FROM oportunidad o
    WHERE o.id_cliente = c.id_cliente
      AND o.id_estado_oportunidad = 1
);

-- Subconsulta 16. Mostrar los clientes que tienen compromisos
-- pendientes y la cantidad de cada uno.
SELECT
    cliente,
    pendientes
FROM (
    SELECT
        c.nombre_empresa_finca AS cliente,
        SUM(co.id_estado_compromiso = 1) AS pendientes
    FROM cliente c
    INNER JOIN compromiso co
        ON co.id_cliente = c.id_cliente
    GROUP BY c.id_cliente, c.nombre_empresa_finca
) AS resumen
WHERE pendientes > 0
ORDER BY pendientes DESC, cliente;

-- Subconsulta 17. Mostrar los compromisos pendientes que
-- todavía no tienen recordatorio.
SELECT
    co.descripcion,
    co.fecha_compromiso
FROM compromiso co
WHERE co.id_estado_compromiso = 1
  AND NOT EXISTS (
    SELECT 1
    FROM recordatorio r
    WHERE r.id_compromiso = co.id_compromiso
);

-- -----------------------------------------------------------------------------
-- PRODUCTOS Y VENTAS
-- -----------------------------------------------------------------------------

-- Subconsulta 18. Mostrar los productos que nunca se han vendido.
SELECT
    nombre,
    referencia
FROM producto
WHERE id_producto NOT IN (
    SELECT id_producto
    FROM venta
    WHERE id_estado_venta = 2
);

-- Subconsulta 19. Mostrar el producto con el precio más alto.
SELECT
    nombre,
    presentacion,
    precio_unitario
FROM producto
WHERE precio_unitario = (
    SELECT MAX(precio_unitario)
    FROM producto
);

-- Subconsulta 20. Mostrar los productos cuyo precio es mayor al de
-- todos los productos líquidos de hasta 1 litro.
SELECT
    nombre,
    presentacion,
    precio_unitario
FROM producto
WHERE precio_unitario > ALL (
    SELECT precio_unitario
    FROM producto
    WHERE id_unidad_medida = 1
      AND contenido <= 1
      AND precio_unitario IS NOT NULL
);

-- Subconsulta 21. Mostrar las ventas cuyo valor es mayor
-- al valor promedio de las ventas.
SELECT
    id_venta,
    fecha,
    valor_total
FROM venta
WHERE valor_total > (
    SELECT AVG(valor_total)
    FROM venta
    WHERE id_estado_venta = 2
)
ORDER BY valor_total DESC;

-- Subconsulta 22. Mostrar la última venta de cada cliente.
SELECT
    c.nombre_empresa_finca AS cliente,
    v.fecha,
    v.valor_total
FROM venta v
INNER JOIN cliente c
    ON v.id_cliente = c.id_cliente
WHERE v.fecha = (
    SELECT MAX(v2.fecha)
    FROM venta v2
    WHERE v2.id_cliente = v.id_cliente
      AND v2.id_estado_venta = 2
)
ORDER BY v.fecha DESC;

-- Subconsulta 23. Mostrar los clientes cuyo total comprado es mayor
-- al promedio del total comprado por cliente.
SELECT
    c.nombre_empresa_finca AS cliente,
    SUM(v.valor_total) AS total_comprado
FROM cliente c
INNER JOIN venta v
    ON v.id_cliente = c.id_cliente
WHERE v.id_estado_venta = 2
GROUP BY c.id_cliente, c.nombre_empresa_finca
HAVING SUM(v.valor_total) > (
    SELECT AVG(total)
    FROM (
        SELECT SUM(valor_total) AS total
        FROM venta
        WHERE id_estado_venta = 2
        GROUP BY id_cliente
    ) AS totales
)
ORDER BY total_comprado DESC;

-- Subconsulta 24. Mostrar los clientes que han comprado
-- algún fertilizante.
SELECT
    nombre_empresa_finca,
    nit
FROM cliente
WHERE id_cliente = ANY (
    SELECT id_cliente
    FROM venta
    WHERE id_producto IN (
        SELECT id_producto
        FROM producto
        WHERE nombre LIKE 'Fertilizante%'
    )
);

-- Subconsulta 25. Mostrar el porcentaje que representa cada
-- producto dentro del valor total vendido.
SELECT
    p.nombre AS producto,
    SUM(v.valor_total) AS valor_vendido,
    ROUND(SUM(v.valor_total) * 100 / (
        SELECT SUM(valor_total)
        FROM venta
        WHERE id_estado_venta = 2
    ), 2) AS porcentaje
FROM venta v
INNER JOIN producto p
    ON v.id_producto = p.id_producto
WHERE v.id_estado_venta = 2
  AND v.valor_total IS NOT NULL
GROUP BY p.id_producto, p.nombre
ORDER BY porcentaje DESC;

-- -----------------------------------------------------------------------------
-- SEGUIMIENTO, IMPORTACIÓN Y AUDITORÍA
-- -----------------------------------------------------------------------------

-- Subconsulta 26. Mostrar las compras proyectadas de clientes y
-- productos que ya tienen ventas anteriores.
SELECT
    cp.id_cliente,
    cp.id_producto,
    cp.anio,
    cp.mes,
    cp.cantidad_proyectada
FROM compra_proyectada cp
WHERE EXISTS (
    SELECT 1
    FROM venta v
    WHERE v.id_cliente = cp.id_cliente
      AND v.id_producto = cp.id_producto
      AND v.id_estado_venta = 2
);

-- Subconsulta 27. Mostrar los clientes que han comprado
-- pero no tienen compras proyectadas.
SELECT
    c.nombre_empresa_finca AS cliente
FROM cliente c
WHERE c.id_cliente IN (
    SELECT id_cliente
    FROM venta
)
  AND c.id_cliente NOT IN (
    SELECT id_cliente
    FROM compra_proyectada
);

-- Subconsulta 28. Mostrar el mes con la mayor cantidad
-- proyectada de compras.
SELECT
    anio,
    mes,
    SUM(cantidad_proyectada) AS total_proyectado
FROM compra_proyectada
GROUP BY anio, mes
HAVING SUM(cantidad_proyectada) >= ALL (
    SELECT SUM(cantidad_proyectada)
    FROM compra_proyectada
    GROUP BY anio, mes
);

-- Subconsulta 29. Mostrar las importaciones que agregaron más
-- registros nuevos que el promedio.
SELECT
    nombre_archivo,
    fecha,
    registros_nuevos
FROM importacion
WHERE registros_nuevos > (
    SELECT AVG(registros_nuevos)
    FROM importacion
);

-- Subconsulta 30. Mostrar los usuarios que tienen eventos
-- de cierre de venta en la auditoría.
SELECT
    nombre,
    correo
FROM usuario
WHERE id_usuario IN (
    SELECT id_usuario
    FROM registro_auditoria
    WHERE id_tipo_evento = (
        SELECT id_tipo_evento
        FROM tipo_evento_auditoria
        WHERE nombre = 'Cierre de venta'
    )
);
