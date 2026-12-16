# D&D

## Cómo poner en marcha el proyecto

1. Instala las dependencias (incluye `json-server` y `eslint`):
   ```bash
   npm install
   ```
2. En una terminal, arranca la API falsa (`http://localhost:3000`):
   ```bash
   npm run api
   ```
3. En otra terminal (o con la extensión **Live Server** de VS Code), abre `index.html`.
   *(El proyecto incluye `.vscode/settings.json` para que Live Server ignore `db.json` y no recargue la página al guardar datos.)*

---

## Parte 1 · Planificación

### 1. Backlog del Proyecto

Tareas del proyecto divididas por prioridad y ordenadas según el hito en el que se van a desarrollar:

| Estado | Prioridad | ID | Funcionalidad | ¿Qué hay que hacer? | Hito |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [x] | **1 (Alta)** | `US-01` | Estructura base y menú | Montar las carpetas (`css/`, `js/`), configurar ESLint y hacer la barra de navegación con enlaces a todas las vistas. | Hito 1 |
| [x] | **2 (Alta)** | `US-02` | Datos iniciales (`datos.js`) | Crear y exportar los arrays de objetos para **Campañas** y **Personajes** (mínimo 10 registros relacionados entre sí). | Hito 1 |
| [x] | **3 (Alta)** | `US-03` | Listado de campañas | Pintar dinámicamente en el DOM las tarjetas de las campañas usando los datos de `datos.js`. | Hito 1 |
| [x] | **4 (Alta)** | `US-04` | Detalle de campaña | Al hacer clic en una campaña, abrir su ficha con la sinopsis, nivel recomendado, dificultad, estado y personaje asignado. | Hito 1 |
| [x] | **5 (Alta)** | `US-05` | Capa de datos y validaciones | Crear `almacen.js` (CRUD en `localStorage`) y `validacion.js` con las funciones de validación reutilizables. | Hito 2 |
| [x] | **6 (Alta)** | `US-06` | Registro y vista «Usuarios» | Formulario de registro con validación en tiempo real, guardado sin contraseña y vista «Usuarios» con edición y borrado. | Hito 2 |
| [x] | **7 (Alta)** | `US-07` | Contacto y vista «Mensajes enviados» | Formulario de contacto adaptado a la app, validación cruzada de teléfono/llamada, recordar último nombre y correo en `localStorage` y vista «Mensajes enviados» con borrado. | Hito 2 |
| [x] | **8 (Alta)** | `US-08` | API REST con `json-server` y asincronía | Montar `db.json`, reescribir `almacen.js` con `fetch` + `async/await`, añadir estados visibles (cargando, vacío, error) y cargar `ayuda.txt` con `response.text()`. | Hito 3 |
| [x] | **9 (Alta)** | `US-09` | Búsqueda, filtro y ordenación | Combinar buscador por texto, filtro por dificultad y ordenación en Campañas resolviéndolo en el servidor con `URLSearchParams`. | Hito 3 |
| [x] | **10 (Alta)** | `US-10` | Inicio de sesión simulado | Formulario de acceso sin contraseña contra `json-server`, sesión en `sessionStorage`, cabecera dinámica y acciones condicionadas a iniciar sesión. | Hito 3 |
| [x] | **11 (Alta)** | `US-11` | Enrutador SPA y rutas protegidas | Crear `js/router.js` con rutas hash, parámetros `:id`, protección por sesión y destino pendiente en `sessionStorage`. | Hito 4 |
| [x] | **12 (Alta)** | `US-12` | Galería y ficha de personajes | Mostrar la galería de personajes en `#/personajes` y su ficha recargable en `#/personajes/:id`. | Hito 4 |
| [x] | **13 (Alta)** | `US-13` | Crear personaje o campaña | Implementar `#/crear` con pestañas accesibles, validación en tiempo real y guardado en `json-server` con redirección a la ficha creada. | Hito 4 |
| [x] | **14 (Alta)** | `US-14` | Sala de Juego con dados y persistencia | Añadir `#/sala` y `#/sala/:id` con panel del personaje, narración, decisiones, dados virtuales y guardado de HP y última acción. | Hito 4 |

---

### 2. Mapa de Pantallas

La aplicación funciona como una **SPA con rutas hash** (`#/...`) a partir de un único `index.html`. Estas son las pantallas principales a las que se entra desde el menú superior:

1. **Campañas (`#/campanas` y `#/campanas/:id`)**
   - **Para qué sirve:** Ver el listado de aventuras y consultar la ficha de cada una antes o mientras se juega.
   - **Qué se ve:** Tarjetas con título, ambientación, nivel recomendado, estado y botón para entrar; en el detalle, título completo, sinopsis, dificultad, duración aproximada, personaje asignado, última acción y botón «Jugar».

