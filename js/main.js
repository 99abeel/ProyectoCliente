import { obtenerTodos, obtenerPorId, borrar, obtenerTexto } from './almacen.js';
import {
  renderListado,
  renderDetalle,
  renderCargando,
  renderError,
  renderAyuda
} from './ui.js';
import { renderFormularioRegistro } from './registro.js';
import { renderUsuarios } from './usuarios.js';
import { renderFormularioContacto } from './contacto.js';
import { renderMensajes } from './mensajes.js';
import { filtrarDificultad } from './filtro.js';

const app = document.querySelector('#app');
const enlacesMenu = document.querySelectorAll('[data-vista]');

let vistaActual = 'campanas';
let usuarioEnEdicion = null;
let dificultadActual = 'Todas';

function actualizarMenuActivo(vista) {
  enlacesMenu.forEach((enlace) => {
    if (enlace.classList.contains('navbar-logo')) {
      return;
    }
    enlace.classList.toggle('activo', enlace.dataset.vista === vista);
  });
}

async function mostrarListado() {
  renderCargando(app, 'Cargando campañas...');
  try {
    const campanas = await obtenerTodos('campanas');
    const filtradas = filtrarDificultad(campanas, dificultadActual);

    renderListado(app, filtradas, mostrarDetalle, dificultadActual, (nuevaDificultad) => {
      dificultadActual = nuevaDificultad;
      mostrarListado();
    });
  } catch {
    renderError(
      app,
      'No se pudieron cargar las campañas. Comprueba que json-server esté en marcha (npm run api).',
      mostrarListado
    );
  }
}

async function mostrarDetalle(idCampana) {
  renderCargando(app, 'Cargando detalle de la campaña...');
  try {
    const campana = await obtenerPorId('campanas', idCampana);
    const [personaje, campanas] = await Promise.all([
      obtenerPorId('personajes', campana.personajeId),
      obtenerTodos('campanas')
    ]);
    renderDetalle(app, campana, personaje, mostrarListado, campanas);
  } catch {
    renderError(
      app,
      'No se pudo cargar el detalle de la campaña. Comprueba que el servidor esté activo.',
      () => mostrarDetalle(idCampana)
    );
  }
}

function mostrarRegistro(mensajeExito = '') {
  renderFormularioRegistro(app, {
    usuarioAEditar: usuarioEnEdicion,
    mensajeExito,
    onGuardado: (textoExito) => {
      usuarioEnEdicion = null;
      mostrarRegistro(textoExito);
    },
    onCancelarEdicion: () => {
      usuarioEnEdicion = null;
      mostrarRegistro();
    }
  });
}

function pintarUsuarios(usuarios, mensajeError = '') {
  renderUsuarios(app, usuarios, {
    mensajeError,
    onEditar: async (id) => {
      try {
        const usuario = await obtenerPorId('usuarios', id);
        usuarioEnEdicion = usuario;
        navegar('registro');
      } catch {
        pintarUsuarios(
          usuarios,
          'No se pudo cargar el usuario para editar porque el servidor no responde.'
        );
      }
    },
    onBorrar: async (id) => {
      const usuario = usuarios.find((u) => u.id === id);
      if (!usuario) {
        return;
      }
      const confirmado = confirm(`¿Seguro que quieres borrar al usuario "${usuario.usuario}"?`);
      if (!confirmado) {
        return;
      }
      try {
        await borrar('usuarios', id);
        if (usuarioEnEdicion && usuarioEnEdicion.id === id) {
          usuarioEnEdicion = null;
        }
        await mostrarUsuarios();
      } catch {
        pintarUsuarios(
          usuarios,
          `No se pudo borrar al usuario "${usuario.usuario}". Comprueba que el servidor esté activo.`
        );
      }
    }
  });
}

async function mostrarUsuarios(mensajeError = '') {
  renderCargando(app, 'Cargando usuarios...');
  try {
    const usuarios = await obtenerTodos('usuarios');
    pintarUsuarios(usuarios, mensajeError);
  } catch {
    renderError(
      app,
      'No se pudieron cargar los usuarios. Comprueba que json-server esté en marcha (npm run api).',
      () => mostrarUsuarios()
    );
  }
}

function mostrarContacto() {
  renderFormularioContacto(app);
}

function pintarMensajes(mensajes, mensajeError = '') {
  renderMensajes(app, mensajes, {
    mensajeError,
    onBorrar: async (id) => {
      const mensaje = mensajes.find((m) => m.id === id);
      if (!mensaje) {
        return;
      }
      const confirmado = confirm(`¿Seguro que quieres borrar el mensaje de "${mensaje.nombre}"?`);
      if (!confirmado) {
        return;
      }
      try {
        await borrar('mensajes', id);
        await mostrarMensajes();
      } catch {
        pintarMensajes(
          mensajes,
          `No se pudo borrar el mensaje de "${mensaje.nombre}". Comprueba que el servidor esté activo.`
        );
      }
    }
  });
}

async function mostrarMensajes(mensajeError = '') {
  renderCargando(app, 'Cargando mensajes enviados...');
  try {
    const mensajes = await obtenerTodos('mensajes');
    pintarMensajes(mensajes, mensajeError);
  } catch {
    renderError(
      app,
      'No se pudieron cargar los mensajes. Comprueba que json-server esté en marcha (npm run api).',
      () => mostrarMensajes()
    );
  }
}

async function mostrarAyuda() {
  renderCargando(app, 'Cargando guía de ayuda...');
  try {
    const texto = await obtenerTexto('./ayuda.txt');
    renderAyuda(app, texto);
  } catch {
    renderError(
      app,
      'No se pudo cargar el fichero ayuda.txt.',
      mostrarAyuda
    );
  }
}

function navegar(vista) {
  vistaActual = vista;
  actualizarMenuActivo(vistaActual);

  if (vista === 'campanas') {
    mostrarListado();
  } else if (vista === 'registro') {
    mostrarRegistro();
  } else if (vista === 'usuarios') {
    mostrarUsuarios();
  } else if (vista === 'contacto') {
    mostrarContacto();
  } else if (vista === 'mensajes') {
    mostrarMensajes();
  } else if (vista === 'ayuda') {
    mostrarAyuda();
  }
}

enlacesMenu.forEach((enlace) => {
  enlace.addEventListener('click', (e) => {
    e.preventDefault();
    if (enlace.dataset.vista === 'registro') {
      usuarioEnEdicion = null;
    }
    navegar(enlace.dataset.vista);
  });
});

navegar(vistaActual);
