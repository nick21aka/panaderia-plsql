// reporte: llama a sp_reporte_costo_producto (cursor con parametro, record, varray, refcursor)
const { getConnection, oracledb } = require('../config/oracle');

async function categorias(req, res) {
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT id_categoria, nombre FROM categoria ORDER BY nombre`
    );
    res.json({ categorias: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudieron cargar las categorías.' });
  } finally {
    if (conn) await conn.close();
  }
}

async function costoProducto(req, res) {
  const idCategoria = req.query.idCategoria ? Number(req.query.idCategoria) : null;

  let conn;
  let resultSet;
  try {
    conn = await getConnection();

    const result = await conn.execute(
      `BEGIN
         sp_reporte_costo_producto(
           p_id_categoria => :idCategoria,
           p_cursor       => :cursor
         );
       END;`,
      {
        idCategoria,
        cursor: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }
      }
    );

    resultSet = result.outBinds.cursor;
    const filas = await resultSet.getRows(100);

    res.json({ filas });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'No se pudo generar el reporte.' });
  } finally {
    if (resultSet) await resultSet.close();
    if (conn) await conn.close();
  }
}

module.exports = { categorias, costoProducto };