2. **Mis Personajes (`#/personajes` y `#/personajes/:id`)**
   - **Para qué sirve:** Ver y consultar tus personajes jugables.
   - **Qué se ve:** Galería con el icono de clase, nombre, raza (Elfo, Enano, Humano, Tiefling...), clase (Guerrero, Mago, Pícaro, Clérigo...), nivel y puntos de vida (HP), más su vista de detalle con los 6 atributos base.

3. **Nueva Aventura (`#/crear`, requiere sesión)**
   - **Para qué sirve:** Añadir nuevos personajes o campañas al sistema.
   - **Qué se ve:** Dos pestañas con validación en tiempo real para crear un personaje desde cero o montar una campaña nueva asignándole un héroe.

4. **Sala de Juego (`#/sala` y `#/sala/:id`)**
   - **Para qué sirve:** Es donde se juega la partida en solitario.
   - **Qué se ve:** Un panel lateral con los datos del personaje activo (vida, clase, modificadores), un panel central con la narración y el historial de la sesión, y una barra inferior con botones de decisión y los dados virtuales.

5. **Gestión, cuenta y ayuda (`#/usuarios`, `#/usuarios/:id/editar`, `#/mensajes`, `#/contacto`, `#/registro`, `#/login`, `#/ayuda`)**
   - **Para qué sirve:** Registrarse e iniciar sesión, gestionar usuarios y mensajes (con sesión iniciada), enviar consultas y leer la guía rápida.

---

## Hito 2 · Formularios, validación y persistencia en `localStorage`

### 1. Mapa de validación

#### Formulario de registro (`js/registro.js`)

| Campo | Regla | Mensaje de error |
| :--- | :--- | :--- |
| **Nombre de usuario** | Obligatorio. Entre 3 y 20 caracteres (leídos de `minlength` y `maxlength`). | `El nombre de usuario es obligatorio.` / `Debe tener entre 3 y 20 caracteres.` |
| **Correo electrónico** | Obligatorio. Formato válido mediante expresión regular (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`). | `El correo electrónico es obligatorio.` / `Introduce un correo electrónico válido (ejemplo@correo.com).` |
| **Contraseña** | Obligatoria al crear (opcional al editar si se deja vacía). Mínimo 8 caracteres, al menos una mayúscula y un número. | `La contraseña es obligatoria.` / `La contraseña debe tener al menos 8 caracteres.` / `La contraseña debe incluir al menos una letra mayúscula.` / `La contraseña debe incluir al menos un número.` |
| **Repetir contraseña** | Obligatoria si se introduce contraseña. Debe coincidir exactamente con la contraseña. | `Debes repetir la contraseña.` / `Las contraseñas no coinciden.` |
| **Fecha de nacimiento** | Obligatoria. Fecha válida, no puede ser futura y edad mínima de 14 años. | `La fecha de nacimiento es obligatoria.` / `La fecha introducida no es válida.` / `La fecha de nacimiento no puede ser futura.` / `Debes tener al menos 14 años para registrarte.` |
| **Aceptar condiciones** | Casilla obligatoria marcada (`true`). | `Debes aceptar las condiciones de uso.` |

#### Formulario de contacto (`js/contacto.js`)

| Campo | Regla | Mensaje de error |
| :--- | :--- | :--- |
| **Nombre** | Obligatorio. Entre 2 y 50 caracteres (leídos de `minlength` y `maxlength`). | `El nombre es obligatorio.` / `Debe tener entre 2 y 50 caracteres.` |
| **Correo electrónico** | Obligatorio. Formato válido mediante expresión regular (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`). | `El correo electrónico es obligatorio.` / `Introduce un correo electrónico válido (ejemplo@correo.com).` |
| **Teléfono** | Opcional, pero pasa a ser obligatorio si se marca «Prefiero que me llaméis». Si se rellena, debe ser un teléfono español de 9 dígitos empezando por 6, 7, 8 o 9 (`/^[6789]\d{8}$/`). | `El teléfono es obligatorio si prefieres que te llamemos.` / `Introduce un teléfono español válido de 9 dígitos (empezando por 6, 7, 8 o 9).` |
| **Motivo de contacto** | Obligatorio elegir una de las opciones del desplegable. | `Selecciona un motivo de contacto.` |
| **Mensaje** | Obligatorio. Entre 10 y 500 caracteres (leídos de `minlength` y `maxlength`). | `El mensaje es obligatorio.` / `El mensaje debe tener entre 10 y 500 caracteres.` |

