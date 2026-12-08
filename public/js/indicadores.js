async function cargarIndicadores() {
  const tbody = document.getElementById('tabla-indicadores');
  const tablaCriticos = document.getElementById('tabla-criticos-wrap');
  try {
    const data = await apiFetch('/api/indicadores');
    document.getElementById('insumos-criticos').textContent = formatNumero(data.insumosCriticos);

    if (data.insumosCriticosDetalle.length > 0) {
      document.getElementById('tabla-criticos').innerHTML = data.insumosCriticosDetalle.map((i) => `
        <tr>
          <td>${i.NOMBRE}</td>
          <td>${formatCantidadInsumo(i.STOCK_ACTUAL, i.UNIDAD_MEDIDA)}</td>
          <td>${formatCantidadInsumo(i.STOCK_MINIMO, i.UNIDAD_MEDIDA)}</td>
        </tr>`).join('');
      tablaCriticos.classList.remove('oculto');
    } else {
      tablaCriticos.classList.add('oculto');
    }

    tbody.innerHTML = data.productos.map((p) => `
      <tr>
        <td>${p.NOMBRE}</td>
        <td>${formatMoneda(p.PRECIO_VENTA)}</td>
        <td>${formatNumero(p.STOCK_ACTUAL)}</td>
        <td>${formatNumero(p.UNIDADES_VENDIDAS)}</td>
        <td>${formatMoneda(p.COSTO_INSUMOS)}</td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5">${err.message}</td></tr>`;
  }
}

document.addEventListener('DOMContentLoaded', cargarIndicadores);
