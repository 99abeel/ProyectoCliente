function decodificarSegmento(valor) {
  try {
    return decodeURIComponent(valor);
  } catch {
    return valor;
  }
}

export class Router {
  #rutas = [];
  #obtenerSesion;
  #rutaPorDefecto;
  #rutaLogin;
  #alCambiarRuta;
  #alDenegarAcceso;

  constructor({
    obtenerSesion,
    rutaPorDefecto = '/campanas',
    rutaLogin = '/login',
    alCambiarRuta = null,
    alDenegarAcceso = null
  } = {}) {
    if (typeof obtenerSesion !== 'function') {
      throw new TypeError('Router necesita una función obtenerSesion.');
    }

    this.#obtenerSesion = obtenerSesion;
    this.#rutaPorDefecto = this.#normalizar(rutaPorDefecto);
    this.#rutaLogin = this.#normalizar(rutaLogin);
    this.#alCambiarRuta = alCambiarRuta;
    this.#alDenegarAcceso = alDenegarAcceso;
  }

  registrar(ruta, manejador, { protegida = false } = {}) {
    if (typeof manejador !== 'function') {
      throw new TypeError(`El manejador de la ruta "${ruta}" debe ser una función.`);
    }

    const rutaNormalizada = ruta === '*' ? '*' : this.#normalizar(ruta);
    const segmentos =
      rutaNormalizada === '*' ? [] : rutaNormalizada.split('/').filter(Boolean);

    this.#rutas.push({ ruta: rutaNormalizada, segmentos, manejador, protegida });
    return this;
  }

  iniciar() {
    window.addEventListener('hashchange', () => this.#resolver());
    this.#resolver();
  }

  navegar(ruta) {
    const destino = this.#normalizar(ruta);
    const hashActual = window.location.hash.slice(1);

    if (hashActual && this.#normalizar(hashActual) === destino) {
      this.#resolver();
      return;
    }

    window.location.hash = `#${destino}`;
  }

  #resolver() {
    const ruta = this.#obtenerRutaHash();

    if (ruta === '/') {
      this.navegar(this.#rutaPorDefecto);
      return;
    }

    const coincidencia = this.#buscarRuta(ruta);
    if (!coincidencia) {
      this.#notificarCambio(ruta);
      return;
    }

    const { definicion, params } = coincidencia;

    if (definicion.protegida && !this.#obtenerSesion()) {
      if (this.#alDenegarAcceso) {
        this.#alDenegarAcceso(ruta);
      }
      this.navegar(this.#rutaLogin);
      return;
    }

    this.#notificarCambio(ruta);
    definicion.manejador({ params });
  }

  #obtenerRutaHash() {
    return this.#normalizar(window.location.hash.slice(1));
  }

  #normalizar(ruta) {
    let limpia = String(ruta ?? '').trim();

    if (limpia.startsWith('#')) {
      limpia = limpia.slice(1);
    }
    if (!limpia.startsWith('/')) {
      limpia = `/${limpia}`;
    }

    limpia = limpia.replace(/\/+$/, '');
    return limpia || '/';
  }

  #buscarRuta(ruta) {
    const segmentos = ruta.split('/').filter(Boolean);
    let comodin = null;

    for (const definicion of this.#rutas) {
      if (definicion.ruta === '*') {
        comodin = definicion;
        continue;
      }

      if (definicion.segmentos.length !== segmentos.length) {
        continue;
      }

      const params = {};
      let coincide = true;

      for (let i = 0; i < definicion.segmentos.length; i += 1) {
        const esperado = definicion.segmentos[i];
        const actual = segmentos[i];

        if (esperado.startsWith(':')) {
          params[esperado.slice(1)] = decodificarSegmento(actual);
        } else if (esperado !== actual) {
          coincide = false;
          break;
        }
      }

      if (coincide) {
        return { definicion, params };
      }
    }

    if (comodin) {
      return { definicion: comodin, params: {} };
    }

    return null;
  }

  #notificarCambio(ruta) {
    if (this.#alCambiarRuta) {
      this.#alCambiarRuta(ruta);
    }
  }
}
