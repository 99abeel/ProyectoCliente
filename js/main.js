import { obtenerTodos, obtenerPorId, borrar, obtenerTexto } from './almacen.js';
import {
  renderVistaCampanas,
  renderTarjetasCampanas,
  renderDetalle,
  renderCargando,
  renderError,
  renderAyuda,
  renderNoEncontrada
} from './ui.js';
import { renderFormularioRegistro } from './registro.js';
import { renderUsuarios } from './usuarios.js';
import { renderFormularioContacto } from './contacto.js';
import { renderMensajes } from './mensajes.js';
import {
  obtenerSesion,
  cerrarSesion,
  renderFormularioLogin,
  guardarDestinoPendiente,
  obtenerDestinoPendiente,
  consumirDestinoPendiente,
  limpiarDestinoPendiente
} from './sesion.js';
import { Router } from './router.js';
import {
  renderGaleriaPersonajes,
  renderDetallePersonaje,
  renderPersonajeNoEncontrado
} from './personajes.js';
import { renderVistaCrear } from './crear.js';
import { renderSelectorSala, renderSalaJuego, renderSalaNoEncontrada } from './sala.js';

const app = document.querySelector('#app');
const enlacesMenu = document.querySelectorAll('[data-ruta]');
const zonaSesion = document.querySelector('#zona-sesion');

let textoBusqueda = '';
let dificultadActual = 'Todas';
let ordenActual = '';
let ultimaPeticionCampanas = 0;
let rutaAnterior = null;

const router = new Router({
  obtenerSesion,
  rutaPorDefecto: '/campanas',
  rutaLogin: '/login',
  alCambiarRuta: manejarCambioDeRuta,
  alDenegarAcceso: guardarDestinoPendiente
});

function manejarCambioDeRuta(ruta) {
  actualizarMenuActivo(ruta);

  if (rutaAnterior === '/login' && ruta !== '/login' && !obtenerSesion()) {
    limpiarDestinoPendiente();
  }

  rutaAnterior = ruta;
}

function actualizarMenuActivo(ruta) {
  const seccion = `/${ruta.split('/').filter(Boolean)[0] || ''}`;

  enlacesMenu.forEach((enlace) => {
    const activo = enlace.dataset.ruta === seccion;
    enlace.classList.toggle('activo', activo);

    if (activo) {
      enlace.setAttribute('aria-current', 'page');
    } else {
      enlace.removeAttribute('aria-current');
    }
  });
}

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
      actualizarCabeceraSesion();
      router.navegar('/campanas');
    });

    zonaSesion.append(saludo, btnSalir);
    return;
  }

  const btnEntrar = document.createElement('button');
  btnEntrar.type = 'button';
  btnEntrar.className = 'btn btn-primario btn-pequeno';
  btnEntrar.textContent = 'Iniciar sesión';
  btnEntrar.addEventListener('click', () => {
    router.navegar('/login');
  });

  zonaSesion.append(btnEntrar);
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
    renderTarjetasCampanas(zonaResultados, campanas, (id) => {
      router.navegar(`/campanas/${id}`);
    });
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
    renderDetalle(app, campana, personaje, () => router.navegar('/campanas'), campanas);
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
    mensajeExito,
    onGuardado: (textoExito) => {
      mostrarRegistro(textoExito);
    }
  });
}

async function mostrarEditarUsuario(id, mensajeExito = '') {
  renderCargando(app, 'Cargando usuario...');
  try {
    const usuario = await obtenerPorId('usuarios', id);
    renderFormularioRegistro(app, {
      usuarioAEditar: usuario,
      mensajeExito,
      onGuardado: (textoExito) => {
        mostrarEditarUsuario(id, textoExito);
      },
      onCancelarEdicion: () => {
        router.navegar('/usuarios');
      }
    });
  } catch {
    renderError(
      app,
      'No se pudo cargar el usuario para editar. Comprueba que el servidor esté activo.',
      () => mostrarEditarUsuario(id)
    );
  }
}

