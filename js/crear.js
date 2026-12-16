import { crear, obtenerTodos } from './almacen.js';
import {
  validarTextoObligatorio,
  validarTextoOpcional,
  validarEnteroEnRango,
  validarSeleccion,
  validarRangoNumerico
} from './validacion.js';
import { renderCargando, renderError } from './ui.js';

const RAZAS = ['Enano', 'Elfo', 'Mediano', 'Humano', 'Tiefling', 'Gnomo', 'Semielfo', 'Semiorco'];
const CLASES = [
  'Guerrero',
  'Mago',
  'Pícaro',
  'Clérigo',
  'Brujo',
  'Druida',
  'Paladín',
  'Bárbaro',
  'Explorador',
  'Bardo'
];
const DIFICULTADES = ['Fácil', 'Media', 'Difícil'];
const ESTADOS = ['Activa', 'Completada'];
const ATRIBUTOS = [
  { clave: 'fuerza', etiqueta: 'Fuerza' },
  { clave: 'destreza', etiqueta: 'Destreza' },
  { clave: 'constitucion', etiqueta: 'Constitución' },
  { clave: 'inteligencia', etiqueta: 'Inteligencia' },
  { clave: 'sabiduria', etiqueta: 'Sabiduría' },
  { clave: 'carisma', etiqueta: 'Carisma' }
];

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

function aplicarAtributos(control, atributos) {
  Object.entries(atributos).forEach(([clave, val]) => {
    if (val !== undefined && val !== false && val !== null) {
      control.setAttribute(clave, val === true ? '' : String(val));
    }
  });
}

function crearCampo({
  id,
  nombre,
  etiqueta,
  tipo = 'text',
  valor = '',
  atributos = {},
  multilinea = false
}) {
  const grupo = crearElemento('div', 'campo-formulario');

  const label = crearElemento('label', '', etiqueta);
  label.htmlFor = id;

  const input = document.createElement(multilinea ? 'textarea' : 'input');
  input.id = id;
  input.name = nombre;
  if (!multilinea) {
    input.type = tipo;
  }
  input.value = valor;
  input.setAttribute('aria-describedby', `error-${id}`);
  aplicarAtributos(input, atributos);

  const error = crearElemento('p', 'mensaje-error');
  error.id = `error-${id}`;
  error.setAttribute('aria-live', 'polite');

  grupo.append(label, input, error);
  return { grupo, input, error };
}

function crearSelect({ id, nombre, etiqueta, opciones, valorInicial = '' }) {
  const grupo = crearElemento('div', 'campo-formulario');

  const label = crearElemento('label', '', etiqueta);
  label.htmlFor = id;

  const input = document.createElement('select');
  input.id = id;
  input.name = nombre;
  input.setAttribute('aria-describedby', `error-${id}`);

  opciones.forEach(({ valor, etiqueta: textoOpcion }) => {
    const opcion = document.createElement('option');
    opcion.value = String(valor);
    opcion.textContent = textoOpcion;
    if (String(valor) === String(valorInicial)) {
      opcion.selected = true;
    }
    input.append(opcion);
  });
  input.value = String(valorInicial);

  const error = crearElemento('p', 'mensaje-error');
  error.id = `error-${id}`;
  error.setAttribute('aria-live', 'polite');

  grupo.append(label, input, error);
  return { grupo, input, error };
}

function conectarValidacion(campos, ordenCampos, obtenerError) {
  const tocados = new Set();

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
    const eventoCambio = input.tagName === 'SELECT' ? 'change' : 'input';

    input.addEventListener('blur', () => {
      tocados.add(nombreCampo);
      validarCampo(nombreCampo);
    });

    input.addEventListener(eventoCambio, () => {
      if (tocados.has(nombreCampo)) {
        validarCampo(nombreCampo);
      }
    });
  });

  return {
    validarTodo() {
      let primerCampoConError = null;
      ordenCampos.forEach((nombreCampo) => {
        tocados.add(nombreCampo);
        const esValido = validarCampo(nombreCampo);
        if (!esValido && !primerCampoConError) {
          primerCampoConError = campos[nombreCampo].input;
        }
      });
      return primerCampoConError;
    },
    validarCampo,
    estaTocado: (nombreCampo) => tocados.has(nombreCampo)
  };
}

