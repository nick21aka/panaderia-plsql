// auditoria: log_operacion, lo llena trg_log_venta (trigger de sentencia sobre venta)
const { getConnection } = require('../config/oracle');

async function listar(req, res) {
  let conn;
  try {
    conn = await getConnection();
    // el reloj del contenedor (y por lo tanto sysdate) esta en utc: se convierte a hora de chile
    const result = await conn.execute(
      `SELECT id_log, tabla, operacion, usuario,
              TO_CHAR(FROM_TZ(CAST(fecha AS TIMESTAMP), 'UTC') AT TIME ZONE 'America/Santiago',
                      'DD-MM-YYYY HH24:MI:SS') AS fecha,
              detalle
         FROM log_operacion
        ORDER BY id_log DESC
        FETCH FIRST 50 ROWS ONLY`
    );
    res.json({ log: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo cargar la auditoría.' });
  } finally {
    if (conn) await conn.close();
  }
}

module.exports = { listar };
