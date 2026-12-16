import { actualizar } from './almacen.js';

const DADOS = [4, 6, 8, 10, 12, 20];
const CD_POR_DIFICULTAD = {
  'Fácil': 10,
  'Media': 13,
  'Difícil': 16
};
const ATRIBUTOS = [
  { clave: 'fuerza', etiqueta: 'Fuerza' },
  { clave: 'destreza', etiqueta: 'Destreza' },
  { clave: 'constitucion', etiqueta: 'Constitución' },
  { clave: 'inteligencia', etiqueta: 'Inteligencia' },
  { clave: 'sabiduria', etiqueta: 'Sabiduría' },
  { clave: 'carisma', etiqueta: 'Carisma' }
];
const DECISIONES = [
  {
    id: 'explorar',
    etiqueta: 'Explorar',
    atributo: 'sabiduria',
    etiquetaAtributo: 'Sabiduría',
    danoFallo: 2,
    exito: 'Exploras con cuidado y encuentras un paso seguro entre las ruinas.',
    fallo: 'Una trampa oculta te sorprende mientras explorabas.'
  },
  {
    id: 'atacar',
    etiqueta: 'Atacar',
    atributo: 'fuerza',
    etiquetaAtributo: 'Fuerza',
    danoFallo: 3,
    exito: 'Te lanzas al combate y derrotas al enemigo de un golpe certero.',
    fallo: 'El enemigo esquiva tu ataque y te devuelve un golpe.'
  },
  {
    id: 'investigar',
    etiqueta: 'Investigar',
    atributo: 'inteligencia',
    etiquetaAtributo: 'Inteligencia',
    danoFallo: 1,
    exito: 'Descifras las runas antiguas y descubres una pista valiosa.',
    fallo: 'El texto es demasiado confuso y una chispa mágica te quema.'
  }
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

function calcularModificador(valorAtributo) {
  return Math.floor((Number(valorAtributo) - 10) / 2);
}

function formatearModificador(modificador) {
  return modificador >= 0 ? `+${modificador}` : String(modificador);
}

function tirarDado(caras) {
  return Math.floor(Math.random() * caras) + 1;
}

function obtenerCD(dificultad) {
  return CD_POR_DIFICULTAD[dificultad] ?? 13;
}

export function renderSelectorSala(contenedor, campanas, onEntrar) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Sala de Juego'),
    crearElemento(
      'p',
      '',
      'Elige una campaña para entrar en la partida con su héroe asignado.'
    )
  );

  contenedor.append(cabecera);

  if (campanas.length === 0) {
    contenedor.append(
      crearElemento('p', 'estado-vacio', 'No hay campañas disponibles para jugar.')
    );
    return;
  }

  const formulario = crearElemento('form', 'formulario-panel');
  formulario.noValidate = true;

  const grupo = crearElemento('div', 'campo-formulario');
  const label = crearElemento('label', '', 'Campaña');
  label.htmlFor = 'sala-selector-campana';

  const select = document.createElement('select');
  select.id = 'sala-selector-campana';
  select.name = 'campanaId';
  select.setAttribute('aria-describedby', 'error-sala-selector-campana');

  const opcionInicial = document.createElement('option');
  opcionInicial.value = '';
  opcionInicial.textContent = 'Selecciona una campaña';
  select.append(opcionInicial);

  campanas.forEach((campana) => {
    const opcion = document.createElement('option');
    opcion.value = String(campana.id);
    opcion.textContent = `${campana.titulo} (${campana.dificultad})`;
    select.append(opcion);
  });

  const error = crearElemento('p', 'mensaje-error');
  error.id = 'error-sala-selector-campana';
  error.setAttribute('aria-live', 'polite');

  grupo.append(label, select, error);

  const acciones = crearElemento('div', 'acciones-formulario');
  const btnEntrar = crearElemento('button', 'btn btn-primario', 'Entrar en la sala');
  btnEntrar.type = 'submit';
  acciones.append(btnEntrar);

  formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!select.value) {
      error.textContent = 'Selecciona una campaña para entrar.';
      select.setAttribute('aria-invalid', 'true');
      select.focus();
      return;
    }
    error.textContent = '';
    select.setAttribute('aria-invalid', 'false');
    onEntrar(select.value);
  });

  formulario.append(grupo, acciones);
  contenedor.append(formulario);
}