async function guardarFormulario({
  btnEnviar,
  avisoError,
  textoGuardando,
  mensajeError,
  accion,
  onExito
}) {
  const textoOriginal = btnEnviar.textContent;
  btnEnviar.disabled = true;
  btnEnviar.textContent = textoGuardando;

  try {
    const creado = await accion();
    if (onExito) {
      onExito(creado);
    }
  } catch {
    btnEnviar.disabled = false;
    btnEnviar.textContent = textoOriginal;
    avisoError.textContent = mensajeError;
    avisoError.hidden = false;
  }
}

function crearAvisoError() {
  const avisoError = crearElemento('div', 'mensaje-error-general');
  avisoError.setAttribute('role', 'alert');
  avisoError.hidden = true;
  return avisoError;
}

function renderFormularioPersonaje(panel, { onGuardado }) {
  panel.replaceChildren();

  const formulario = crearElemento('form', 'formulario-panel');
  formulario.noValidate = true;

  const avisoError = crearAvisoError();

  const campoNombre = crearCampo({
    id: 'crear-personaje-nombre',
    nombre: 'nombre',
    etiqueta: 'Nombre del personaje',
    valor: '',
    atributos: {
      required: true,
      minlength: 3,
      maxlength: 50,
      autocomplete: 'off'
    }
  });

  const campoRaza = crearSelect({
    id: 'crear-personaje-raza',
    nombre: 'raza',
    etiqueta: 'Raza',
    opciones: [
      { valor: '', etiqueta: 'Selecciona una raza' },
      ...RAZAS.map((raza) => ({ valor: raza, etiqueta: raza }))
    ]
  });

  const campoClase = crearSelect({
    id: 'crear-personaje-clase',
    nombre: 'clase',
    etiqueta: 'Clase',
    opciones: [
      { valor: '', etiqueta: 'Selecciona una clase' },
      ...CLASES.map((clase) => ({ valor: clase, etiqueta: clase }))
    ]
  });

  const campoNivel = crearCampo({
    id: 'crear-personaje-nivel',
    nombre: 'nivel',
    etiqueta: 'Nivel (1–20)',
    tipo: 'number',
    atributos: { required: true, min: 1, max: 20, step: 1, inputmode: 'numeric' }
  });

  const campoHp = crearCampo({
    id: 'crear-personaje-hp',
    nombre: 'hp',
    etiqueta: 'Puntos de vida (1–999)',
    tipo: 'number',
    atributos: { required: true, min: 1, max: 999, step: 1, inputmode: 'numeric' }
  });

  const grupoAtributos = crearElemento('fieldset', 'grupo-atributos');
  grupoAtributos.append(crearElemento('legend', '', 'Atributos (1–20)'));

  const gridAtributos = crearElemento('div', 'grid-campos-atributos');
  const camposAtributo = {};

  ATRIBUTOS.forEach(({ clave, etiqueta }) => {
    const campo = crearCampo({
      id: `crear-atributo-${clave}`,
      nombre: clave,
      etiqueta,
      tipo: 'number',
      atributos: { required: true, min: 1, max: 20, step: 1, inputmode: 'numeric' }
    });
    camposAtributo[clave] = campo;
    gridAtributos.append(campo.grupo);
  });
  grupoAtributos.append(gridAtributos);

  const campos = {
    nombre: campoNombre,
    raza: campoRaza,
    clase: campoClase,
    nivel: campoNivel,
    hp: campoHp,
    ...camposAtributo
  };

  const ordenCampos = ['nombre', 'raza', 'clase', 'nivel', 'hp', ...ATRIBUTOS.map((a) => a.clave)];

  function obtenerError(nombreCampo) {
    if (nombreCampo === 'nombre') {
      return validarTextoObligatorio(campoNombre.input.value, {
        etiqueta: 'Nombre del personaje',
        min: 3,
        max: 50
      });
    }
    if (nombreCampo === 'raza') {
      return validarSeleccion(campoRaza.input.value, { etiqueta: 'una raza' });
    }
    if (nombreCampo === 'clase') {
      return validarSeleccion(campoClase.input.value, { etiqueta: 'una clase' });
    }
    if (nombreCampo === 'nivel') {
      return validarEnteroEnRango(campoNivel.input.value, {
        etiqueta: 'Nivel',
        min: 1,
        max: 20
      });
    }
    if (nombreCampo === 'hp') {
      return validarEnteroEnRango(campoHp.input.value, {
        etiqueta: 'Puntos de vida',
        min: 1,
        max: 999
      });
    }
    const atributo = ATRIBUTOS.find((a) => a.clave === nombreCampo);
    if (atributo) {
      return validarEnteroEnRango(camposAtributo[nombreCampo].input.value, {
        etiqueta: atributo.etiqueta,
        min: 1,
        max: 20
      });
    }
    return null;
  }

  const validacion = conectarValidacion(campos, ordenCampos, obtenerError);

  function construirDatos() {
    const atributos = {};
    ATRIBUTOS.forEach(({ clave }) => {
      atributos[clave] = Number(camposAtributo[clave].input.value);
    });
    return {
      nombre: campoNombre.input.value.trim(),
      raza: campoRaza.input.value,
      clase: campoClase.input.value,
      nivel: Number(campoNivel.input.value),
      hp: Number(campoHp.input.value),
      atributos
    };
  }

  const acciones = crearElemento('div', 'acciones-formulario');
  const btnEnviar = crearElemento('button', 'btn btn-primario', 'Guardar personaje');
  btnEnviar.type = 'submit';
  acciones.append(btnEnviar);

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    avisoError.hidden = true;
    avisoError.textContent = '';

    const primerCampoConError = validacion.validarTodo();
    if (primerCampoConError) {
      primerCampoConError.focus();
      return;
    }

    await guardarFormulario({
      btnEnviar,
      avisoError,
      textoGuardando: 'Guardando...',
      mensajeError:
        'No se pudo guardar el personaje. Comprueba que la API esté activa e inténtalo de nuevo.',
      accion: () => crear('personajes', construirDatos()),
      onExito: (personajeCreado) => {
        if (onGuardado) {
          onGuardado(personajeCreado.id);
        }
      }
    });
  });

  formulario.append(
    campoNombre.grupo,
    campoRaza.grupo,
    campoClase.grupo,
    campoNivel.grupo,
    campoHp.grupo,
    grupoAtributos,
    acciones
  );

  panel.append(avisoError, formulario);
}

