// pool de conexiones a oracle (pkg_panaderia, triggers, tabla usuario, etc.)
const oracledb = require('oracledb');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = false;

async function initOraclePool() {
  await oracledb.createPool({
    user: process.env.ORACLE_USER,
    password: process.env.ORACLE_PASSWORD,
    connectString: process.env.ORACLE_CONNECT_STRING,
    poolMin: 1,
    poolMax: 5,
    poolIncrement: 1
  });
  console.log('pool de oracle listo');
}

function getConnection() {
  return oracledb.getConnection();
}

// deja el usuario de la app disponible como sys_context('userenv','client_identifier'),
// asi trg_log_venta puede registrar quien hizo la operacion en vez del usuario de la conexion
async function setClienteIdentificador(conn, usuario) {
  await conn.execute(`BEGIN DBMS_SESSION.SET_IDENTIFIER(:usuario); END;`, { usuario });
}

async function closeOraclePool() {
  await oracledb.getPool().close(5);
}

module.exports = { oracledb, initOraclePool, getConnection, setClienteIdentificador, closeOraclePool };
