const URL_API = 'http://localhost:3000';
const CLAVE_ULTIMO_CONTACTO = 'dnd_ultimo_contacto';

export async function obtenerTodos(coleccion, parametros = null) {
  const consulta = parametros && parametros.toString() ? `?${parametros.toString()}` : '';
  const respuesta = await fetch(`${URL_API}/${coleccion}${consulta}`, {
    method: 'GET'
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al obtener ${coleccion}.`);
  }

  return respuesta.json();
}

export async function obtenerPorId(coleccion, id) {
  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: 'GET'
  });

  if (!respuesta.ok) {
    const error = new Error(`Error ${respuesta.status} al obtener el registro ${id} de ${coleccion}.`);
    error.status = respuesta.status;
    throw error;
  }

  return respuesta.json();
}

export async function crear(coleccion, dato) {
  const respuesta = await fetch(`${URL_API}/${coleccion}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato)
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al crear en ${coleccion}.`);
  }

  return respuesta.json();
}

export async function actualizar(coleccion, id, dato) {
  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato)
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al actualizar el registro ${id} en ${coleccion}.`);
  }

  return respuesta.json();
}

export async function borrar(coleccion, id) {
  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: 'DELETE'
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al borrar el registro ${id} en ${coleccion}.`);
  }

  return true;
}

export async function obtenerTexto(ruta) {
  const respuesta = await fetch(ruta, {
    method: 'GET'
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al cargar ${ruta}.`);
  }

  return respuesta.text();
}

export function guardarUltimoContacto({ nombre, email }) {
  localStorage.setItem(CLAVE_ULTIMO_CONTACTO, JSON.stringify({ nombre, email }));
}

export function obtenerUltimoContacto() {
  const texto = localStorage.getItem(CLAVE_ULTIMO_CONTACTO);
  if (!texto) {
    return null;
  }
  return JSON.parse(texto);
}