### 2. Qué he hecho
- He montado la capa de datos en `js/almacen.js` para centralizar todo el CRUD (`obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar`) con `localStorage`, además de guardar y recuperar el último nombre y correo del formulario de contacto.
- He creado `js/validacion.js` con todas las funciones de validación separadas para usarlas en los dos formularios.
- He implementado el **Formulario de registro** (`js/registro.js`) con validación en `blur`, `input` y `submit`, atributos `aria-invalid` y `aria-describedby`, foco automático al primer error y guardado sin la contraseña. El mismo formulario sirve tanto para registrar como para editar un usuario.
- He creado la vista **Usuarios** (`js/usuarios.js`) para listar los usuarios guardados, con botones de **Editar** y **Borrar** (con confirmación `confirm()`) gestionados con delegación de eventos.
- He creado el **Formulario de contacto** (`js/contacto.js`) adaptado a la temática de D&D, con validación cruzada entre la casilla «Prefiero que me llaméis» y el teléfono, y la vista **Mensajes enviados** (`js/mensajes.js`) para ver y borrar los mensajes guardados.
- He conectado todas las vistas en `js/main.js`, añadido los estilos en `css/styles.css` y comprobado que `npx eslint js/` no dé errores.

### 3. Qué falta
- Quedan para los próximos hitos las partes de gestión propia del juego: la galería y detalle de personajes, la creación de personajes/campañas y la sala de juego interactiva con tiradas de dados.

### 4. Qué me ha costado más
- Lo que más me ha costado de este hito ha sido trabajar con `localStorage`, porque nunca lo había usado antes. Al principio me liaba un poco con el tema de que solo guarda texto y hay que pasar los arrays y objetos con `JSON.stringify` al guardar y con `JSON.parse` al leerlos, y también con organizar todo dentro de `almacen.js` para que al crear, editar o borrar un usuario o un mensaje los cambios se quedaran guardados de verdad al recargar la página.

---

## Hito 3 · API REST falsa (`json-server`), asincronía e inicio de sesión simulado

### 1. Ventajas e inconvenientes de cargar datos de forma asíncrona
- **Ventajas:** los datos ya no están pegados dentro del código JS (`datos.js`), así que la app se parece mucho más a una web real donde la información vive en un servidor, se puede compartir entre navegadores y se puede buscar, filtrar y ordenar desde el backend.
- **Inconvenientes:** las peticiones tardan un tiempo y pueden fallar si el servidor está apagado o devuelve un error (404, 500...).
- **Qué he tenido que cambiar en mi app:** he pasado a `async/await` las funciones de `almacen.js` y todas las vistas de `main.js`, `registro.js` y `contacto.js`, añadiendo `try/catch` y estados visibles para el usuario («Cargando...», lista vacía y avisos de error sin borrar lo que el usuario estaba escribiendo).

### 2. Por qué `fetch` con `async/await` y no `XMLHttpRequest` ni `.then()`
- `XMLHttpRequest` es más antiguo, usa eventos y hace el código mucho más largo y difícil de leer.
- `fetch` con `.then()` funciona bien, pero cuando encadenas varias cosas (comprobar `respuesta.ok`, leer `respuesta.json()` y manejar errores) se llena de bloques anidados.
- Con `async/await` el código se lee casi igual que si fuera síncrono y los errores se capturan de forma clara con `try/catch`. Un ejemplo de mi `js/almacen.js`:

```js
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
```

### 3. Qué protege y qué no el inicio de sesión simulado
- **Qué hace:** comprueba contra `json-server` que existe un usuario con ese nombre y correo, guarda la sesión en `sessionStorage`, muestra el nombre en la cabecera con el botón «Cerrar sesión» y oculta los botones de editar/borrar en Usuarios y Mensajes si no has entrado.
- **Qué NO protege:** ocultar botones en el navegador no da seguridad real, porque cualquiera puede abrir DevTools, cambiar `sessionStorage` o hacer un `DELETE` directo a `http://localhost:3000/usuarios/1` sin pasar por la web.
- **Qué haría falta en una app real:** contraseñas guardadas con hash en el servidor (nunca en claro), autenticación en el backend con tokens o cookies `HttpOnly` y comprobación de permisos en el servidor en cada petición.

