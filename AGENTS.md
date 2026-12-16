# AGENTS.md · ProyectoCliente (D&D)

Aplicación web cliente de temática Dungeons & Dragons desarrollada con HTML, CSS y JavaScript modular en el navegador, apoyada en `json-server` (`db.json`) como API REST falsa y ESLint para el control de calidad.

## Proyecto y estructura

- `index.html`: única entrada HTML de la SPA; carga `js/main.js` y pinta las vistas en `#app` según la ruta hash (`#/...`).
- `js/`: lógica modular en JavaScript (`almacen.js`, `validacion.js`, `registro.js`, `contacto.js`, `usuarios.js`, `mensajes.js`, `filtro.js`, `sesion.js`, `router.js`, `ui.js`, `personajes.js`, `crear.js`, `sala.js`, `main.js`).
- `css/styles.css`: estilos de la interfaz.
- `db.json` y `ayuda.txt`: datos de la API falsa (`json-server` en `http://localhost:3000`) y texto de ayuda.

## Comandos

- Arrancar API falsa: `npm run api`
- Pasar el linter: `npm run lint` (`eslint js/`)
- Abrir la aplicación: abrir `index.html` con Live Server (`.vscode/settings.json` ignora `db.json`).

## Método

Carga y aplica siempre la skill `metodo-dawfs` de `.opencode/skills/metodo-dawfs/SKILL.md`
antes de diseñar, implementar, dividir trabajo en issues o depurar en este proyecto.
Si no puedes cargarla, avisa al estudio y espera a que esté disponible antes de
continuar con esa tarea.

Habla en español, trabaja por trozos con *[PLAN]* aprobado y no edites nada sin él.
Registra en `DECISIONES.md` cada decisión con consecuencias al cerrar su trozo
(entrada breve: fecha, trozo, decisión de la persona y ayuda de la IA), sin esperar
a que nadie te lo recuerde.

## Skills

- Carga `web-design-guidelines` al diseñar o revisar pantallas, formularios, estilos responsive y accesibilidad.
- Carga `security-best-practices` cuando la tarea toque entradas de usuario, validaciones, renderizado en el DOM o sesión.
- Carga `webapp-testing` al verificar recorridos de usuario o reproducir fallos de interfaz en el navegador con una instancia local.
- Carga `gh-fix-ci` solo si se pide diagnosticar un fallo de GitHub Actions en una pull request.

Consulta [.opencode/skills/FUENTES.md](.opencode/skills/FUENTES.md) para ver el origen, la versión y el motivo de cada skill.
