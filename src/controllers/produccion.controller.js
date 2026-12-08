// produccion: llama a pkg_panaderia.sp_registrar_produccion
// dispara trg_alerta_stock_insumo cuando algun insumo de la receta cruza el minimo
const { getConnection } = require('../config/oracle');
const { traducirErrorOracle } = require('../utils/ora-errors');

async function apoyo(req, res) {
  let conn;
  try {
    conn = await getConnection();
    const productos = await conn.execute(
      `SELECT id_producto, nombre, stock_actual FROM producto WHERE estado = 'S' ORDER BY nombre`
    );
    const empleados = await conn.execute(
      `SELECT id_empleado, nombre FROM empleado
        WHERE cargo IN ('Maestro panadero', 'Pastelero', 'Panadero')
        ORDER BY nombre`
    );
    res.json({ productos: productos.rows, empleados: empleados.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo cargar la información de apoyo.' });
  } finally {
    if (conn) await conn.close();
  }
}

async function registrar(req, res) {
  const idProducto = Number(req.body.idProducto);
  const cantidad = Number(req.body.cantidad);
  const idEmpleado = Number(req.body.idEmpleado);

  let conn;
  try {
    conn = await getConnection();

    const insumosQuery = `SELECT i.id_insumo, i.nombre, i.stock_actual, i.stock_minimo, i.unidad_medida
                             FROM insumo i JOIN receta r ON r.id_insumo = i.id_insumo
                            WHERE r.id_producto = :idProducto
                            ORDER BY i.nombre`;

    const antes = await conn.execute(insumosQuery, { idProducto });

    await conn.execute(
      `BEGIN
         pkg_panaderia.sp_registrar_produccion(
           p_id_producto => :idProducto,
           p_cantidad    => :cantidad,
           p_id_empleado => :idEmpleado
         );
       END;`,
      { idProducto, cantidad, idEmpleado }
    );
    await conn.commit();

    const despues = await conn.execute(insumosQuery, { idProducto });

    // el reloj del contenedor (y por lo tanto sysdate) esta en utc: se convierte a hora de chile
    const alertas = await conn.execute(
      `SELECT id_alerta, id_insumo, mensaje,
              TO_CHAR(FROM_TZ(CAST(fecha AS TIMESTAMP), 'UTC') AT TIME ZONE 'America/Santiago',
                      'DD-MM-YYYY HH24:MI:SS') AS fecha
         FROM alerta_insumo
        WHERE id_insumo IN (SELECT id_insumo FROM receta WHERE id_producto = :idProducto)
        ORDER BY id_alerta DESC
        FETCH FIRST 10 ROWS ONLY`,
      { idProducto }
    );

    res.json({
      insumosAntes: antes.rows,
      insumosDespues: despues.rows,
      alertas: alertas.rows
    });
  } catch (err) {
    if (conn) await conn.rollback();
    const { mensaje } = traducirErrorOracle(err);
    console.error(err.message);
    res.status(400).json({ error: mensaje });
  } finally {
    if (conn) await conn.close();
  }
}

module.exports = { apoyo, registrar };
