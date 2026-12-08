const selectCategoria = document.getElementById('categoria');
const tabla = document.getElementById('tabla-reporte');

async function cargarCategorias() {
  const data = await apiFetch('/api/reportes/categorias');
  selectCategoria.insertAdjacentHTML('beforeend', data.categorias.map((c) =>
    `<option value="${c.ID_CATEGORIA}">${c.NOMBRE}</option>`
  ).join(''));
}

async function cargarReporte() {
  tabla.innerHTML = '<tr><td colspan="6">Cargando...</td></tr>';
  try {
    const query = selectCategoria.value ? `?idCategoria=${selectCategoria.value}` : '';
    const data = await apiFetch(`/api/reportes/costo-producto${query}`);

    if (data.filas.length === 0) {
      tabla.innerHTML = '<tr><td colspan="6">Sin productos para esta categoría.</td></tr>';
      return;
    }

    tabla.innerHTML = data.filas.map((f) => `
      <tr>
        <td>${f.NOMBRE_PRODUCTO}</td>
        <td>${f.CATEGORIA}</td>
        <td>${formatNumero(f.CANT_INSUMOS)}</td>
        <td>${formatMoneda(f.COSTO_TOTAL)}</td>
        <td>${formatMoneda(f.PRECIO_VENTA)}</td>
        <td>${formatMoneda(f.MARGEN)}</td>
      </tr>`).join('');
  } catch (err) {
    tabla.innerHTML = `<tr><td colspan="6">${err.message}</td></tr>`;
  }
}

selectCategoria.addEventListener('change', cargarReporte);

document.addEventListener('DOMContentLoaded', async () => {
  await cargarCategorias();
  await cargarReporte();
});
