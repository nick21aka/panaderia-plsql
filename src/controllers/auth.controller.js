// login con bloqueo tras 3 intentos fallidos
// node solo lee el estado y actualiza intentos_fallidos; quien decide el bloqueo es
// el trigger trg_bloquear_usuario (sql/panaderia_eft_extras.sql)
const { getConnection } = require('../config/oracle');

async function login(req, res) {
  const { usuario, clave } = req.body;
  if (!usuario || !clave) {
    return res.status(400).json({ error: 'Debe indicar usuario y clave.' });
  }

  let conn;
  try {
    conn = await getConnection();

    const actual = await conn.execute(
      `SELECT clave, intentos_fallidos, bloqueado FROM usuario WHERE usuario = :usuario`,
      { usuario }
    );

    if (actual.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario o clave incorrectos.' });
    }

    const fila = actual.rows[0];

    if (fila.BLOQUEADO === 'S') {
      return res.status(403).json({
        error: 'Esta cuenta está bloqueada por intentos fallidos. Pide a un administrador que la desbloquee.'
      });
    }

    if (fila.CLAVE !== clave) {
      await conn.execute(
        `UPDATE usuario SET intentos_fallidos = intentos_fallidos + 1 WHERE usuario = :usuario`,
        { usuario }
      );
      await conn.commit();

      const despues = await conn.execute(
        `SELECT intentos_fallidos, bloqueado FROM usuario WHERE usuario = :usuario`,
        { usuario }
      );
      const estado = despues.rows[0];

      if (estado.BLOQUEADO === 'S') {
        return res.status(403).json({
          error: 'Clave incorrecta. La cuenta acaba de bloquearse tras 3 intentos fallidos.'
        });
      }
      return res.status(401).json({
        error: `Usuario o clave incorrectos. Intentos fallidos: ${estado.INTENTOS_FALLIDOS}/3.`
      });
    }

    // clave correcta: limpia el contador de intentos
    await conn.execute(
      `UPDATE usuario SET intentos_fallidos = 0 WHERE usuario = :usuario`,
      { usuario }
    );
    await conn.commit();

    req.session.usuario = usuario;
    res.json({ usuario });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo validar el inicio de sesión.' });
  } finally {
    if (conn) await conn.close();
  }
}

function logout(req, res) {
  req.session.destroy(() => res.json({ ok: true }));
}

function me(req, res) {
  if (!req.session.usuario) {
    return res.status(401).json({ error: 'No hay sesión activa.' });
  }
  res.json({ usuario: req.session.usuario });
}

module.exports = { login, logout, me };
