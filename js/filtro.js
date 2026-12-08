export function filtrarDificultad(campanas, dificultad) {
  if (dificultad === 'Todas') {
    return campanas;
  }
  return campanas.filter((campana) => campana.dificultad === dificultad);
}