function renderSinPersonajes(panel, onIrAPersonaje) {
  panel.replaceChildren();

  const caja = crearElemento('div', 'estado-vacio');
  const btnIr = crearElemento('button', 'btn btn-primario', 'Ir a crear un personaje');
  btnIr.type = 'button';
  btnIr.addEventListener('click', () => {
    onIrAPersonaje();
  });

  caja.append(
    crearElemento(
      'p',
      '',
      'Para crear una campaña necesitas al menos un personaje. Crea primero un héroe y vuelve a esta pestaña.'
    ),
    btnIr
  );

  panel.append(caja);
}

function renderFormularioCampana(panel, { personajes, ambientaciones, onGuardado }) {
  panel.replaceChildren();

  const formulario = crearElemento('form', 'formulario-panel');
  formulario.noValidate = true;

  const avisoError = crearAvisoError();

  const datalist = document.createElement('datalist');
  datalist.id = 'ambientaciones-existentes';
  ambientaciones.forEach((ambientacion) => {
    const opcion = document.createElement('option');
    opcion.value = ambientacion;
    datalist.append(opcion);
  });

  const campoTitulo = crearCampo({
    id: 'crear-campana-titulo',
    nombre: 'titulo',
    etiqueta: 'Título de la campaña',
    atributos: {
      required: true,
      minlength: 3,
      maxlength: 100,
      autocomplete: 'off'
    }
  });

  const campoAmbientacion = crearCampo({
    id: 'crear-campana-ambientacion',
    nombre: 'ambientacion',
    etiqueta: 'Ambientación',
    atributos: {
      required: true,
      minlength: 3,
      maxlength: 60,
      list: 'ambientaciones-existentes',
      autocomplete: 'off'
    }
  });

  const campoDificultad = crearSelect({
    id: 'crear-campana-dificultad',
    nombre: 'dificultad',
    etiqueta: 'Dificultad',
    opciones: [
      { valor: '', etiqueta: 'Selecciona una dificultad' },
      ...DIFICULTADES.map((dificultad) => ({ valor: dificultad, etiqueta: dificultad }))
    ]
  });

  const filaNivel = crearElemento('div', 'fila-campos');
  const campoNivelMinimo = crearCampo({
    id: 'crear-campana-nivel-minimo',
    nombre: 'nivelMinimo',
    etiqueta: 'Nivel recomendado mínimo (1–20)',
    tipo: 'number',
    atributos: { required: true, min: 1, max: 20, step: 1, inputmode: 'numeric' }
  });
  const campoNivelMaximo = crearCampo({
    id: 'crear-campana-nivel-maximo',
    nombre: 'nivelMaximo',
    etiqueta: 'Nivel recomendado máximo (1–20)',
    tipo: 'number',
    atributos: { required: true, min: 1, max: 20, step: 1, inputmode: 'numeric' }
  });
  filaNivel.append(campoNivelMinimo.grupo, campoNivelMaximo.grupo);

  const campoDuracion = crearCampo({
    id: 'crear-campana-duracion',
    nombre: 'duracionMinutos',
    etiqueta: 'Duración estimada en minutos (15–600)',
    tipo: 'number',
    atributos: { required: true, min: 15, max: 600, step: 1, inputmode: 'numeric' }
  });

  const campoEstado = crearSelect({
    id: 'crear-campana-estado',
    nombre: 'estado',
    etiqueta: 'Estado',
    valorInicial: 'Activa',
    opciones: ESTADOS.map((estado) => ({ valor: estado, etiqueta: estado }))
  });

  const campoPersonaje = crearSelect({
    id: 'crear-campana-personaje',
    nombre: 'personajeId',
    etiqueta: 'Héroe asignado',
    opciones: [
      { valor: '', etiqueta: 'Selecciona un héroe' },
      ...personajes.map((personaje) => ({
        valor: personaje.id,
        etiqueta: `${personaje.nombre} (${personaje.clase})`
      }))
    ]
  });

  const campoSinopsis = crearCampo({
    id: 'crear-campana-sinopsis',
    nombre: 'sinopsis',
    etiqueta: 'Sinopsis',
    multilinea: true,
    atributos: {
      required: true,
      minlength: 20,
      maxlength: 500,
      rows: 4,
      autocomplete: 'off'
    }
  });

  const campoUltimaAccion = crearCampo({
    id: 'crear-campana-ultima-accion',
    nombre: 'ultimaAccion',
    etiqueta: 'Última acción registrada (opcional)',
    multilinea: true,
    atributos: { maxlength: 300, rows: 3, autocomplete: 'off' }
  });

  const campos = {
    titulo: campoTitulo,
    ambientacion: campoAmbientacion,
    dificultad: campoDificultad,
    nivelMinimo: campoNivelMinimo,
    nivelMaximo: campoNivelMaximo,
    duracionMinutos: campoDuracion,
    estado: campoEstado,
    personajeId: campoPersonaje,
    sinopsis: campoSinopsis,
    ultimaAccion: campoUltimaAccion
  };

  const ordenCampos = [
    'titulo',
    'ambientacion',
    'dificultad',
    'nivelMinimo',
    'nivelMaximo',
    'duracionMinutos',
    'estado',
    'personajeId',
    'sinopsis',
    'ultimaAccion'
  ];

  function obtenerError(nombreCampo) {
    if (nombreCampo === 'titulo') {
      return validarTextoObligatorio(campoTitulo.input.value, {
        etiqueta: 'Título',
        min: 3,
        max: 100
      });
    }
    if (nombreCampo === 'ambientacion') {
      return validarTextoObligatorio(campoAmbientacion.input.value, {
        etiqueta: 'Ambientación',
        min: 3,
        max: 60
      });
    }
    if (nombreCampo === 'dificultad') {
      return validarSeleccion(campoDificultad.input.value, { etiqueta: 'una dificultad' });
    }
    if (nombreCampo === 'nivelMinimo') {
      return validarEnteroEnRango(campoNivelMinimo.input.value, {
        etiqueta: 'Nivel mínimo',
        min: 1,
        max: 20
      });
    }
    if (nombreCampo === 'nivelMaximo') {
      return (
        validarEnteroEnRango(campoNivelMaximo.input.value, {
          etiqueta: 'Nivel máximo',
          min: 1,
          max: 20
        }) ||
        validarRangoNumerico(
          campoNivelMinimo.input.value,
          campoNivelMaximo.input.value,
          'Nivel recomendado'
        )
      );
    }
    if (nombreCampo === 'duracionMinutos') {
      return validarEnteroEnRango(campoDuracion.input.value, {
        etiqueta: 'Duración estimada',
        min: 15,
        max: 600
      });
    }
    if (nombreCampo === 'estado') {
      return validarSeleccion(campoEstado.input.value, { etiqueta: 'un estado' });
    }
    if (nombreCampo === 'personajeId') {
      return validarSeleccion(campoPersonaje.input.value, { etiqueta: 'un héroe' });
    }
    if (nombreCampo === 'sinopsis') {
      return validarTextoObligatorio(campoSinopsis.input.value, {
        etiqueta: 'Sinopsis',
        min: 20,
        max: 500
      });
    }
    if (nombreCampo === 'ultimaAccion') {
      return validarTextoOpcional(campoUltimaAccion.input.value, {
        etiqueta: 'Última acción',
        max: 300
      });
    }
    return null;
  }

  const validacion = conectarValidacion(campos, ordenCampos, obtenerError);

  campoNivelMinimo.input.addEventListener('input', () => {
    if (validacion.estaTocado('nivelMaximo')) {
      validacion.validarCampo('nivelMaximo');
    }
  });

  function construirDatos() {
    return {
      titulo: campoTitulo.input.value.trim(),
      ambientacion: campoAmbientacion.input.value.trim(),
      dificultad: campoDificultad.input.value,
      nivelRecomendado: `${Number(campoNivelMinimo.input.value)} - ${Number(campoNivelMaximo.input.value)}`,
      duracionEstimada: `${Number(campoDuracion.input.value)} min`,
      estado: campoEstado.input.value,
      personajeId: Number(campoPersonaje.input.value),
      sinopsis: campoSinopsis.input.value.trim(),
      ultimaAccion:
        campoUltimaAccion.input.value.trim() || 'La aventura aún no ha comenzado.'
    };
  }

  const acciones = crearElemento('div', 'acciones-formulario');
  const btnEnviar = crearElemento('button', 'btn btn-primario', 'Guardar campaña');
  btnEnviar.type = 'submit';
  acciones.append(btnEnviar);

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    avisoError.hidden = true;
    avisoError.textContent = '';

    const primerCampoConError = validacion.validarTodo();
    if (primerCampoConError) {
      primerCampoConError.focus();
      return;
    }

    await guardarFormulario({
      btnEnviar,
      avisoError,
      textoGuardando: 'Guardando...',
      mensajeError:
        'No se pudo guardar la campaña. Comprueba que la API esté activa e inténtalo de nuevo.',
      accion: () => crear('campanas', construirDatos()),
      onExito: (campanaCreada) => {
        if (onGuardado) {
          onGuardado(campanaCreada.id);
        }
      }
    });
  });

  formulario.append(
    datalist,
    campoTitulo.grupo,
    campoAmbientacion.grupo,
    campoDificultad.grupo,
    filaNivel,
    campoDuracion.grupo,
    campoEstado.grupo,
    campoPersonaje.grupo,
    campoSinopsis.grupo,
    campoUltimaAccion.grupo,
    acciones
  );

  panel.append(avisoError, formulario);
}

