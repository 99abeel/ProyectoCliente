# Fuentes de las skills de ProyectoCliente (D&D)

Las carpetas de la tabla corresponden a las skills presentes en el repositorio. La versión indicada procede del `SKILL.md` local.

| Skill | Versión o revisión | Licencia | Por qué la elegimos y cuándo usarla | Fuente |
| --- | --- | --- | --- | --- |
| `metodo-dawfs` | SHA pendiente | MIT | Es el método de trabajo obligatorio del módulo. El estudiante propone y aprueba el diseño y el plan, y el agente comprueba el resultado. Se carga antes de diseñar, implementar, dividir trabajo en issues o depurar. | [IES Rafael Alberti](https://github.com/IES-Rafael-Alberti/DAWFS-26-27/tree/main/skills/metodo-dawfs) |
| `web-design-guidelines` | 1.1.0 | MIT, declarada por el repositorio | Ayuda a revisar pantallas, formularios (registro, contacto, creación de personajes/campañas), foco de teclado, etiquetas y accesibilidad en móvil y escritorio. | [Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) |
| `webapp-testing` | SHA pendiente | Apache-2.0 | Permite probar con Playwright recorridos reales de la aplicación (listado y filtros de campañas, registro, contacto, sesión y vistas del juego) e investigar fallos con capturas y consola. | [Anthropic](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) |
| `security-best-practices` | SHA pendiente | Apache-2.0 | Guía la revisión de entradas de usuario, validaciones en formularios, renderizado seguro en el DOM (evitar XSS) y manejo de sesión simulada sin exponer contraseñas. | [OpenAI](https://github.com/openai/skills/tree/main/skills/.curated/security-best-practices) |
| `gh-fix-ci` | SHA pendiente | Apache-2.0 | Ayuda a diagnosticar fallos de pruebas o lint en GitHub Actions en las pull requests y a proponer una corrección antes de editar la CI. | [OpenAI](https://github.com/openai/skills/tree/main/skills/.curated/gh-fix-ci) |
| `mongodb-schema-design` | 1.1.0 | Apache-2.0 | Disponible como referencia si en el futuro se sustituye `json-server` por MongoDB; no aplica mientras la persistencia use `db.json`. | [MongoDB](https://github.com/mongodb/agent-skills/tree/main/skills/mongodb-schema-design) |
| `pino` | 1.1.0 | Apache-2.0 | Disponible como referencia si en el futuro se añade un servidor Express; no aplica mientras el backend sea `json-server`. | [TerminalSkills](https://github.com/TerminalSkills/skills/tree/main/skills/pino) |
