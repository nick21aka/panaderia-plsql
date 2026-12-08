-- panaderia_eft_extras.sql
-- EFT Taller de BD: objetos nuevos para la app full stack
-- requiere que panaderia_ep2_completo.sql ya este ejecutado
--   (usa producto, receta, insumo, detalle_compra, categoria)
SET SERVEROUTPUT ON;

-- 0) limpieza (permite volver a correr el script varias veces en la misma sesion)
BEGIN
  FOR t IN (SELECT table_name FROM user_tables
             WHERE table_name IN ('USUARIO','GTT_REPORTE_COSTO_PRODUCTO')) LOOP
    -- la GTT no se puede dropear si la sesion actual todavia tiene filas cargadas
    IF t.table_name = 'GTT_REPORTE_COSTO_PRODUCTO' THEN
      BEGIN
        EXECUTE IMMEDIATE 'TRUNCATE TABLE ' || t.table_name;
      EXCEPTION
        WHEN OTHERS THEN NULL;  -- sin filas de esta sesion, no hay nada que truncar
      END;
    END IF;
    EXECUTE IMMEDIATE 'DROP TABLE ' || t.table_name || ' CASCADE CONSTRAINTS';
  END LOOP;
END;
/

-- 1) tabla usuario (login de la app)
CREATE TABLE usuario (
  usuario           VARCHAR2(30)  CONSTRAINT pk_usuario PRIMARY KEY,
  clave             VARCHAR2(100) NOT NULL,
  intentos_fallidos NUMBER DEFAULT 0 NOT NULL,
  bloqueado         CHAR(1) DEFAULT 'N' NOT NULL
                    CONSTRAINT ck_usuario_bloqueado CHECK (bloqueado IN ('S','N'))
);

-- usuario de prueba (clave en texto plano: simplificacion valida para la demo academica)
INSERT INTO usuario (usuario, clave) VALUES ('admin', 'admin123');
COMMIT;

-- 2) trigger: bloquea la cuenta al llegar a 3 intentos fallidos
-- node solo hace "UPDATE usuario SET intentos_fallidos = intentos_fallidos + 1 ..."
-- el bloqueo en si lo decide este trigger, no node
CREATE OR REPLACE TRIGGER trg_bloquear_usuario
BEFORE UPDATE OF intentos_fallidos ON usuario
FOR EACH ROW
WHEN (NEW.intentos_fallidos >= 3)
BEGIN
  :NEW.bloqueado := 'S';
END;
/

-- 3) desbloqueo manual, para repetir la demo las veces que haga falta
CREATE OR REPLACE PROCEDURE sp_desbloquear_usuario(p_usuario IN usuario.usuario%TYPE) IS
  e_usuario_no_existe EXCEPTION;   -- excepcion de usuario con nombre
  v_existe NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_existe FROM usuario WHERE usuario = p_usuario;
  IF v_existe = 0 THEN
    RAISE e_usuario_no_existe;
  END IF;

  UPDATE usuario
     SET intentos_fallidos = 0,
         bloqueado = 'N'
   WHERE usuario = p_usuario;

  DBMS_OUTPUT.PUT_LINE('usuario "' || p_usuario || '" desbloqueado');
EXCEPTION
  WHEN e_usuario_no_existe THEN
    RAISE_APPLICATION_ERROR(-20020, 'el usuario "' || p_usuario || '" no existe');
END sp_desbloquear_usuario;
/

-- 4) reporte de costo por producto (pantalla "reporte")
-- tabla temporal: la llena el procedimiento, se lee a traves del refcursor
CREATE GLOBAL TEMPORARY TABLE gtt_reporte_costo_producto (
  id_producto      NUMBER,
  nombre_producto  VARCHAR2(80),
  categoria        VARCHAR2(60),
  cant_insumos     NUMBER,
  costo_total      NUMBER,
  precio_venta     NUMBER,
  margen           NUMBER
) ON COMMIT PRESERVE ROWS;

CREATE OR REPLACE PROCEDURE sp_reporte_costo_producto(
  p_id_categoria IN  categoria.id_categoria%TYPE DEFAULT NULL,
  p_cursor       OUT SYS_REFCURSOR
) IS
  -- record: un insumo de la receta, ya con su precio promedio de compra
  TYPE t_insumo_rec IS RECORD (
    id_insumo    insumo.id_insumo%TYPE,
    cantidad_rec receta.cantidad%TYPE,
    precio_prom  NUMBER
  );
  -- varray: insumos de la receta de un producto (ninguna receta actual pasa de 3)
  TYPE t_insumos_va IS VARRAY(20) OF t_insumo_rec;
  v_insumos t_insumos_va;

  CURSOR c_productos(p_cat categoria.id_categoria%TYPE) IS
    SELECT p.id_producto, p.nombre, c.nombre AS categoria, p.precio_venta
      FROM producto p
      JOIN categoria c ON c.id_categoria = p.id_categoria
     WHERE p.estado = 'S'
       AND (p_cat IS NULL OR p.id_categoria = p_cat)
     ORDER BY p.id_producto;

  -- cursor con parametro: insumos de un producto puntual
  CURSOR c_insumos(p_id_producto producto.id_producto%TYPE) IS
    SELECT r.id_insumo, r.cantidad,
           NVL((SELECT AVG(precio_unitario) FROM detalle_compra WHERE id_insumo = r.id_insumo), 0) AS precio_prom
      FROM receta r
     WHERE r.id_producto = p_id_producto;

  v_costo_total  NUMBER;
  v_cant_insumos NUMBER;   -- una sentencia SQL no puede leer v_insumos.COUNT directo
