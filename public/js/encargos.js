const tabla = document.getElementById('tabla-encargos');
const mensajeFiltro = document.getElementById('mensaje-filtro');
const mensajeNuevo = document.getElementById('mensaje-nuevo');
const mensajeMasivo = document.getElementById('mensaje-masivo');

const ESTADOS = [
  { valor: 'pendiente', etiqueta: 'Pendiente' },
  { valor: 'en_produccion', etiqueta: 'En producción' },
  { valor: 'listo', etiqueta: 'Listo' },
  { valor: 'entregado', etiqueta: 'Entregado' },
  { valor: 'cancelado', etiqueta: 'Cancelado' }
];

function filaHtml(e) {
  const opcionesEstado = ESTADOS.map(({ valor, etiqueta }) =>
    `<option value="${valor}" ${valor === e.estado ? 'selected' : ''}>${etiqueta}</option>`
  ).join('');

  const etiquetas = (e.etiquetas || []).map((t) => `<span>${t}</span>`).join(' ');

  const productos = (e.items || []).map((it) =>
    `${formatNumero(it.cantidad)} × ${it.producto} (${formatMoneda(it.precio)} c/u)`
  ).join('<br>');

  return `
    <tr data-codigo="${e.codigo}">
      <td>${e.codigo}</td>
      <td>${e.cliente?.nombre ?? ''}</td>
      <td>${e.cliente?.comuna ?? ''}</td>
      <td>${productos}</td>
      <td><select class="sel-estado">${opcionesEstado}</select></td>
      <td>${formatMoneda(e.total)}</td>
      <td><input type="checkbox" class="chk-pagado" ${e.pagado ? 'checked' : ''}></td>
      <td class="etiquetas">${etiquetas}</td>
      <td>
        <input type="number" class="in-monto" placeholder="monto" style="width:5.5rem; display:inline-block;">
        <button class="accion secundario btn-inc" type="button" title="Sumar un monto al total del encargo">+ total</button>
        ${e.observacion ? '<button class="accion secundario btn-unset" type="button" title="Quitar la observación del encargo">quitar obs.</button>' : ''}
        <button class="accion secundario btn-eliminar" type="button" title="Eliminar este encargo">eliminar</button>
      </td>
    </tr>`;
}

async function buscar() {
  mensajeFiltro.classList.add('oculto');
  tabla.innerHTML = '<tr><td colspan="9">Cargando...</td></tr>';
  try {
    const params = new URLSearchParams();
    const estado = document.getElementById('f-estado').value;
    const etiqueta = document.getElementById('f-etiqueta').value.trim();
    const comuna = document.getElementById('f-comuna').value.trim();
    if (estado) params.set('estado', estado);
    if (etiqueta) params.set('etiqueta', etiqueta);
    if (comuna) params.set('comuna', comuna);

    const data = await apiFetch(`/api/encargos?${params.toString()}`);
    if (data.encargos.length === 0) {
      tabla.innerHTML = '<tr><td colspan="9">Sin encargos para este filtro.</td></tr>';
      return;
    }
    tabla.innerHTML = data.encargos.map(filaHtml).join('');
  } catch (err) {
    mostrarMensaje(mensajeFiltro, err.message, 'error');
    tabla.innerHTML = '';
  }
}

document.getElementById('form-filtro').addEventListener('submit', (evento) => {
  evento.preventDefault();
  buscar();
});

// acciones por fila (delegacion de eventos)
tabla.addEventListener('change', async (evento) => {
  const fila = evento.target.closest('tr');
  if (!fila) return;
  const codigo = fila.dataset.codigo;

  try {
    if (evento.target.classList.contains('sel-estado')) {
      await apiFetch(`/api/encargos/${codigo}/set`, { method: 'PATCH', body: { estado: evento.target.value } });
    }
    if (evento.target.classList.contains('chk-pagado')) {
      await apiFetch(`/api/encargos/${codigo}/set`, { method: 'PATCH', body: { pagado: evento.target.checked } });
    }
  } catch (err) {
    mostrarMensaje(mensajeFiltro, err.message, 'error');
  }
});

