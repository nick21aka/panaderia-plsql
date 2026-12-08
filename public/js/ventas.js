const selectProducto = document.getElementById('producto');
const selectEmpleado = document.getElementById('empleado');
const mensaje = document.getElementById('mensaje');
const panelResultado = document.getElementById('panel-resultado');

async function cargarApoyo(idProductoAMantener) {
  const data = await apiFetch('/api/ventas/apoyo');

  selectProducto.innerHTML = data.productos.map((p) =>
    `<option value="${p.ID_PRODUCTO}">${p.NOMBRE} (stock: ${formatNumero(p.STOCK_ACTUAL)})</option>`
  ).join('');

  selectEmpleado.innerHTML = data.empleados.map((e) =>
    `<option value="${e.ID_EMPLEADO}">${e.NOMBRE}</option>`
  ).join('');

  if (idProductoAMantener) selectProducto.value = idProductoAMantener;
}

document.getElementById('form-venta').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensaje.classList.add('oculto');
  panelResultado.classList.add('oculto');

  const idProducto = selectProducto.value;
  const cuerpo = {
    idProducto,
    cantidad: document.getElementById('cantidad').value,
    idEmpleado: selectEmpleado.value,
    idCliente: document.getElementById('cliente').value || undefined
  };

  try {
    const data = await apiFetch('/api/ventas', { method: 'POST', body: cuerpo });

    document.getElementById('stock-antes').textContent = formatNumero(data.stockAntes);
    document.getElementById('stock-despues').textContent = formatNumero(data.stockDespues);

    const v = data.venta;
    document.getElementById('fila-venta').innerHTML = `
      <tr>
        <td>${v.ID_VENTA}</td>
        <td>${formatMoneda(v.TOTAL)}</td>
        <td>${v.ESTADO}</td>
        <td>${formatNumero(v.CANTIDAD)}</td>
        <td>${formatMoneda(v.PRECIO_UNITARIO)}</td>
        <td>${formatMoneda(v.SUBTOTAL)}</td>
      </tr>`;
    panelResultado.classList.remove('oculto');

    mostrarMensaje(mensaje, 'Venta registrada correctamente.', 'ok');
    await cargarApoyo(idProducto);
  } catch (err) {
    mostrarMensaje(mensaje, err.message, 'error');
  }
});

document.addEventListener('DOMContentLoaded', cargarApoyo);
