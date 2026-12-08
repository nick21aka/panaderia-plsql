require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');

const { initOraclePool, closeOraclePool } = require('./src/config/oracle');
const { initMongo, closeMongo } = require('./src/config/mongo');

const authRoutes = require('./src/routes/auth.routes');
const indicadoresRoutes = require('./src/routes/indicadores.routes');
const ventasRoutes = require('./src/routes/ventas.routes');
const produccionRoutes = require('./src/routes/produccion.routes');
const reportesRoutes = require('./src/routes/reportes.routes');
const auditoriaRoutes = require('./src/routes/auditoria.routes');
const encargosRoutes = require('./src/routes/encargos.routes');

const app = express();

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

app.use('/api/auth', authRoutes);
app.use('/api/indicadores', indicadoresRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/produccion', produccionRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/auditoria', auditoriaRoutes);
app.use('/api/encargos', encargosRoutes);

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;

async function iniciar() {
  await initOraclePool();
  await initMongo();
  app.listen(PORT, () => console.log(`panaderia app escuchando en http://localhost:${PORT}`));
}

async function apagar() {
  console.log('\ncerrando conexiones...');
  await closeOraclePool();
  await closeMongo();
  process.exit(0);
}

process.on('SIGINT', apagar);
process.on('SIGTERM', apagar);

iniciar().catch((err) => {
  console.error('no se pudo iniciar la app:', err);
  process.exit(1);
});
