// panel de indicadores: fn_total_vendido, fn_costo_producto, fn_insumos_bajo_minimo
const { getConnection } = require('../config/oracle');

async function listar(req, res) {
  let conn;
  try {
    conn = await getConnection();

    const productos = await conn.execute(
      `SELECT p.id_producto,
              p.nombre,
              p.precio_venta,
              p.stock_actual,
              pkg_panaderia.fn_total_vendido(p.id_producto)  AS unidades_vendidas,
              pkg_panaderia.fn_costo_producto(p.id_producto) AS costo_insumos
         FROM producto p
        WHERE p.estado = 'S'
        ORDER BY unidades_vendidas DESC`
    );

    const criticos = await conn.execute(
      `SELECT pkg_panaderia.fn_insumos_bajo_minimo AS insumos_criticos FROM dual`
    );

    // detalle de los insumos que fn_insumos_bajo_minimo solo cuenta
    const detalleCriticos = await conn.execute(
      `SELECT nombre, stock_actual, stock_minimo, unidad_medida
         FROM insumo
        WHERE stock_actual < stock_minimo
        ORDER BY (stock_minimo - stock_actual) DESC`
    );

    res.json({
      productos: productos.rows,
      insumosCriticos: criticos.rows[0].INSUMOS_CRITICOS,
      insumosCriticosDetalle: detalleCriticos.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudieron cargar los indicadores.' });
  } finally {
    if (conn) await conn.close();
  }
}

module.exports = { listar };
