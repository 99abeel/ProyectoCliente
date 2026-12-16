import { obtenerTodos } from './almacen.js';
import { validarUsuario, validarEmail } from './validacion.js';

const CLAVE_SESION = 'dnd_sesion';
const CLAVE_DESTINO_PENDIENTE = 'dnd_destino_pendiente';

function crearElemento(etiqueta, clase = '', texto = '') {
  const elemento = document.createElement(etiqueta);
  if (clase) {
    elemento.className = clase;
  }
  if (texto) {
    elemento.textContent = texto;
  }
  return elemento;
}

export function obtenerSesion() {
  const texto = sessionStorage.getItem(CLAVE_SESION);
  if (!texto) {
    return null;
  }
  return JSON.parse(texto);
}

export function guardarSesion(usuario) {
  const datos = {
    id: usuario.id,
    usuario: usuario.usuario,
    email: usuario.email
  };
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
}

export function guardarDestinoPendiente(ruta) {
  sessionStorage.setItem(CLAVE_DESTINO_PENDIENTE, ruta);
}

export function obtenerDestinoPendiente() {
  return sessionStorage.getItem(CLAVE_DESTINO_PENDIENTE);
}

export function limpiarDestinoPendiente() {
  sessionStorage.removeItem(CLAVE_DESTINO_PENDIENTE);
}

export function consumirDestinoPendiente() {
  const ruta = obtenerDestinoPendiente();
  limpiarDestinoPendiente();
  return ruta;
}

function crearCampo({ id, nombre, etiqueta, tipo, atributos = {} }) {
  const grupo = crearElemento('div', 'campo-formulario');

  const label = crearElemento('label', '', etiqueta);
  label.htmlFor = id;

  const input = document.createElement('input');
  input.id = id;
  input.name = nombre;
  input.type = tipo;
  input.setAttribute('aria-describedby', `error-${id}`);

  Object.entries(atributos).forEach(([clave, val]) => {
    if (val !== undefined && val !== false && val !== null) {
      input.setAttribute(clave, val === true ? '' : String(val));
    }
  });

  const error = crearElemento('p', 'mensaje-error');
  error.id = `error-${id}`;
  error.setAttribute('aria-live', 'polite');

  grupo.append(label, input, error);
  return { grupo, input, error };
}

export function renderFormularioLogin(contenedor, { onLoginExito, aviso = '' }) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Iniciar sesión'),
    crearElemento(
      'p',
      '',
      'Accede con tu nombre de usuario y correo registrados para gestionar usuarios y mensajes.'
    )
  );

  const avisoSesion = crearElemento('div', 'aviso-sesion', aviso);
  if (!aviso) {
    avisoSesion.hidden = true;
  }

  const avisoError = crearElemento('div', 'mensaje-error-general');
  avisoError.setAttribute('role', 'alert');
  avisoError.hidden = true;

  const formulario = crearElemento('form', 'formulario-panel');
  formulario.noValidate = true;

  const campoUsuario = crearCampo({
    id: 'login-usuario',
    nombre: 'usuario',
    etiqueta: 'Nombre de usuario',
    tipo: 'text',
    atributos: {
      required: true,
      minlength: 3,
      maxlength: 20,
      autocomplete: 'username'
    }
  });

  const campoEmail = crearCampo({
    id: 'login-email',
    nombre: 'email',
    etiqueta: 'Correo electrónico',
    tipo: 'email',
    atributos: {
      required: true,
      autocomplete: 'email'
    }
  });

  const campos = {
    usuario: campoUsuario,
    email: campoEmail
  };
  const ordenCampos = ['usuario', 'email'];
  const tocados = new Set();

  function obtenerError(nombreCampo) {
    if (nombreCampo === 'usuario') {
      const { input } = campoUsuario;
      return validarUsuario(input.value, input.minLength, input.maxLength);
    }
    if (nombreCampo === 'email') {
      return validarEmail(campoEmail.input.value);
    }
    return null;
  }

  function validarCampo(nombreCampo) {
    const { input, error } = campos[nombreCampo];
    const mensaje = obtenerError(nombreCampo);
    if (mensaje) {
      error.textContent = mensaje;
      input.setAttribute('aria-invalid', 'true');
      return false;
    }
    error.textContent = '';
    input.setAttribute('aria-invalid', 'false');
    return true;
  }

  ordenCampos.forEach((nombreCampo) => {
    const { input } = campos[nombreCampo];

    input.addEventListener('blur', () => {
      tocados.add(nombreCampo);
      validarCampo(nombreCampo);
    });

    input.addEventListener('input', () => {
      if (tocados.has(nombreCampo)) {
        validarCampo(nombreCampo);
      }
    });
  });

  const acciones = crearElemento('div', 'acciones-formulario');
  const btnEntrar = crearElemento('button', 'btn btn-primario', 'Entrar');
  btnEntrar.type = 'submit';
  acciones.append(btnEntrar);

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    avisoError.hidden = true;
    avisoError.textContent = '';

    let primerCampoConError = null;

    ordenCampos.forEach((nombreCampo) => {
      tocados.add(nombreCampo);
      const esValido = validarCampo(nombreCampo);
      if (!esValido && !primerCampoConError) {
        primerCampoConError = campos[nombreCampo].input;
      }
    });

    if (primerCampoConError) {
      primerCampoConError.focus();
      return;
    }

    const textoOriginal = btnEntrar.textContent;
    btnEntrar.disabled = true;
    btnEntrar.textContent = 'Comprobando...';

    const parametros = new URLSearchParams();
    parametros.set('usuario', campoUsuario.input.value.trim());
    parametros.set('email', campoEmail.input.value.trim());

    try {
      const coincidencias = await obtenerTodos('usuarios', parametros);

      if (coincidencias.length === 0) {
        btnEntrar.disabled = false;
        btnEntrar.textContent = textoOriginal;
        avisoError.textContent =
          'No existe ningún usuario con ese nombre y correo. Revisa los datos o regístrate primero.';
        avisoError.hidden = false;
        return;
      }

      const usuarioEncontrado = coincidencias[0];
      guardarSesion(usuarioEncontrado);
      onLoginExito(usuarioEncontrado);
    } catch {
      btnEntrar.disabled = false;
      btnEntrar.textContent = textoOriginal;
      avisoError.textContent =
        'No se pudo comprobar el acceso porque el servidor no responde. Comprueba que la API esté activa.';
      avisoError.hidden = false;
    }
  });

  formulario.append(campoUsuario.grupo, campoEmail.grupo, acciones);
  contenedor.append(cabecera, avisoSesion, avisoError, formulario);
}
