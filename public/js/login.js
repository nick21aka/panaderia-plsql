const form = document.getElementById('form-login');
const mensaje = document.getElementById('mensaje');

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensaje.classList.add('oculto');

  const usuario = document.getElementById('usuario').value.trim();
  const clave = document.getElementById('clave').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave })
    });
    const data = await res.json();

    if (!res.ok) {
      mensaje.textContent = data.error || 'No se pudo iniciar sesión.';
      mensaje.className = 'mensaje error';
      return;
    }

    window.location.href = 'indicadores.html';
  } catch (err) {
    mensaje.textContent = 'No se pudo conectar con el servidor.';
    mensaje.className = 'mensaje error';
  }
});
