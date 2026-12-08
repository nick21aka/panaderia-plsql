// cliente mongodb (coleccion encargos en panaderia_db, atlas)
const { MongoClient } = require('mongodb');

let client;
let db;

async function initMongo() {
  client = new MongoClient(process.env.MONGO_URI);
  await client.connect();
  db = client.db(process.env.MONGO_DB);
  console.log('conexion a mongodb lista');
}

function getDb() {
  return db;
}

async function closeMongo() {
  if (client) await client.close();
}

module.exports = { initMongo, getDb, closeMongo };
