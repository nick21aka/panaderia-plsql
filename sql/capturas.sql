



-- conteo de tablas 
SELECT 'categoria' AS tabla, COUNT(*) AS filas FROM categoria
UNION ALL SELECT 'proveedor',           COUNT(*) FROM proveedor
UNION ALL SELECT 'empleado',            COUNT(*) FROM empleado
UNION ALL SELECT 'cliente',             COUNT(*) FROM cliente
UNION ALL SELECT 'insumo',              COUNT(*) FROM insumo
UNION ALL SELECT 'producto',            COUNT(*) FROM producto
UNION ALL SELECT 'receta',              COUNT(*) FROM receta
UNION ALL SELECT 'venta',               COUNT(*) FROM venta
UNION ALL SELECT 'detalle_venta',       COUNT(*) FROM detalle_venta
UNION ALL SELECT 'compra',              COUNT(*) FROM compra
UNION ALL SELECT 'detalle_compra',      COUNT(*) FROM detalle_compra
UNION ALL SELECT 'produccion',          COUNT(*) FROM produccion
UNION ALL SELECT 'registro_asistencia', COUNT(*) FROM registro_asistencia
ORDER BY filas DESC;

-- objetos compilados 
SELECT object_name, object_type, status
  FROM user_objects
 WHERE object_name IN ('PKG_PANADERIA','TRG_ALERTA_STOCK_INSUMO',
                       'TRG_SUBTOTAL_DETALLE','TRG_LOG_VENTA')
 ORDER BY object_type, object_name;


--  PARTE 2: funciones 

-- funciones con parametros en SELECT
SELECT p.nombre,
       pkg_panaderia.fn_total_vendido(p.id_producto)  AS unidades_vendidas,
       pkg_panaderia.fn_costo_producto(p.id_producto) AS costo_insumos
  FROM producto p
 ORDER BY unidades_vendidas DESC
 FETCH FIRST 10 ROWS ONLY;

-- funcion sin parametros (debe dar 0)  
SELECT pkg_panaderia.fn_insumos_bajo_minimo AS insumos_criticos FROM dual;


--  PARTE 3: procedimientos

--  stock antes 
SELECT stock_actual AS stock_antes FROM producto WHERE id_producto = 1;

--  venta  
BEGIN
  pkg_panaderia.sp_vender_producto(p_id_producto => 1, p_cantidad => 10, p_id_empleado => 6);
END;
/

-- stock despues 
SELECT stock_actual AS stock_despues FROM producto WHERE id_producto = 1;

--  la venta registrada con su detalle 
SELECT v.id_venta, v.total, v.estado, dv.cantidad, dv.precio_unitario, dv.subtotal
  FROM venta v JOIN detalle_venta dv ON dv.id_venta = v.id_venta
 WHERE v.id_venta = (SELECT MAX(id_venta) FROM venta);

-- proceso masivo sin parametros, dos veces 
UPDATE venta SET total = 0 WHERE id_venta BETWEEN 1 AND 50;

BEGIN
  pkg_panaderia.sp_recalcular_totales_venta;
END;
/
BEGIN
  pkg_panaderia.sp_recalcular_totales_venta;
END;
/


--  PARTE 4: package 

-- casos invalidos (los privados validan) 
BEGIN pkg_panaderia.sp_vender_producto(9999, 1, 6);
EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('Producto inexistente -> ' || SQLERRM); END;
/
BEGIN pkg_panaderia.sp_vender_producto(13, 999999, 6);
EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('Stock insuficiente -> ' || SQLERRM); END;
/
BEGIN pkg_panaderia.sp_vender_producto(1, -5, 6);
EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('Cantidad negativa -> ' || SQLERRM); END;
/
BEGIN pkg_panaderia.sp_vender_producto(1, NULL, 6);
EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('Cantidad nula -> ' || SQLERRM); END;
/
BEGIN pkg_panaderia.sp_registrar_produccion(17, 10, 2);
EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('Sin receta -> ' || SQLERRM); END;
/

-- un privado no se puede llamar desde fuera (debe dar PLS-00302)
BEGIN
  pkg_panaderia.prc_validar_cantidad(5);
END;
/

-- limpiar antes de los triggers 
ROLLBACK;


--  PARTE 5: triggers 

-- produccion que cruza el minimo de harina 
UPDATE insumo SET stock_actual = 410 WHERE id_insumo = 1;
BEGIN
  pkg_panaderia.sp_registrar_produccion(p_id_producto => 1, p_cantidad => 300, p_id_empleado => 2);
END;
/

--  como quedaron los insumos 
SELECT id_insumo, nombre, stock_actual, stock_minimo FROM insumo WHERE id_insumo IN (1, 5, 6);

--  la alerta del trigger de fila 
SELECT * FROM alerta_insumo ORDER BY id_alerta;

--  dos sentencias sobre venta 
UPDATE venta SET total = 0 WHERE id_venta BETWEEN 1 AND 50;
BEGIN
  pkg_panaderia.sp_recalcular_totales_venta;
END;
/

-- el log del trigger de sentencia (deben ser 2 filas)
SELECT * FROM log_operacion ORDER BY id_log;

-- dejar todo como estaba  -> Ctrl+Enter
ROLLBACK;

-- produccion 
UPDATE insumo SET stock_actual = 410 WHERE id_insumo = 1;
BEGIN
  pkg_panaderia.sp_registrar_produccion(p_id_producto => 1, p_cantidad => 300, p_id_empleado => 2);
END;
/
-- stock de insumos
SELECT id_insumo, nombre, stock_actual, stock_minimo FROM insumo WHERE id_insumo IN (1, 5, 6);

-- alerta 
SELECT * FROM alerta_insumo ORDER BY id_alerta;
-- 2 sentencias sobre venta
UPDATE venta SET total = 0 WHERE id_venta BETWEEN 1 AND 50;
BEGIN
  pkg_panaderia.sp_recalcular_totales_venta;
END;
/
-- log
SELECT * FROM log_operacion ORDER BY id_log;
-- limpiar
ROLLBACK;