async function cargarFormularioCampana(panel, { onGuardado, onIrAPersonaje }) {
  renderCargando(panel, 'Cargando héroes y ambientaciones...');

  try {
    const [personajes, campanas] = await Promise.all([
      obtenerTodos('personajes'),
      obtenerTodos('campanas')
    ]);

    if (personajes.length === 0) {
      renderSinPersonajes(panel, onIrAPersonaje);
      return;
    }

    const ambientaciones = [
      ...new Set(campanas.map((campana) => campana.ambientacion).filter(Boolean))
    ];

    renderFormularioCampana(panel, {
      personajes,
      ambientaciones,
      onGuardado
    });
  } catch {
    renderError(
      panel,
      'No se pudieron cargar los datos para crear la campaña. Comprueba que json-server esté en marcha (npm run api).',
      () => cargarFormularioCampana(panel, { onGuardado, onIrAPersonaje })
    );
  }
}

export function renderVistaCrear(contenedor, { onVerPersonaje, onVerCampana } = {}) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Crear nueva aventura o personaje'),
    crearElemento(
      'p',
      '',
      'Da vida a un nuevo héroe o monta una campaña y asígnale un personaje.'
    )
  );

  const pestanas = crearElemento('div', 'pestanas');
  pestanas.setAttribute('role', 'tablist');
  pestanas.setAttribute('aria-label', 'Tipo de creación');

  const tabPersonaje = crearElemento('button', 'pestana activa', 'Personaje');
  tabPersonaje.type = 'button';
  tabPersonaje.id = 'tab-personaje';
  tabPersonaje.setAttribute('role', 'tab');
  tabPersonaje.setAttribute('aria-selected', 'true');
  tabPersonaje.setAttribute('aria-controls', 'panel-personaje');

  const tabCampana = crearElemento('button', 'pestana', 'Campaña');
  tabCampana.type = 'button';
  tabCampana.id = 'tab-campana';
  tabCampana.setAttribute('role', 'tab');
  tabCampana.setAttribute('aria-selected', 'false');
  tabCampana.setAttribute('aria-controls', 'panel-campana');

  pestanas.append(tabPersonaje, tabCampana);

  const panelPersonaje = crearElemento('div');
  panelPersonaje.id = 'panel-personaje';
  panelPersonaje.setAttribute('role', 'tabpanel');
  panelPersonaje.setAttribute('aria-labelledby', 'tab-personaje');

  const panelCampana = crearElemento('div');
  panelCampana.id = 'panel-campana';
  panelCampana.setAttribute('role', 'tabpanel');
  panelCampana.setAttribute('aria-labelledby', 'tab-campana');
  panelCampana.hidden = true;

  let pestanaActiva = 'personaje';

  function activarPestana(nombre) {
    pestanaActiva = nombre;
    const esPersonaje = nombre === 'personaje';

    tabPersonaje.classList.toggle('activa', esPersonaje);
    tabCampana.classList.toggle('activa', !esPersonaje);
    tabPersonaje.setAttribute('aria-selected', String(esPersonaje));
    tabCampana.setAttribute('aria-selected', String(!esPersonaje));
    panelPersonaje.hidden = !esPersonaje;
    panelCampana.hidden = esPersonaje;

    if (esPersonaje) {
      tabPersonaje.focus();
    } else {
      tabCampana.focus();
    }
  }

  tabPersonaje.addEventListener('click', () => activarPestana('personaje'));
  tabCampana.addEventListener('click', () => activarPestana('campana'));

  pestanas.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
      return;
    }
    e.preventDefault();
    const otra = pestanaActiva === 'personaje' ? 'campana' : 'personaje';
    activarPestana(otra);
  });

  contenedor.append(cabecera, pestanas, panelPersonaje, panelCampana);

  renderFormularioPersonaje(panelPersonaje, { onGuardado: onVerPersonaje });
  cargarFormularioCampana(panelCampana, {
    onGuardado: onVerCampana,
    onIrAPersonaje: () => activarPestana('personaje')
  });
}
