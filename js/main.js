import { obtenerTodos, obtenerPorId, borrar, obtenerTexto } from './almacen.js';
import {
  renderVistaCampanas,
  renderTarjetasCampanas,
  renderDetalle,
  renderCargando,
  renderError,
  renderAyuda
} from './ui.js';
import { renderFormularioRegistro } from './registro.js';
import { renderUsuarios } from './usuarios.js';
import { renderFormularioContacto } from './contacto.js';
import { renderMensajes } from './mensajes.js';
import { obtenerSesion, cerrarSesion, renderFormularioLogin } from './sesion.js';

const app = document.querySelector('#app');
const enlacesMenu = document.querySelectorAll('[data-vista]');
const zonaSesion = document.querySelector('#zona-sesion');

let vistaActual = 'campanas';
let usuarioEnEdicion = null;
let textoBusqueda = '';
let dificultadActual = 'Todas';
let ordenActual = '';
let ultimaPeticionCampanas = 0;

function actualizarCabeceraSesion() {
  zonaSesion.replaceChildren();
  const sesion = obtenerSesion();

  if (sesion) {
    const saludo = document.createElement('span');
    saludo.className = 'sesion-usuario';
    saludo.textContent = `Hola, ${sesion.usuario}`;

    const btnSalir = document.createElement('button');
    btnSalir.type = 'button';
    btnSalir.className = 'btn btn-secundario btn-pequeno';
    btnSalir.textContent = 'Cerrar sesión';
    btnSalir.addEventListener('click', () => {
      cerrarSesion();
      usuarioEnEdicion = null;
      actualizarCabeceraSesion();
      navegar(vistaActual === 'login' ? 'campanas' : vistaActual);
    });

    zonaSesion.append(saludo, btnSalir);
    return;
  }

  const btnEntrar = document.createElement('button');
  btnEntrar.type = 'button';
  btnEntrar.className = 'btn btn-primario btn-pequeno';
  btnEntrar.textContent = 'Iniciar sesión';
  btnEntrar.addEventListener('click', () => {
    navegar('login');
  });

  zonaSesion.append(btnEntrar);
}

function actualizarMenuActivo(vista) {
  enlacesMenu.forEach((enlace) => {
    if (enlace.classList.contains('navbar-logo')) {
      return;
    }
    enlace.classList.toggle('activo', enlace.dataset.vista === vista);
  });
}

async function cargarCampanas(zonaResultados) {
  const idPeticion = ++ultimaPeticionCampanas;
  renderCargando(zonaResultados, 'Cargando campañas...');

  const parametros = new URLSearchParams();
  if (textoBusqueda) {
    parametros.set('q', textoBusqueda);
  }
  if (dificultadActual !== 'Todas') {
    parametros.set('dificultad', dificultadActual);
  }
  if (ordenActual) {
    const [campo, direccion] = ordenActual.split(':');
    parametros.set('_sort', campo);
    parametros.set('_order', direccion);
  }

  try {
    const campanas = await obtenerTodos('campanas', parametros);
    if (idPeticion !== ultimaPeticionCampanas) {
      return;
    }
    renderTarjetasCampanas(zonaResultados, campanas, mostrarDetalle);
  } catch {
    if (idPeticion !== ultimaPeticionCampanas) {
      return;
    }
    renderError(
      zonaResultados,
      'No se pudieron cargar las campañas. Comprueba que json-server esté en marcha (npm run api).',
      () => cargarCampanas(zonaResultados)
    );
  }
}

function mostrarListado() {
  const zonaResultados = renderVistaCampanas(app, {
    textoInicial: textoBusqueda,
    dificultadInicial: dificultadActual,
    ordenInicial: ordenActual,
    onCambiarFiltros: ({ texto, dificultad, orden }) => {
      textoBusqueda = texto;
      dificultadActual = dificultad;
      ordenActual = orden;
      cargarCampanas(zonaResultados);
    }
  });

  cargarCampanas(zonaResultados);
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
  const haySesion = Boolean(obtenerSesion());
  renderUsuarios(app, usuarios, {
    mensajeError,
    haySesion,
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
  const haySesion = Boolean(obtenerSesion());
  renderMensajes(app, mensajes, {
    mensajeError,
    haySesion,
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

function mostrarLogin() {
  renderFormularioLogin(app, {
    onLoginExito: () => {
      actualizarCabeceraSesion();
      navegar('campanas');
    }
  });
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
  } else if (vista === 'login') {
    mostrarLogin();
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

actualizarCabeceraSesion();
navegar(vistaActual);
