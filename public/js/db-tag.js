// tecla "d" para mostrar u ocultar la referencia tecnica de cada pantalla (uso interno, sin boton visible)
// oculta por defecto; la preferencia se guarda en localStorage mientras se navega entre pantallas
(function () {
  const CLAVE = 'panaderia_mostrar_db_tag';

  function estaVisible() {
    return localStorage.getItem(CLAVE) === 'true';
  }

  function aplicarVisibilidad(visible) {
    document.querySelectorAll('.db-tag').forEach((el) => el.classList.toggle('oculto', !visible));
  }

  function alternar() {
    const visible = !estaVisible();
    localStorage.setItem(CLAVE, String(visible));
    aplicarVisibilidad(visible);
  }

  document.addEventListener('DOMContentLoaded', () => aplicarVisibilidad(estaVisible()));

  document.addEventListener('keydown', (evento) => {
    const activo = document.activeElement;
    const escribiendoEnCampo = activo && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activo.tagName);
    if (escribiendoEnCampo) return;
    if (evento.key.toLowerCase() === 'd') {
      alternar();
    }
  });
})();
