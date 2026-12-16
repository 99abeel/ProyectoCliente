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

function crearDatoDetalle(titulo, valor) {
  const bloque = document.createElement('div');
  bloque.append(
    crearElemento('strong', '', titulo),
    crearElemento('p', '', valor)
  );
  return bloque;
}

const OPCIONES_ORDEN = [
  { valor: '', etiqueta: 'Sin orden' },
  { valor: 'titulo:asc', etiqueta: 'Título (A → Z)' },
  { valor: 'titulo:desc', etiqueta: 'Título (Z → A)' },
  { valor: 'duracionEstimada:asc', etiqueta: 'Duración (menor a mayor)' },
  { valor: 'duracionEstimada:desc', etiqueta: 'Duración (mayor a menor)' }
];

export function renderVistaCampanas(
  contenedor,
  { textoInicial = '', dificultadInicial = 'Todas', ordenInicial = '', onCambiarFiltros }
) {
  contenedor.replaceChildren();

  let texto = textoInicial;
  let dificultad = dificultadInicial;
  let orden = ordenInicial;

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Campañas disponibles'),
    crearElemento('p', '', 'Busca, filtra por dificultad u ordena las aventuras disponibles.')
  );

  const barraFiltros = crearElemento('div', 'barra-filtros');

  const filaControles = crearElemento('div', 'fila-busqueda');

  const inputBuscar = document.createElement('input');
  inputBuscar.type = 'search';
  inputBuscar.className = 'buscador-input';
  inputBuscar.placeholder = 'Buscar campaña por título, ambientación, sinopsis...';
  inputBuscar.setAttribute('aria-label', 'Buscar campañas');
  inputBuscar.value = texto;

  const selectOrden = document.createElement('select');
  selectOrden.className = 'orden-select';
  selectOrden.setAttribute('aria-label', 'Ordenar campañas');
  OPCIONES_ORDEN.forEach((op) => {
    const opcion = document.createElement('option');
    opcion.value = op.valor;
    opcion.textContent = op.etiqueta;
    if (op.valor === orden) {
      opcion.selected = true;
    }
    selectOrden.append(opcion);
  });

  filaControles.append(inputBuscar, selectOrden);

  const botonesFiltro = crearElemento('div', 'acciones-formulario');
  const botonesDificultad = [];

  function actualizarBotonesActivos() {
    botonesDificultad.forEach((boton) => {
      const activo = boton.dataset.dificultad === dificultad;
      boton.className = activo
        ? 'btn btn-primario btn-pequeno'
        : 'btn btn-secundario btn-pequeno';
    });
  }

  ['Todas', 'Fácil', 'Media', 'Difícil'].forEach((nivel) => {
    const boton = crearElemento('button', 'btn btn-secundario btn-pequeno', nivel);
    boton.type = 'button';
    boton.dataset.dificultad = nivel;
    boton.addEventListener('click', () => {
      dificultad = nivel;
      actualizarBotonesActivos();
      onCambiarFiltros({ texto, dificultad, orden });
    });
    botonesDificultad.push(boton);
    botonesFiltro.append(boton);
  });

  actualizarBotonesActivos();

  inputBuscar.addEventListener('input', () => {
    texto = inputBuscar.value.trim();
    onCambiarFiltros({ texto, dificultad, orden });
  });

  selectOrden.addEventListener('change', () => {
    orden = selectOrden.value;
    onCambiarFiltros({ texto, dificultad, orden });
  });

  barraFiltros.append(filaControles, botonesFiltro);

  const zonaResultados = crearElemento('div', 'resultados-campanas');

  contenedor.append(cabecera, barraFiltros, zonaResultados);
  return zonaResultados;
}

export function renderTarjetasCampanas(contenedor, campanas, onVerDetalle) {
  contenedor.replaceChildren();

  if (campanas.length === 0) {
    const vacio = crearElemento(
      'p',
      'estado-vacio',
      'No se encontraron campañas con esos criterios de búsqueda.'
    );
    contenedor.append(vacio);
    return;
  }

  const grid = crearElemento('section', 'grid-campanas');

  campanas.forEach((campana) => {
    const tarjeta = crearElemento('article', 'card');

    const meta = crearElemento('div', 'card-meta');
    meta.append(
      crearElemento('span', 'badge', campana.dificultad),
      crearElemento('span', 'badge badge-secundario', campana.estado)
    );

    const titulo = crearElemento('h2', '', campana.titulo);
    const duracion = crearElemento('p', 'usuario-dato', `Duración: ${campana.duracionEstimada}`);

    const boton = crearElemento('button', 'btn btn-primario', 'Ver detalle');
    boton.addEventListener('click', () => {
      onVerDetalle(campana.id);
    });

    tarjeta.append(meta, titulo, duracion, boton);
    grid.append(tarjeta);
  });

  contenedor.append(grid);
}


