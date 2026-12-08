// encargos (mongodb, coleccion encargos en panaderia_db)
const { getDb } = require('../config/mongo');

function coleccion() {
  return getDb().collection('encargos');
}

async function listar(req, res) {
  try {
    const { estado, etiqueta, comuna } = req.query;
    const filtro = {};
    if (estado) filtro.estado = estado;
    if (etiqueta) filtro.etiquetas = etiqueta;
    if (comuna) filtro['cliente.comuna'] = comuna;

    const encargos = await coleccion().find(filtro).sort({ codigo: 1 }).toArray();
    res.json({ encargos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudieron cargar los encargos.' });
  }
}

async function crear(req, res) {
  try {
    const resultado = await coleccion().insertOne(req.body);
    res.status(201).json({ id: resultado.insertedId });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'No se pudo crear el encargo (¿código repetido?).' });
  }
}

async function actualizarSet(req, res) {
  try {
    const resultado = await coleccion().updateOne(
      { codigo: req.params.codigo },
      { $set: req.body }
    );
    if (resultado.matchedCount === 0) {
      return res.status(404).json({ error: 'No existe un encargo con ese código.' });
    }
    res.json({ modificados: resultado.modifiedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo actualizar el encargo.' });
  }
}

async function actualizarInc(req, res) {
  try {
    const { campo, valor } = req.body;
    const resultado = await coleccion().updateOne(
      { codigo: req.params.codigo },
      { $inc: { [campo]: Number(valor) } }
    );
    if (resultado.matchedCount === 0) {
      return res.status(404).json({ error: 'No existe un encargo con ese código.' });
    }
    res.json({ modificados: resultado.modifiedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo actualizar el encargo.' });
  }
}

async function actualizarUnset(req, res) {
  try {
    const { campo } = req.body;
    const resultado = await coleccion().updateOne(
      { codigo: req.params.codigo },
      { $unset: { [campo]: '' } }
    );
    if (resultado.matchedCount === 0) {
      return res.status(404).json({ error: 'No existe un encargo con ese código.' });
    }
    res.json({ modificados: resultado.modifiedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo actualizar el encargo.' });
  }
}

async function actualizarMasivo(req, res) {
  try {
    const { filtro, set } = req.body;
    const resultado = await coleccion().updateMany(filtro || {}, { $set: set || {} });
    res.json({ modificados: resultado.modifiedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo aplicar la actualización masiva.' });
  }
}

async function eliminarUno(req, res) {
  try {
    const resultado = await coleccion().deleteOne({ codigo: req.params.codigo });
    if (resultado.deletedCount === 0) {
      return res.status(404).json({ error: 'No existe un encargo con ese código.' });
    }
    res.json({ eliminados: resultado.deletedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo eliminar el encargo.' });
  }
}

async function eliminarVarios(req, res) {
  try {
    const { filtro } = req.body;
    if (!filtro || Object.keys(filtro).length === 0) {
      return res.status(400).json({ error: 'Debe indicar un filtro para la eliminación masiva.' });
    }
    const resultado = await coleccion().deleteMany(filtro);
    res.json({ eliminados: resultado.deletedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo eliminar los encargos.' });
  }
}

module.exports = {
  listar, crear, actualizarSet, actualizarInc, actualizarUnset,
  actualizarMasivo, eliminarUno, eliminarVarios
};
