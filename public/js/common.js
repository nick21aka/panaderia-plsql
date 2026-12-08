// comportamiento compartido por todas las pantallas protegidas (requiere sesion)

async function requireSession() {
  const r = await fetch('/api/auth/me');
  if (!r.ok) {
    window.location.href = 'login.html';
    return null;
  }
  const data = await r.json();
  document.querySelectorAll('[data-usuario]').forEach((el) => { el.textContent = data.usuario; });
  return data.usuario;
}

function wireLogout() {
  const btn = document.getElementById('btn-logout');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = 'login.html';
  });
}

// fetch con JSON de entrada/salida; lanza Error con el mensaje del backend si algo falla
async function apiFetch(url, options = {}) {
  const opts = { headers: { 'Content-Type': 'application/json' }, ...options };
  if (opts.body && typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);

  const res = await fetch(url, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Ocurrió un error inesperado.');
  return data;
}

// formato chileno: separador de miles y signo $ en montos de dinero
function formatNumero(valor) {
  return Number(valor ?? 0).toLocaleString('es-CL');
}

function formatMoneda(valor) {
  const monto = Number(valor ?? 0);
  const signo = monto < 0 ? '-' : '';
  return `${signo}$${Math.abs(monto).toLocaleString('es-CL')}`;
}

// cantidad de insumo con su unidad de medida, ej: "395 kg"
function formatCantidadInsumo(valor, unidad) {
  return `${formatNumero(valor)}${unidad ? ' ' + unidad : ''}`;
}

function mostrarMensaje(contenedor, texto, tipo) {
  contenedor.textContent = texto;
  contenedor.className = `mensaje ${tipo}`;
  contenedor.classList.remove('oculto');
}

document.addEventListener('DOMContentLoaded', () => {
  requireSession();
  wireLogout();
});
