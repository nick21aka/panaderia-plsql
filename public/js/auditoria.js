const tabla = document.getElementById('tabla-log');

async function cargarLog() {
  tabla.innerHTML = '<tr><td colspan="6">Cargando...</td></tr>';
  try {
    const data = await apiFetch('/api/auditoria');
    if (data.log.length === 0) {
      tabla.innerHTML = '<tr><td colspan="6">Sin registros aún.</td></tr>';
      return;
    }
    tabla.innerHTML = data.log.map((l) => `
      <tr>
        <td>${l.ID_LOG}</td>
        <td>${l.TABLA}</td>
        <td>${l.OPERACION}</td>
        <td>${l.USUARIO}</td>
        <td>${l.FECHA}</td>
        <td>${l.DETALLE ?? ''}</td>
      </tr>`).join('');
  } catch (err) {
    tabla.innerHTML = `<tr><td colspan="6">${err.message}</td></tr>`;
  }
}

document.getElementById('btn-recargar').addEventListener('click', cargarLog);
document.addEventListener('DOMContentLoaded', cargarLog);
