// traduce los errores de negocio de pkg_panaderia (RAISE_APPLICATION_ERROR) a mensajes claros

const MENSAJES = {
  20001: 'Stock insuficiente para realizar la venta.',
  20002: 'El producto no existe o está inactivo.',
  20003: 'El producto no tiene una receta registrada, no se puede producir.',
  20005: 'No hay insumos suficientes para registrar esta producción.',
  20010: 'La cantidad ingresada debe ser mayor a cero.',
  20020: 'El usuario indicado no existe.'
};

// err.message de oracledb viene como "ORA-20001: mensaje de la excepcion\nORA-06512: ..."
function traducirErrorOracle(err) {
  const match = /ORA-(\d+):\s*([^\n]*)/.exec(err.message || '');
  if (!match) {
    return { codigo: null, mensaje: 'Ocurrió un error inesperado en la base de datos.' };
  }
  const codigo = Number(match[1]);
  const mensaje = MENSAJES[codigo] || match[2].trim();
  return { codigo, mensaje };
}

module.exports = { traducirErrorOracle };
