-- =============================================================================
-- AGRODATA CRM | DML | PESTAÑA 6 de 7: INSERT, UPDATE Y DELETE
-- =============================================================================
--
-- Orden de ejecución: Después de 01. Ejecutar los tres bloques en orden.
--
--    Se demuestra el ciclo completo con UN producto de prueba:
--      INSERT  lo crea      -> SELECT para ver que existe
--      UPDATE  cambia precio -> SELECT para ver el precio nuevo
--      DELETE  lo borra     -> SELECT vacío confirma que ya no está
--    Siempre se usa WHERE con el id para no afectar los demás registros.
-- =============================================================================

USE agrodata_crm;
SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- INSERT
-- Registrar un producto de prueba
-- -----------------------------------------------------------------------------

INSERT INTO producto
    (id_producto, id_usuario, referencia, nombre, presentacion,
     contenido, id_unidad_medida, precio_unitario, fecha_actualizacion, hora_actualizacion)
VALUES
    ('e1000000-0000-4000-b000-000000000011',
     1,
     'DEM-001',
     'Producto de prueba AgroData',
     'Bolsa 1 kg',
     1.00,
     2,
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
