-- preparar_demo.sql
-- correr justo antes de presentar (no borra historial de ventas/producciones/log)
-- deja: insumos sobre su minimo (salvo harina, justo encima para cruzarlo en vivo),
--       usuario admin desbloqueado, y alerta_insumo vacia para que se vea solo la alerta de la demo
SET SERVEROUTPUT ON;

-- 1) todos los insumos comodos sobre su minimo
UPDATE insumo SET stock_actual = stock_minimo * 3;

-- 2) harina justo encima del minimo: producir 300 marraquetas (gasta 0.05 kg c/u = 15 kg)
--    la deja en 395, bajo el minimo de 400, y dispara trg_alerta_stock_insumo en vivo
UPDATE insumo SET stock_actual = 410, stock_minimo = 400 WHERE id_insumo = 1;

-- 3) usuario admin desbloqueado y sin intentos fallidos
BEGIN sp_desbloquear_usuario('admin'); END;
/

-- 4) alerta_insumo vacia: que la unica alerta visible sea la que se genere en la demo
DELETE FROM alerta_insumo;

COMMIT;

-- 5) estado final

-- insumos: harina debe quedar en 410/400 (unico por debajo... en realidad arriba,
-- pero el mas cerca del minimo); el resto bien por encima
SELECT id_insumo, nombre, stock_actual, stock_minimo, unidad_medida,
       CASE WHEN stock_actual < stock_minimo THEN 'BAJO MINIMO' ELSE 'ok' END AS estado
  FROM insumo
 ORDER BY id_insumo;

-- usuario admin: debe mostrar intentos_fallidos = 0 y bloqueado = 'N'
SELECT usuario, intentos_fallidos, bloqueado FROM usuario WHERE usuario = 'admin';

-- alertas pendientes: debe dar 0 antes de empezar la demo
SELECT COUNT(*) AS alertas_pendientes FROM alerta_insumo;

-- recordatorio: en la pantalla Produccion, producir 300 unidades del producto 1 (Marraqueta)
-- con cualquier panadero; la harina cruza el minimo (410 -> 395) y la alerta aparece al instante
