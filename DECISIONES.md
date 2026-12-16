# Decisiones del proyecto

Registro breve de las decisiones con consecuencias, en orden cronológico.

## Hito 4 · SPA, rutas y vistas nuevas

2026-12-14 · Hito 4 · Trozo 1 · Enrutador SPA y rutas protegidas
El estudio eligió URLs con hash (#/campanas, #/campanas/101) porque la app se abre con
Live Server y no hay servidor que redirija todas las rutas a index.html; la protección
en el propio router (A1), recibiendo por constructor la función que comprueba la sesión
para no acoplarlo a sesion.js; el destino pendiente en sessionStorage (B2), borrándolo
al consumirlo para que sobreviva a una recarga en el login; y una ruta protegida propia
#/usuarios/:id/editar (C1), dejando #/registro solo para altas y reutilizando el mismo
formulario.
Ayuda de la IA: comparó hash frente a History API con el límite de Live Server, el
acoplamiento del router con la sesión, la pérdida del destino al recargar y el conflicto
de permisos de #/registro al editar.

2026-12-16 · Hito 4 · Trozo 2 · Galería y ficha de personajes
El estudio confirmó dejar #/personajes y #/personajes/:id públicas, como Campañas,
porque los personajes de db.json no tienen usuarioId y son los héroes que ya aparecen
en las campañas, reservando la protección para crear o gestionar datos; y mostrar la
ficha en ruta propia #/personajes/:id, igual que #/campanas/:id, para poder recargarla,
compartirla y volver con el botón atrás aunque implique una petición más a la API.
Ayuda de la IA: comparó acceso público frente a protegido y ruta propia frente a panel
dentro de la galería, con el coste de cada opción.

2026-12-16 · Hito 4 · Trozo 3 · Crear personaje o nueva campaña
El estudio eligió una sola vista #/crear con pestañas «Personaje» y «Campaña», sin rutas
nuevas; redirigir a la ficha del registro recién creado (#/personajes/:id o
#/campanas/:id) para comprobar que se guardó de verdad en json-server; y exigir un héroe
asignado (personajeId obligatorio) en las campañas, con rangos de validación para el
personaje: nombre 3–50, nivel 1–20, HP 1–999 y atributos 1–20.
Ayuda de la IA: comparó pestañas frente a rutas separadas y redirección a la ficha frente
a quedarse en el formulario; revisó los campos y rangos reales de db.json.

2026-12-16 · Hito 4 · Trozo 4 · Sala de Juego con dados
El estudio eligió una sala pública con selector en #/sala y ruta directa #/sala/:id
enlazada desde un botón «Jugar» del detalle de campaña; historial de tiradas en memoria
y PATCH a campanas.ultimaAccion y personajes.hp al decidir, sin aplicar cambios en
pantalla si falla el PATCH; los 6 dados clásicos (d4–d20) con modificadores
floor((atributo - 10) / 2) y decisiones fijas (Explorar, Atacar, Investigar, Descansar)
que tiran 1d20 + modificador contra CD 10/13/16 según la dificultad (Fácil/Media/Difícil);
si el HP llega a 0 el personaje cae y solo queda activo «Descansar».
Ayuda de la IA: comparó ruta directa frente a solo selector, PATCH parcial frente a
colección nueva y decisiones con tirada frente a dados libres; revisó las fórmulas de
modificadores y las CDs.

## Hito 4 · Orientación a objetos en `class Router`

- `class Router` define una clase con constructor que recibe sus dependencias
  (`obtenerSesion`, callbacks y rutas por defecto) mediante un objeto de configuración,
  sin acoplarse a `sesion.js`.
- Los campos y métodos privados (`#rutas`, `#obtenerSesion`, `#resolver`,
  `#buscarRuta`, `#normalizar`...) encapsulan el estado interno; solo `registrar`,
  `iniciar` y `navegar` forman la interfaz pública.
- `this` da acceso al estado de la instancia y `registrar` devuelve `this` para
  encadenar llamadas en `main.js`.
- No se usan herencia ni miembros `static`: la reutilización se hace por composición
  e inyección de dependencias. El resto de módulos usa funciones exportadas.
