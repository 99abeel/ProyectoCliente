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
