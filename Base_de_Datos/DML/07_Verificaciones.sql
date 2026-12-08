-- =============================================================================
-- AGRODATA CRM | DML | PESTAÑA 7 de 7: VERIFICACIONES
-- =============================================================================
--
-- Orden de ejecución: Al final, para comprobar que todo quedó bien.
--
--    Revisiones de integridad de los datos cargados:
--      - Conteos de clientes y productos.
--      - Ventas con cliente o producto inexistente (LEFT JOIN ... IS NULL).
--        Resultado esperado: vacío, es decir, no hay datos huérfanos.
--      - Listado final de ventas y precios.
-- =============================================================================

USE agrodata_crm;
SET NAMES utf8mb4;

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
