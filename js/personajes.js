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

const EMBLEMAS_CLASE = {
  'Guerrero': '⚔️',
  'Mago': '🔮',
  'Pícaro': '🗡️',
  'Clérigo': '✨',
  'Brujo': '🔥',
  'Druida': '🌿',
  'Paladín': '🛡️',
  'Bárbaro': '🪓',
  'Explorador': '🏹',
  'Bardo': '🎵'
};

const ATRIBUTOS = [
  { clave: 'fuerza', etiqueta: 'Fuerza' },
  { clave: 'destreza', etiqueta: 'Destreza' },
  { clave: 'constitucion', etiqueta: 'Constitución' },
  { clave: 'inteligencia', etiqueta: 'Inteligencia' },
  { clave: 'sabiduria', etiqueta: 'Sabiduría' },
  { clave: 'carisma', etiqueta: 'Carisma' }
];

function crearEmblema(clasePersonaje, grande = false) {
  const emblema = crearElemento(
    'span',
    grande ? 'emblema-clase emblema-clase-grande' : 'emblema-clase',
    EMBLEMAS_CLASE[clasePersonaje] || '🎲'
  );
  emblema.setAttribute('aria-hidden', 'true');
  return emblema;
}

function crearEnlaceVolver() {
  const enlace = crearElemento('a', 'btn btn-secundario', '← Volver a Mis Personajes');
  enlace.href = '#/personajes';
  return enlace;
}

export function renderGaleriaPersonajes(contenedor, personajes) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Mis Personajes'),
    crearElemento(
      'p',
      '',
      'Explora los héroes disponibles y abre su ficha para consultar sus atributos.'
    )
  );

  contenedor.append(cabecera);

  if (personajes.length === 0) {
    contenedor.append(
      crearElemento('p', 'estado-vacio', 'Todavía no hay personajes disponibles.')
    );
    return;
  }

  const grid = crearElemento('section', 'grid-personajes');

  personajes.forEach((personaje) => {
    const tarjeta = crearElemento('article', 'card');

    const cabeceraTarjeta = crearElemento('div', 'personaje-cabecera');
    const datosNombre = crearElemento('div');
    datosNombre.append(
      crearElemento('h2', '', personaje.nombre),
      crearElemento('p', 'usuario-dato', `${personaje.raza} · ${personaje.clase}`)
    );
    cabeceraTarjeta.append(crearEmblema(personaje.clase), datosNombre);

    const meta = crearElemento('div', 'card-meta');
    meta.append(
      crearElemento('span', 'badge', `Nivel ${personaje.nivel}`),
      crearElemento('span', 'badge badge-secundario', `${personaje.hp} HP`)
    );

    const enlace = crearElemento('a', 'btn btn-primario', 'Ver ficha');
    enlace.href = `#/personajes/${encodeURIComponent(personaje.id)}`;

    tarjeta.append(cabeceraTarjeta, meta, enlace);
    grid.append(tarjeta);
  });

  contenedor.append(grid);
}

export function renderDetallePersonaje(contenedor, personaje) {
  contenedor.replaceChildren();

  const panel = crearElemento('article', 'detalle-panel');

  const cabecera = crearElemento('div', 'personaje-cabecera');
  const datosNombre = crearElemento('div');
  const meta = crearElemento('div', 'card-meta');
  meta.append(
    crearElemento('span', 'badge', personaje.clase),
    crearElemento('span', 'badge badge-secundario', personaje.raza)
  );
  datosNombre.append(meta, crearElemento('h1', '', personaje.nombre));
  cabecera.append(crearEmblema(personaje.clase, true), datosNombre);

  const bloqueDatos = crearElemento('div', 'detalle-datos');
  [
    ['Nivel', personaje.nivel],
    ['Puntos de vida', personaje.hp],
    ['Raza', personaje.raza],
    ['Clase', personaje.clase]
  ].forEach(([titulo, valor]) => {
    const bloque = crearElemento('div');
    bloque.append(
      crearElemento('strong', '', titulo),
      crearElemento('p', '', String(valor))
    );
    bloqueDatos.append(bloque);
  });

  const tituloAtributos = crearElemento('h2', '', 'Atributos');
  const listaAtributos = crearElemento('dl', 'grid-atributos');

  ATRIBUTOS.forEach(({ clave, etiqueta }) => {
    const item = crearElemento('div', 'atributo-item');
    const valor = personaje.atributos?.[clave] ?? '—';
    item.append(
      crearElemento('dt', '', etiqueta),
      crearElemento('dd', '', String(valor))
    );
    listaAtributos.append(item);
  });

  panel.append(cabecera, bloqueDatos, tituloAtributos, listaAtributos);
  contenedor.append(crearEnlaceVolver(), panel);
}

export function renderPersonajeNoEncontrado(contenedor) {
  contenedor.replaceChildren();

  const cabecera = crearElemento('div', 'cabecera-seccion');
  cabecera.append(
    crearElemento('h1', '', 'Personaje no encontrado'),
    crearElemento(
      'p',
      '',
      'No existe ningún personaje con ese identificador. Vuelve a la galería para elegir otro.'
    )
  );

  contenedor.append(cabecera, crearEnlaceVolver());
}
