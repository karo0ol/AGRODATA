-- =============================================================================
-- AGRODATA CRM | DML | PESTAÑA 4 de 7: CONSULTAS SELECT Y JOIN
-- =============================================================================
--
-- Orden de ejecución: Cuando quiera, después de 01.
--    SELECT básico: traer datos de UNA tabla, con filtros (WHERE).
--    JOIN: unir VARIAS tablas por sus llaves.
-- =============================================================================

USE agrodata_crm;
SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- Consultas SELECT
-- -----------------------------------------------------------------------------

-- Consulta 1. Mostrar todos los clientes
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