### 4. Una petición real de mi app comparada con el fichero de texto
- **Petición JSON de búsqueda/filtro/ordenación:**
  - **URL:** `GET http://localhost:3000/campanas?q=bosque&dificultad=Media&_sort=titulo&_order=asc` (todos los criterios viajan en la URL mediante `URLSearchParams`).
  - **Cuerpo:** vacío (en un `GET` no hay cuerpo; en cambio, en `POST /usuarios` o `PATCH /usuarios/1` los datos del formulario sí viajan en el cuerpo convertidos con `JSON.stringify` y cabecera `Content-Type: application/json`).
  - **Respuesta:** llega en formato **JSON** y se lee con `respuesta.json()` para obtener un array de objetos de campañas.
- **Comparación con `ayuda.txt`:**
  - **URL:** `GET ./ayuda.txt`, sin parámetros ni cuerpo.
  - **Respuesta:** llega como **texto plano** (`text/plain`), así que en `almacen.js` se lee con `respuesta.text()` en lugar de `respuesta.json()` y se muestra tal cual en la pestaña Ayuda.

---

## Hito 4 · SPA con rutas hash, vistas nuevas y Sala de Juego

### 1. Resumen de la SPA

- La aplicación pasa a tener una **única entrada `index.html`** que carga `js/main.js` como módulo. Al navegar no se recarga la página: cambia el hash de la URL (`#/...`) y `js/router.js` decide qué vista se pinta en `#app`.
- `Router` registra rutas fijas, rutas con parámetros (`:id`) y una ruta comodín `*` para páginas no encontradas. Antes de ejecutar una ruta protegida comprueba la sesión: si no hay sesión redirige a `#/login` y guarda el destino pendiente en `sessionStorage` para volver a él tras iniciar sesión.
- Los enlaces de navegación son `<a href="#/...">` reales y las acciones que nacen de botones o formularios usan `router.navegar(...)`.
- Cada vista gestiona sus propios estados de carga, vacío y error con botón «Reintentar». Los formularios mantienen la validación accesible y los datos se guardan en `json-server`.
- Las decisiones de diseño del hito están registradas en `DECISIONES.md`.

### 2. Mapa de rutas

| Ruta | Vista | ¿Pide sesión? |
| :--- | :--- | :--- |
| `#/campanas` | Listado de campañas con búsqueda, filtro y ordenación (ruta por defecto) | No |
| `#/campanas/:id` | Detalle de campaña con sinopsis, datos, última acción y botón «Jugar» | No |
| `#/personajes` | Galería de personajes | No |
| `#/personajes/:id` | Ficha de personaje con sus 6 atributos | No |
| `#/crear` | Crear personaje o nueva campaña con pestañas | **Sí** |
| `#/sala` | Selector de campaña para entrar a jugar | No |
| `#/sala/:id` | Sala de Juego con panel del héroe, narración, decisiones y dados | No |
| `#/usuarios` | Listado de usuarios registrados | **Sí** |
| `#/usuarios/:id/editar` | Edición de un usuario | **Sí** |
| `#/mensajes` | Mensajes enviados | **Sí** |
| `#/registro` | Registro de usuario | No |
| `#/contacto` | Formulario de contacto | No |
| `#/ayuda` | Ayuda cargada desde `ayuda.txt` | No |
| `#/login` | Inicio de sesión simulado | No |
| `#/` | Redirige a `#/campanas` | No |
| `*` | Página no encontrada | No |

Las rutas marcadas con **Sí** redirigen a `#/login` cuando no hay sesión iniciada y recuperan el destino pendiente después de entrar.

### 3. Qué he hecho en el Hito 4

- **Enrutador SPA (`js/router.js`)**: rutas hash, parámetros `:id`, protección por sesión, destino pendiente en `sessionStorage` y ruta comodín.
- **Galería y ficha de personajes (`js/personajes.js`)**: tarjetas con emblema de clase, nivel, HP y raza; ficha recargable en `#/personajes/:id` con atributos y estado de personaje no encontrado.
- **Crear personaje o campaña (`js/crear.js`)**: vista `#/crear` con pestañas accesibles, validación en `blur`/`input`/`submit`, foco en el primer error, carga de héroes y ambientaciones, y redirección a la ficha recién creada tras el `POST`.
- **Sala de Juego (`js/sala.js`)**: selector de campaña, panel del personaje con modificadores, narración e historial en memoria, decisiones ligadas a atributos contra CD 10/13/16, dados d4–d20, descanso curativo y aviso de personaje caído. Al decidir se actualizan con `PATCH` el `hp` del personaje y la `ultimaAccion` de la campaña, sin cambiar la pantalla si la API falla.
- **Estilos y accesibilidad (`css/styles.css`)**: pestañas, formularios, galería, ficha y layout responsive de la sala reutilizando las variables y componentes existentes.