function pintarUsuarios(usuarios, mensajeError = '') {
  const haySesion = Boolean(obtenerSesion());
  renderUsuarios(app, usuarios, {
    mensajeError,
    haySesion,
    onEditar: (id) => {
      router.navegar(`/usuarios/${id}/editar`);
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
    aviso: obtenerDestinoPendiente()
      ? 'Inicia sesión para acceder a la sección que intentabas abrir.'
      : '',
    onLoginExito: () => {
      actualizarCabeceraSesion();
      const destino = consumirDestinoPendiente();
      router.navegar(destino || '/campanas');
    }
  });
}

async function mostrarPersonajes() {
  renderCargando(app, 'Cargando personajes...');
  try {
    const personajes = await obtenerTodos('personajes');
    renderGaleriaPersonajes(app, personajes);
  } catch {
    renderError(
      app,
      'No se pudieron cargar los personajes. Comprueba que json-server esté en marcha (npm run api).',
      () => mostrarPersonajes()
    );
  }
}

async function mostrarDetallePersonaje(idPersonaje) {
  renderCargando(app, 'Cargando ficha del personaje...');
  try {
    const personaje = await obtenerPorId('personajes', idPersonaje);
    renderDetallePersonaje(app, personaje);
  } catch (error) {
    if (error.status === 404) {
      renderPersonajeNoEncontrado(app);
      return;
    }
    renderError(
      app,
      'No se pudo cargar la ficha del personaje. Comprueba que el servidor esté activo.',
      () => mostrarDetallePersonaje(idPersonaje)
    );
  }
}

function mostrarCrear() {
  renderVistaCrear(app, {
    onVerPersonaje: (id) => router.navegar(`/personajes/${id}`),
    onVerCampana: (id) => router.navegar(`/campanas/${id}`)
  });
}

async function mostrarSala() {
  renderCargando(app, 'Cargando campañas para jugar...');
  try {
    const campanas = await obtenerTodos('campanas');
    renderSelectorSala(app, campanas, (id) => {
      router.navegar(`/sala/${id}`);
    });
  } catch {
    renderError(
      app,
      'No se pudieron cargar las campañas para la sala de juego. Comprueba que json-server esté en marcha (npm run api).',
      () => mostrarSala()
    );
  }
}

async function mostrarSalaJuego(idCampana) {
  renderCargando(app, 'Cargando la sala de juego...');
  try {
    const campana = await obtenerPorId('campanas', idCampana);
    const personaje = await obtenerPorId('personajes', campana.personajeId);
    renderSalaJuego(app, { campana, personaje });
  } catch (error) {
    if (error.status === 404) {
      renderSalaNoEncontrada(app);
      return;
    }
    renderError(
      app,
      'No se pudo cargar la sala de juego. Comprueba que el servidor esté activo.',
      () => mostrarSalaJuego(idCampana)
    );
  }
}

function mostrarNoEncontrada() {
  renderNoEncontrada(app, () => router.navegar('/campanas'));
}

function registrarRutas() {
  router
    .registrar('/campanas', () => mostrarListado())
    .registrar('/campanas/:id', ({ params }) => mostrarDetalle(params.id))
    .registrar('/personajes', () => mostrarPersonajes())
    .registrar('/personajes/:id', ({ params }) => mostrarDetallePersonaje(params.id))
    .registrar('/crear', () => mostrarCrear(), { protegida: true })
    .registrar('/sala', () => mostrarSala())
    .registrar('/sala/:id', ({ params }) => mostrarSalaJuego(params.id))
    .registrar('/usuarios', () => mostrarUsuarios(), { protegida: true })
    .registrar(
      '/usuarios/:id/editar',
      ({ params }) => mostrarEditarUsuario(params.id),
      { protegida: true }
    )
    .registrar('/mensajes', () => mostrarMensajes(), { protegida: true })
    .registrar('/registro', () => mostrarRegistro())
    .registrar('/contacto', () => mostrarContacto())
    .registrar('/ayuda', () => mostrarAyuda())
    .registrar('/login', () => mostrarLogin())
    .registrar('*', () => mostrarNoEncontrada());
}

registrarRutas();
actualizarCabeceraSesion();
router.iniciar();
