// ventas: llama a pkg_panaderia.sp_vender_producto
// dispara ademas trg_subtotal_detalle (calcula el subtotal) y trg_log_venta (log de insert/update)
const { getConnection, setClienteIdentificador } = require('../config/oracle');
const { traducirErrorOracle } = require('../utils/ora-errors');

async function apoyo(req, res) {
  let conn;
  try {
    conn = await getConnection();
    const productos = await conn.execute(
      `SELECT id_producto, nombre, stock_actual, precio_venta
         FROM producto WHERE estado = 'S' ORDER BY nombre`
    );
    const empleados = await conn.execute(
      `SELECT id_empleado, nombre FROM empleado ORDER BY nombre`
    );
    res.json({ productos: productos.rows, empleados: empleados.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo cargar la información de apoyo.' });
  } finally {
    if (conn) await conn.close();
  }
}

async function vender(req, res) {
  const idProducto = Number(req.body.idProducto);
  const cantidad = Number(req.body.cantidad);
  const idEmpleado = Number(req.body.idEmpleado);
  const idCliente = req.body.idCliente ? Number(req.body.idCliente) : 20; // 20 = cliente boleta

  let conn;
  try {
    conn = await getConnection();
    await setClienteIdentificador(conn, req.session.usuario);

    const antes = await conn.execute(
      `SELECT stock_actual FROM producto WHERE id_producto = :id`,
      { id: idProducto }
    );
    const stockAntes = antes.rows[0] ? antes.rows[0].STOCK_ACTUAL : null;

    await conn.execute(
      `BEGIN
         pkg_panaderia.sp_vender_producto(
           p_id_producto => :idProducto,
           p_cantidad    => :cantidad,
           p_id_empleado => :idEmpleado,
           p_id_cliente  => :idCliente
         );
       END;`,
      { idProducto, cantidad, idEmpleado, idCliente }
    );
    await conn.commit();

    const despues = await conn.execute(
      `SELECT stock_actual FROM producto WHERE id_producto = :id`,
      { id: idProducto }
    );
    const stockDespues = despues.rows[0].STOCK_ACTUAL;

    const venta = await conn.execute(
      `SELECT v.id_venta, v.total, v.estado, dv.cantidad, dv.precio_unitario, dv.subtotal
         FROM venta v JOIN detalle_venta dv ON dv.id_venta = v.id_venta
        WHERE v.id_venta = (SELECT MAX(id_venta) FROM venta)`
    );

    res.json({ stockAntes, stockDespues, venta: venta.rows[0] });
  } catch (err) {
    if (conn) await conn.rollback();
    const { mensaje } = traducirErrorOracle(err);
    console.error(err.message);
    res.status(400).json({ error: mensaje });
  } finally {
    if (conn) await conn.close();
  }
}

module.exports = { apoyo, vender };
