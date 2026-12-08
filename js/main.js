import { obtenerTodos, obtenerPorId, borrar } from './almacen.js';
import { renderListado, renderDetalle } from './ui.js';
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

function mostrarListado() {
  const campanas = obtenerTodos('campanas');
  const filtradas = filtrarDificultad(campanas, dificultadActual);

  renderListado(app, filtradas, mostrarDetalle, dificultadActual, (nuevaDificultad) => {
    dificultadActual = nuevaDificultad;
    mostrarListado();
  });
}
   
  

function mostrarDetalle(idCampana) {
  const campana = obtenerPorId('campanas', idCampana);
  if (!campana) {
    return;
  }

  const personaje = obtenerPorId('personajes', campana.personajeId);
  const campanas = obtenerTodos('campanas')
  renderDetalle(app, campana, personaje, mostrarListado, campanas);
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

function mostrarUsuarios() {
  const usuarios = obtenerTodos('usuarios');
  renderUsuarios(app, usuarios, {
    onEditar: (id) => {
      const usuario = obtenerPorId('usuarios', id);
      if (!usuario) {
        return;
      }
      usuarioEnEdicion = usuario;
      navegar('registro');
    },
    onBorrar: (id) => {
      const usuario = obtenerPorId('usuarios', id);
      if (!usuario) {
        return;
      }
      const confirmado = confirm(`¿Seguro que quieres borrar al usuario "${usuario.usuario}"?`);
      if (!confirmado) {
        return;
      }
      borrar('usuarios', id);
      if (usuarioEnEdicion && usuarioEnEdicion.id === id) {
        usuarioEnEdicion = null;
      }
      mostrarUsuarios();
    }
  });
}

function mostrarContacto() {
  renderFormularioContacto(app);
}

function mostrarMensajes() {
  const mensajes = obtenerTodos('mensajes');
  renderMensajes(app, mensajes, {
    onBorrar: (id) => {
      const mensaje = obtenerPorId('mensajes', id);
      if (!mensaje) {
        return;
      }
      const confirmado = confirm(`¿Seguro que quieres borrar el mensaje de "${mensaje.nombre}"?`);
      if (!confirmado) {
        return;
      }
      borrar('mensajes', id);
      mostrarMensajes();
    }
  });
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

//prueba temporal
const idprueba = 99;
const campanasPersonaje = obtenerTodos('campanas').filter((campana) => campana.personajeId === idprueba)
campanasPersonaje.forEach((campana, indice) => {
  console.log(`${indice + 1}. ${campana.titulo} - ${campana.estado}`);
});
console.log(`${campanasPersonaje.length}`)

const todas = obtenerTodos('campanas');
console.log(todas.find(c => c.personajeId === 9))   
console.log(todas.filter(c => c.personajeId === 9))
console.log(todas.map(c => c.titulo))