BEGIN
  DELETE FROM gtt_reporte_costo_producto;

  FOR prod IN c_productos(p_id_categoria) LOOP            -- loop externo: productos
    v_insumos := t_insumos_va();
    v_costo_total := 0;

    FOR ins IN c_insumos(prod.id_producto) LOOP           -- loop interno: insumos del producto
      v_insumos.EXTEND;
      v_insumos(v_insumos.COUNT).id_insumo    := ins.id_insumo;
      v_insumos(v_insumos.COUNT).cantidad_rec := ins.cantidad;
      v_insumos(v_insumos.COUNT).precio_prom  := ins.precio_prom;
    END LOOP;

    FOR i IN 1 .. v_insumos.COUNT LOOP                    -- segundo loop: suma el costo desde el varray
      v_costo_total := v_costo_total + (v_insumos(i).cantidad_rec * v_insumos(i).precio_prom);
    END LOOP;
    v_cant_insumos := v_insumos.COUNT;

    INSERT INTO gtt_reporte_costo_producto
      (id_producto, nombre_producto, categoria, cant_insumos, costo_total, precio_venta, margen)
    VALUES
      (prod.id_producto, prod.nombre, prod.categoria, v_cant_insumos,
       ROUND(v_costo_total), prod.precio_venta, ROUND(prod.precio_venta - v_costo_total));
  END LOOP;

  OPEN p_cursor FOR
    SELECT * FROM gtt_reporte_costo_producto ORDER BY margen DESC;
END sp_reporte_costo_producto;
/

-- 5) trg_log_venta: registra el usuario de la app, no el de la conexion
-- node deja el usuario logueado en sys_context('userenv','client_identifier')
-- con dbms_session.set_identifier antes de llamar a sp_vender_producto;
-- si nadie lo seteo (ej. pruebas por sql directo), se usa el usuario de la conexion
CREATE OR REPLACE TRIGGER trg_log_venta
AFTER INSERT OR UPDATE OR DELETE ON venta
DECLARE
  v_op      VARCHAR2(10);
  v_usuario VARCHAR2(30);
BEGIN
  IF INSERTING THEN
    v_op := 'INSERT';
  ELSIF UPDATING THEN
    v_op := 'UPDATE';
  ELSE
    v_op := 'DELETE';
  END IF;

  v_usuario := NVL(SYS_CONTEXT('USERENV', 'CLIENT_IDENTIFIER'), USER);

  INSERT INTO log_operacion (tabla, operacion, usuario, detalle)
  VALUES ('VENTA', v_op, v_usuario, 'Sentencia ejecutada sobre VENTA');
END;
/

-- 6) verificacion: objetos deben quedar VALID
SELECT object_name, object_type, status
  FROM user_objects
 WHERE object_name IN ('USUARIO','TRG_BLOQUEAR_USUARIO','SP_DESBLOQUEAR_USUARIO',
                       'GTT_REPORTE_COSTO_PRODUCTO','SP_REPORTE_COSTO_PRODUCTO',
                       'TRG_LOG_VENTA')
 ORDER BY object_type, object_name;


-- 7) pruebas rapidas (no forman parte del flujo normal de la app)

-- 7.1 bloqueo: al tercer intento fallido debe quedar bloqueado = 'S'
UPDATE usuario SET intentos_fallidos = intentos_fallidos + 1 WHERE usuario = 'admin';
UPDATE usuario SET intentos_fallidos = intentos_fallidos + 1 WHERE usuario = 'admin';
UPDATE usuario SET intentos_fallidos = intentos_fallidos + 1 WHERE usuario = 'admin';

-- evidencia: debe mostrar intentos_fallidos = 3 y bloqueado = 'S'
SELECT usuario, intentos_fallidos, bloqueado FROM usuario WHERE usuario = 'admin';

-- 7.2 desbloqueo, para repetir la prueba de login
BEGIN sp_desbloquear_usuario('admin'); END;
/
SELECT usuario, intentos_fallidos, bloqueado FROM usuario WHERE usuario = 'admin';

-- 7.3 excepcion de usuario con nombre: usuario inexistente
BEGIN sp_desbloquear_usuario('no_existe');
EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE(SQLERRM); END;
/

-- 7.4 reporte: refcursor con todas las categorias
VAR c_reporte REFCURSOR;
BEGIN
  sp_reporte_costo_producto(p_cursor => :c_reporte);
END;
/
PRINT c_reporte;

-- 7.5 reporte filtrado por categoria (1 = pan)
VAR c_reporte_pan REFCURSOR;
BEGIN
  sp_reporte_costo_producto(p_id_categoria => 1, p_cursor => :c_reporte_pan);
END;
/
PRINT c_reporte_pan;

-- 7.6 trg_log_venta: debe registrar el usuario de la app, no USUARIO_DESARROLLADOR
BEGIN DBMS_SESSION.SET_IDENTIFIER('admin'); END;
/
UPDATE venta SET total = total WHERE id_venta = (SELECT MIN(id_venta) FROM venta);

-- evidencia: la ultima fila de log_operacion debe mostrar usuario = 'admin'
SELECT usuario, tabla, operacion, fecha FROM log_operacion ORDER BY id_log DESC FETCH FIRST 1 ROW ONLY;

BEGIN DBMS_SESSION.CLEAR_IDENTIFIER; END;
/

COMMIT;