tabla.addEventListener('click', async (evento) => {
  const fila = evento.target.closest('tr');
  if (!fila) return;
  const codigo = fila.dataset.codigo;

  try {
    if (evento.target.classList.contains('btn-inc')) {
      const monto = fila.querySelector('.in-monto').value;
      if (!monto) return;
      await apiFetch(`/api/encargos/${codigo}/inc`, { method: 'PATCH', body: { campo: 'total', valor: monto } });
      await buscar();
    }
    if (evento.target.classList.contains('btn-unset')) {
      await apiFetch(`/api/encargos/${codigo}/unset`, { method: 'PATCH', body: { campo: 'observacion' } });
      await buscar();
    }
    if (evento.target.classList.contains('btn-eliminar')) {
      if (!confirm(`¿Eliminar el encargo ${codigo}? Esta acción no se puede deshacer.`)) return;
      await apiFetch(`/api/encargos/${codigo}`, { method: 'DELETE' });
      mostrarMensaje(mensajeFiltro, `Se eliminó el encargo ${codigo}.`, 'ok');
      await buscar();
    }
  } catch (err) {
    mostrarMensaje(mensajeFiltro, err.message, 'error');
  }
});

// nuevo encargo
document.getElementById('form-nuevo').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensajeNuevo.classList.add('oculto');

  const etiquetas = document.getElementById('n-etiquetas').value
    .split(',').map((t) => t.trim()).filter(Boolean);

  const codigo = document.getElementById('n-codigo').value.trim();
  const cuerpo = {
    codigo,
    estado: document.getElementById('n-estado').value,
    total: Number(document.getElementById('n-precio').value) * Number(document.getElementById('n-cantidad').value),
    pagado: false,
    cliente: {
      nombre: document.getElementById('n-cliente').value.trim(),
      telefono: document.getElementById('n-telefono').value.trim(),
      comuna: document.getElementById('n-comuna').value.trim()
    },
    etiquetas,
    items: [{
      producto: document.getElementById('n-producto').value.trim(),
      cantidad: Number(document.getElementById('n-cantidad').value),
      precio: Number(document.getElementById('n-precio').value)
    }],
    fecha_entrega: new Date().toISOString()
  };

  try {
    await apiFetch('/api/encargos', { method: 'POST', body: cuerpo });
    mostrarMensaje(mensajeNuevo, `Encargo ${codigo} creado.`, 'ok');
    evento.target.reset();
    await buscar();
  } catch (err) {
    mostrarMensaje(mensajeNuevo, err.message, 'error');
  }
});

// acciones masivas
document.getElementById('btn-entregar-listos').addEventListener('click', async () => {
  try {
    const data = await apiFetch('/api/encargos/masivo', {
      method: 'PATCH',
      body: { filtro: { estado: 'listo' }, set: { estado: 'entregado', pagado: true } }
    });
    const texto = data.modificados === 1 ? 'Se entregó 1 encargo.' : `Se entregaron ${formatNumero(data.modificados)} encargos.`;
    mostrarMensaje(mensajeMasivo, texto, 'ok');
    await buscar();
  } catch (err) {
    mostrarMensaje(mensajeMasivo, err.message, 'error');
  }
});

document.getElementById('btn-borrar-cancelados').addEventListener('click', async () => {
  if (!confirm('¿Eliminar todos los encargos cancelados? Esta acción no se puede deshacer.')) return;
  try {
    const data = await apiFetch('/api/encargos', {
      method: 'DELETE',
      body: { filtro: { estado: 'cancelado' } }
    });
    const texto = data.eliminados === 1 ? 'Se eliminó 1 encargo.' : `Se eliminaron ${formatNumero(data.eliminados)} encargos.`;
    mostrarMensaje(mensajeMasivo, texto, 'ok');
    await buscar();
  } catch (err) {
    mostrarMensaje(mensajeMasivo, err.message, 'error');
  }
});

document.addEventListener('DOMContentLoaded', buscar);
