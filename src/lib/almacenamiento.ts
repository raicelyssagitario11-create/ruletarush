import type { Participante } from '../data/config';

/**
 * Guarda la lista de jugadores en el navegador para que sobreviva a un
 * refresco. Solo existe si la persona editó la lista desde el juego: mientras
 * no toque el editor, manda `PARTICIPANTES` de `src/data/config.ts`.
 */
const CLAVE = 'ruleta-intercambio:v1:jugadores';

function esParticipante(valor: unknown): valor is Participante {
  if (typeof valor !== 'object' || valor === null) return false;
  const p = valor as Record<string, unknown>;
  return (
    typeof p['id'] === 'string' &&
    typeof p['nombre'] === 'string' &&
    typeof p['foto'] === 'string'
  );
}

/** Devuelve la lista guardada, o null si nunca se editó desde el juego. */
export function leerJugadores(): Participante[] | null {
  try {
    const crudo = window.localStorage.getItem(CLAVE);
    if (!crudo) return null;
    const datos: unknown = JSON.parse(crudo);
    if (!Array.isArray(datos)) return null;
    const lista = datos.filter(esParticipante);
    return lista.length > 0 ? lista : null;
  } catch {
    // Modo incógnito, almacenamiento bloqueado o datos corruptos.
    return null;
  }
}

/** Guarda la lista. Devuelve false si el navegador no la aceptó. */
export function guardarJugadores(lista: Participante[]): boolean {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

/** Borra lo guardado para volver a la lista del archivo de configuración. */
export function olvidarJugadores(): void {
  try {
    window.localStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento no hay nada que borrar.
  }
}
