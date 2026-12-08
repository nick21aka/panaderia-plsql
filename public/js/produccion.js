const selectProducto = document.getElementById('producto');
const selectEmpleado = document.getElementById('empleado');
const mensaje = document.getElementById('mensaje');
const panelInsumos = document.getElementById('panel-insumos');
const panelAlertas = document.getElementById('panel-alertas');

async function cargarApoyo(idProductoAMantener) {
  const data = await apiFetch('/api/produccion/apoyo');

  selectProducto.innerHTML = data.productos.map((p) =>
    `<option value="${p.ID_PRODUCTO}">${p.NOMBRE} (stock: ${formatNumero(p.STOCK_ACTUAL)})</option>`
  ).join('');

  selectEmpleado.innerHTML = data.empleados.map((e) =>
    `<option value="${e.ID_EMPLEADO}">${e.NOMBRE}</option>`
  ).join('');

  if (idProductoAMantener) selectProducto.value = idProductoAMantener;
}

document.getElementById('form-produccion').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensaje.classList.add('oculto');
  panelInsumos.classList.add('oculto');
  panelAlertas.classList.add('oculto');

  const idProducto = selectProducto.value;
  const cuerpo = {
    idProducto,
    cantidad: document.getElementById('cantidad').value,
    idEmpleado: selectEmpleado.value
  };

  try {
    const data = await apiFetch('/api/produccion', { method: 'POST', body: cuerpo });

    const antesPorId = Object.fromEntries(data.insumosAntes.map((i) => [i.ID_INSUMO, i.STOCK_ACTUAL]));
    document.getElementById('tabla-insumos').innerHTML = data.insumosDespues.map((i) => `
      <tr>
        <td>${i.NOMBRE}</td>
        <td>${formatCantidadInsumo(antesPorId[i.ID_INSUMO], i.UNIDAD_MEDIDA)}</td>
        <td>${formatCantidadInsumo(i.STOCK_ACTUAL, i.UNIDAD_MEDIDA)}</td>
        <td>${formatCantidadInsumo(i.STOCK_MINIMO, i.UNIDAD_MEDIDA)}</td>
      </tr>`).join('');
    panelInsumos.classList.remove('oculto');

    if (data.alertas.length > 0) {
      document.getElementById('tabla-alertas').innerHTML = data.alertas.map((a) => `
        <tr><td>${a.FECHA}</td><td>${a.MENSAJE}</td></tr>
      `).join('');
      panelAlertas.classList.remove('oculto');
    }

    mostrarMensaje(mensaje, 'Producción registrada correctamente.', 'ok');
    await cargarApoyo(idProducto);
  } catch (err) {
    mostrarMensaje(mensaje, err.message, 'error');
  }
});

document.addEventListener('DOMContentLoaded', cargarApoyo);