export function renderSalaJuego(contenedor, { campana, personaje }) {
  contenedor.replaceChildren();

  const cd = obtenerCD(campana.dificultad);
  let hpActual = Number(personaje.hp);
  let ultimaAccion = campana.ultimaAccion;
  let ocupado = false;

  const enlaceVolver = crearElemento('a', 'btn btn-secundario', '← Cambiar de campaña');
  enlaceVolver.href = '#/sala';

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Sala de Juego'),
    crearElemento(
      'p',
      '',
      `Campaña: ${campana.titulo} · Dificultad ${campana.dificultad} (CD ${cd})`
    )
  );

  const layout = crearElemento('div', 'sala-layout');

  // Panel lateral del personaje
  const panelPersonaje = crearElemento('aside', 'sala-panel-personaje');
  panelPersonaje.setAttribute('aria-label', 'Datos del personaje');

  const datosPersonaje = crearElemento('div');
  datosPersonaje.append(
    crearElemento('h2', '', personaje.nombre),
    crearElemento('p', 'usuario-dato', `${personaje.raza} · ${personaje.clase}`)
  );

  const metaPersonaje = crearElemento('div', 'card-meta');
  const badgeNivel = crearElemento('span', 'badge', `Nivel ${personaje.nivel}`);
  const badgeHp = crearElemento('span', 'badge badge-secundario', `${hpActual} HP`);
  metaPersonaje.append(badgeNivel, badgeHp);

  const listaAtributos = crearElemento('dl', 'sala-atributos');
  ATRIBUTOS.forEach(({ clave, etiqueta }) => {
    const valor = personaje.atributos?.[clave] ?? 10;
    const modificador = calcularModificador(valor);
    const item = crearElemento('div');
    item.append(
      crearElemento('dt', '', etiqueta),
      crearElemento('dd', '', `${valor} (${formatearModificador(modificador)})`)
    );
    listaAtributos.append(item);
  });

  panelPersonaje.append(datosPersonaje, metaPersonaje, listaAtributos);

  // Panel central de narración
  const principal = crearElemento('div', 'sala-principal');

  const narracion = crearElemento('section', 'sala-narracion');
  narracion.setAttribute('aria-label', 'Narración de la partida');
  narracion.append(
    crearElemento('h2', '', 'Narración'),
    crearElemento('p', 'sala-sinopsis', campana.sinopsis)
  );

  const cajaUltimaAccion = crearElemento('div', 'caja-accion');
  cajaUltimaAccion.append(crearElemento('strong', '', 'Última acción registrada:'));
  const textoUltimaAccion = crearElemento('p', '', ultimaAccion);
  cajaUltimaAccion.append(textoUltimaAccion);

  const avisoCaido = crearElemento(
    'div',
    'sala-aviso-caido',
    'Tu personaje ha caído. Solo puedes descansar para recuperar vida y seguir jugando.'
  );
  avisoCaido.setAttribute('role', 'alert');
  avisoCaido.hidden = true;

  const historial = crearElemento('ol', 'sala-historial');
  historial.setAttribute('aria-live', 'polite');
  historial.setAttribute('aria-label', 'Historial de tiradas y decisiones');

  narracion.append(cajaUltimaAccion, avisoCaido, historial);

  const avisoError = crearElemento('div', 'mensaje-error-general');
  avisoError.setAttribute('role', 'alert');
  avisoError.hidden = true;

  // Controles: decisiones y dados
  const controles = crearElemento('div', 'sala-controles');

  const grupoDecisiones = crearElemento('div', 'sala-grupo');
  grupoDecisiones.append(crearElemento('h3', '', 'Decisiones'));

  const botonesDecision = [];
  DECISIONES.forEach((decision) => {
    const modificador = calcularModificador(personaje.atributos?.[decision.atributo] ?? 10);
    const boton = crearElemento(
      'button',
      'btn btn-primario btn-pequeno',
      `${decision.etiqueta} (${decision.etiquetaAtributo} ${formatearModificador(modificador)})`
    );
    boton.type = 'button';
    boton.dataset.decision = decision.id;
    boton.addEventListener('click', () => {
      ejecutarDecision(decision);
    });
    botonesDecision.push(boton);
    grupoDecisiones.append(boton);
  });

  const btnDescansar = crearElemento(
    'button',
    'btn btn-secundario btn-pequeno',
    'Descansar'
  );
  btnDescansar.type = 'button';
  btnDescansar.dataset.decision = 'descansar';
  btnDescansar.addEventListener('click', () => {
    ejecutarDescanso();
  });
  grupoDecisiones.append(btnDescansar);

  const grupoDados = crearElemento('div', 'sala-grupo sala-dados');
  grupoDados.append(crearElemento('h3', '', 'Dados'));

  const botonesDados = [];
  DADOS.forEach((caras) => {
    const boton = crearElemento('button', 'btn btn-secundario btn-pequeno', `d${caras}`);
    boton.type = 'button';
    boton.setAttribute('aria-label', `Tirar un dado de ${caras} caras`);
    boton.addEventListener('click', () => {
      tirarDadoLibre(caras);
    });
    botonesDados.push(boton);
    grupoDados.append(boton);
  });

  controles.append(grupoDecisiones, grupoDados);
  principal.append(narracion, avisoError, controles);
  layout.append(panelPersonaje, principal);

  contenedor.append(cabecera, enlaceVolver, layout);

  function actualizarBotones() {
    botonesDecision.forEach((boton) => {
      boton.disabled = ocupado || hpActual <= 0;
    });
    btnDescansar.disabled = ocupado;
    botonesDados.forEach((boton) => {
      boton.disabled = ocupado;
    });
  }

  function actualizarVida() {
    badgeHp.textContent = `${hpActual} HP`;
    badgeHp.classList.toggle('badge-peligro', hpActual <= 0);
    avisoCaido.hidden = hpActual > 0;
  }

  function agregarEntrada(texto, tipo) {
    const entrada = crearElemento('li', `entrada-historial entrada-${tipo}`, texto);
    historial.append(entrada);
  }

  async function guardarCambios(nuevoHp, linea) {
    await Promise.all([
      actualizar('personajes', personaje.id, { hp: nuevoHp }),
      actualizar('campanas', campana.id, { ultimaAccion: linea })
    ]);
  }

  async function aplicarCambios(nuevoHp, linea, tipo) {
    hpActual = nuevoHp;
    ultimaAccion = linea;
    textoUltimaAccion.textContent = ultimaAccion;
    agregarEntrada(linea, tipo);
    actualizarVida();
    ocupado = false;
    actualizarBotones();
  }

  function mostrarErrorGuardado() {
    ocupado = false;
    actualizarBotones();
    avisoError.textContent =
      'No se pudo guardar la decisión en el servidor. Comprueba que la API esté activa e inténtalo de nuevo.';
    avisoError.hidden = false;
  }

  async function ejecutarDecision(decision) {
    if (ocupado || hpActual <= 0) {
      return;
    }

    ocupado = true;
    avisoError.hidden = true;
    avisoError.textContent = '';
    actualizarBotones();

    const modificador = calcularModificador(personaje.atributos?.[decision.atributo] ?? 10);
    const tirada = tirarDado(20);
    const total = tirada + modificador;
    const exito = total >= cd;

    let nuevoHp = hpActual;
    let resultado;
    if (exito) {
      resultado = decision.exito;
    } else {
      nuevoHp = Math.max(0, hpActual - decision.danoFallo);
      resultado = `${decision.fallo} Pierdes ${decision.danoFallo} puntos de vida.`;
    }

    const signo = modificador >= 0 ? '+' : '-';
    const linea =
      `${decision.etiqueta} (${decision.etiquetaAtributo} ${formatearModificador(modificador)}): ` +
      `1d20 = ${tirada} ${signo} ${Math.abs(modificador)} = ${total} contra CD ${cd} → ` +
      `${exito ? 'Éxito' : 'Fallo'}. ${resultado}`;

    try {
      await guardarCambios(nuevoHp, linea);
    } catch {
      mostrarErrorGuardado();
      return;
    }

    aplicarCambios(nuevoHp, linea, exito ? 'exito' : 'fallo');
  }

  async function ejecutarDescanso() {
    if (ocupado) {
      return;
    }

    ocupado = true;
    avisoError.hidden = true;
    avisoError.textContent = '';
    actualizarBotones();

    const tirada = tirarDado(6);
    const curacion = tirada + Number(personaje.nivel);
    const nuevoHp = Math.min(999, hpActual + curacion);
    const recuperados = nuevoHp - hpActual;
    const linea =
      `Descansar: 1d6 = ${tirada} + nivel ${personaje.nivel} → recuperas ${recuperados} puntos de vida ` +
      `(HP ${hpActual} → ${nuevoHp}).`;

    try {
      await guardarCambios(nuevoHp, linea);
    } catch {
      mostrarErrorGuardado();
      return;
    }

    aplicarCambios(nuevoHp, linea, 'exito');
  }

  function tirarDadoLibre(caras) {
    if (ocupado) {
      return;
    }
    const resultado = tirarDado(caras);
    agregarEntrada(`Tirada libre de d${caras}: ${resultado}.`, 'dado');
  }

  agregarEntrada(
    `Comienza la partida de «${campana.titulo}» con ${personaje.nombre}.`,
    'sistema'
  );
  actualizarVida();
  actualizarBotones();
}

export function renderSalaNoEncontrada(contenedor) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Campaña no encontrada'),
    crearElemento(
      'p',
      '',
      'No existe ninguna campaña con ese identificador. Vuelve a la sala para elegir otra.'
    )
  );

  const enlaceVolver = crearElemento('a', 'btn btn-secundario', '← Volver a la Sala de Juego');
  enlaceVolver.href = '#/sala';

  contenedor.append(cabecera, enlaceVolver);
}
