// exige sesion iniciada para las rutas de la app (todo menos /api/auth)
function requireLogin(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({ error: 'Debe iniciar sesión para continuar.' });
  }
  next();
}

module.exports = { requireLogin };