export function renderDetalle(contenedor, campana, personaje, onVolver, campanas = []) {
  contenedor.replaceChildren();

  const btnVolver = crearElemento('button', 'btn btn-secundario', '← Volver al listado');
  btnVolver.addEventListener('click', () => {
    onVolver();
  });

  const acciones = crearElemento('div', 'acciones-formulario detalle-acciones');
  const enlaceJugar = crearElemento('a', 'btn btn-primario', 'Jugar');
  enlaceJugar.href = `#/sala/${encodeURIComponent(campana.id)}`;
  acciones.append(btnVolver, enlaceJugar);

  const panel = crearElemento('article', 'detalle-panel');

  const meta = crearElemento('div', 'card-meta');
  meta.append(
    crearElemento('span', 'badge', campana.dificultad),
    crearElemento('span', 'badge badge-secundario', campana.estado),
    crearElemento('span', 'badge', campana.ambientacion)
  );

  const titulo = crearElemento('h1', '', campana.titulo);
  const sinopsis = crearElemento('p', '', campana.sinopsis);

  const textoPersonaje = personaje
    ? `${personaje.nombre} (${personaje.raza} ${personaje.clase} · Nivel ${personaje.nivel})`
    : 'Sin personaje asignado';

  const bloqueDatos = crearElemento('div', 'detalle-datos');
  bloqueDatos.append(
    crearDatoDetalle('Nivel recomendado', campana.nivelRecomendado),
    crearDatoDetalle('Duración estimada', campana.duracionEstimada),
    crearDatoDetalle('Personaje asignado', textoPersonaje)
  );

  const cajaAccion = crearElemento('div', 'caja-accion');
  cajaAccion.append(
    crearElemento('strong', '', 'Última acción registrada:'),
    crearElemento('p', '', campana.ultimaAccion)
  );

  const otrasAventuras = campanas.filter(
    (c) => c.personajeId === campana.personajeId && c.id !== campana.id
  );

  const bloqueOtras = crearElemento('div', 'caja-accion');
  bloqueOtras.append(crearElemento('strong', '', 'Otras aventuras de este personaje:'));

  if (otrasAventuras.length === 0) {
    bloqueOtras.append(crearElemento('p', '', 'Este personaje no tiene otras aventuras'));
  } else {
    const lista = document.createElement('ul');
    otrasAventuras.forEach((otra) => {
      lista.append(crearElemento('li', '', `${otra.titulo}, ${otra.dificultad} - ${otra.estado}`));
    });
    bloqueOtras.append(lista);
  }


  panel.append(meta, titulo, sinopsis, bloqueDatos, cajaAccion, bloqueOtras);
  contenedor.append(acciones, panel);
}

export function renderCargando(contenedor, mensaje = 'Cargando datos...') {
  contenedor.replaceChildren();

  const caja = crearElemento('div', 'estado-cargando', mensaje);
  caja.setAttribute('role', 'status');
  caja.setAttribute('aria-live', 'polite');

  contenedor.append(caja);
}

export function renderError(contenedor, mensaje, onReintentar = null) {
  contenedor.replaceChildren();

  const caja = crearElemento('div', 'mensaje-error-general');
  caja.setAttribute('role', 'alert');

  caja.append(crearElemento('p', '', mensaje));

  if (onReintentar) {
    const btnReintentar = crearElemento('button', 'btn btn-secundario btn-pequeno', 'Reintentar');
    btnReintentar.type = 'button';
    btnReintentar.addEventListener('click', () => {
      onReintentar();
    });
    caja.append(btnReintentar);
  }

  contenedor.append(caja);
}

export function renderAyuda(contenedor, textoAyuda) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Ayuda y guía rápida'),
    crearElemento('p', '', 'Contenido cargado dinámicamente desde el fichero ayuda.txt.')
  );

  const panel = crearElemento('article', 'detalle-panel');
  const contenido = crearElemento('pre', 'texto-ayuda', textoAyuda);
  panel.append(contenido);

  contenedor.append(cabecera, panel);
}

export function renderEnConstruccion(contenedor, titulo, descripcion) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', titulo),
    crearElemento('p', '', descripcion)
  );

  contenedor.append(cabecera);
}

export function renderNoEncontrada(contenedor, onVolver) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Página no encontrada'),
    crearElemento('p', '', 'La ruta que buscas no existe o ha cambiado de sitio.')
  );

  const btnVolver = crearElemento('button', 'btn btn-primario', 'Volver a Campañas');
  btnVolver.type = 'button';
  btnVolver.addEventListener('click', () => {
    onVolver();
  });

  contenedor.append(cabecera, btnVolver);
}