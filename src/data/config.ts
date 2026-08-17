/* ============================================================================
 * RULETA DEL INTERCAMBIO — archivo de configuración
 * ----------------------------------------------------------------------------
 * Este es el ÚNICO archivo que necesitas tocar para personalizar el juego.
 * Aquí viven los participantes, los retos y los ajustes por defecto.
 * No hace falta abrir ningún componente.
 * ========================================================================== */

/** Una persona que participa en el intercambio. */
export type Participante = {
  /** Identificador único e interno. No se muestra en pantalla. */
  id: string;
  /** Nombre tal como se verá en la ruleta y en la pantalla del ganador. */
  nombre: string;
  /** Ruta de la foto dentro de `public/`. Ej: '/fotos/ana.jpg' */
  foto: string;
};

/** Un reto que le toca hacer a la persona elegida, sobre su amigo secreto. */
export type Reto = {
  /** Identificador único e interno. */
  id: string;
  /** Emoji que acompaña al reto. */
  emoji: string;
  /** Título corto, el que pasa en la lista tipo slot machine. */
  titulo: string;
  /** Frase completa que se lee en la pantalla de resultado. */
  descripcion: string;
};

/** Cuántos jugadores admite la ruleta. */
export const LIMITES = {
  minJugadores: 2,
  maxJugadores: 10,
} as const;

/* ----------------------------------------------------------------------------
 * 1. PARTICIPANTES
 * ----------------------------------------------------------------------------
 * Esta es la lista de arranque. Lo normal es editarla desde el propio juego:
 * el botón "Editar jugadores" (bajo la ruleta o en el panel del engranaje)
 * permite cambiar nombres, subir fotos desde tu equipo y agregar o quitar
 * gente, entre 2 y 10 jugadores. Eso queda guardado en el navegador.
 *
 * Si prefieres dejarla escrita aquí, también puedes:
 * cambia `nombre` por el nombre real y `foto` por el archivo que dejes en
 * `public/fotos/`. Si la foto no existe o no carga, la app muestra
 * automáticamente un círculo con las iniciales: nunca se rompe.
 *
 * Para agregar a alguien, copia una línea y cámbiale el `id` (debe ser único).
 * Para quitar a alguien, borra su línea. La ruleta se reajusta sola.
 *
 * Ojo: si ya editaste la lista desde el juego, manda la del navegador. Para
 * volver a esta, usa "Restaurar lista original" dentro del editor.
 * -------------------------------------------------------------------------- */
export const PARTICIPANTES: Participante[] = [
  { id: 'p1', nombre: 'Amigo 1', foto: '/fotos/amigo-1.jpg' },
  { id: 'p2', nombre: 'Amigo 2', foto: '/fotos/amigo-2.jpg' },
  { id: 'p3', nombre: 'Amigo 3', foto: '/fotos/amigo-3.jpg' },
  { id: 'p4', nombre: 'Amigo 4', foto: '/fotos/amigo-4.jpg' },
  { id: 'p5', nombre: 'Amigo 5', foto: '/fotos/amigo-5.jpg' },
  { id: 'p6', nombre: 'Amigo 6', foto: '/fotos/amigo-6.jpg' },
  { id: 'p7', nombre: 'Amigo 7', foto: '/fotos/amigo-7.jpg' },
  { id: 'p8', nombre: 'Amigo 8', foto: '/fotos/amigo-8.jpg' },
];

/* ----------------------------------------------------------------------------
 * 2. RETOS
 * ----------------------------------------------------------------------------
 * `titulo` es lo que se ve pasando rápido en el sorteo (mantenlo corto).
 * `descripcion` es la instrucción completa que queda en pantalla.
 * Escribe la descripción hablándole a quien salió en la ruleta.
 * -------------------------------------------------------------------------- */
export const RETOS: Reto[] = [
  {
    id: 'r1',
    emoji: '🎨',
    titulo: 'Cartoon gemelo',
    descripcion:
      'Busca una imagen, caricatura o personaje que se le parezca y muéstralo.',
  },
  {
    id: 'r3',
    emoji: '🎵',
    titulo: 'Su canción',
    descripcion:
      'Pon una canción que te recuerde a esa persona y explica por qué.',
  },
  {
    id: 'r4',
    emoji: '📸',
    titulo: 'La foto legendaria',
    descripcion:
      'Muestra la foto más graciosa que tengas de esa persona en tu galería.',
  },
  {
    id: 'r5',
    emoji: '🔮',
    titulo: 'Predicción',
    descripcion: 'Di dónde crees que va a estar esa persona en 5 años.',
  },
  {
    id: 'r6',
    emoji: '💬',
    titulo: 'Tres palabras',
    descripcion: 'Descríbela con 3 palabras y justifica cada una.',
  },
  {
    id: 'r7',
    emoji: '🍿',
    titulo: 'Su película',
    descripcion: '¿Qué película o serie es esa persona? Explícalo.',
  },
  {
    id: 'r8',
    emoji: '🐶',
    titulo: 'Si fuera animal',
    descripcion: 'Di qué animal sería y por qué.',
  },
  {
    id: 'r9',
    emoji: '📝',
    titulo: 'Chat leak',
    descripcion: 'Lee en voz alta el último mensaje que te mandó.',
  },
];

/* ----------------------------------------------------------------------------
 * 3. AJUSTES POR DEFECTO
 * ----------------------------------------------------------------------------
 * Son los valores con los que arranca la partida. Durante el juego se pueden
 * cambiar desde el panel del engranaje (arriba a la derecha).
 * -------------------------------------------------------------------------- */
export type Ajustes = {
  /** La persona que ya jugó sale de la ruleta. Con esto la partida termina. */
  noRepetirPersonas: boolean;
  /** Un reto que ya salió no vuelve a salir (hasta agotar la lista). */
  noRepetirRetos: boolean;
  /** Tics de la ruleta y acorde de victoria. */
  sonido: boolean;
};

export const AJUSTES_INICIALES: Ajustes = {
  noRepetirPersonas: true,
  noRepetirRetos: false,
  sonido: true,
};

/* ----------------------------------------------------------------------------
 * 4. RITMO DEL JUEGO (en milisegundos)
 * ----------------------------------------------------------------------------
 * Ajusta solo si quieres un giro más largo o una revelación más rápida.
 * -------------------------------------------------------------------------- */
export const TIEMPOS = {
  /** Duración del giro de la ruleta. */
  giro: 4000,
  /** Vueltas completas mínimas antes de frenar en el sector elegido. */
  vueltasMinimas: 5,
  /** Vueltas extra aleatorias, para que dos giros nunca se sientan iguales. */
  vueltasExtra: 3,
  /** Pausa entre la revelación de la persona y el arranque del sorteo de reto. */
  esperaAntesDelReto: 1500,
  /** Duración del slot machine de retos. */
  sorteoReto: 2600,
} as const;
