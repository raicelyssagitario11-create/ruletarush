import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AJUSTES_INICIALES,
  RETOS,
  type Ajustes,
  type Participante,
  type Reto,
} from '../data/config';

/** Etapas por las que pasa la partida. */
export type Fase = 'inicio' | 'girando' | 'resultado' | 'final';

/** Un turno ya completado, para la pantalla final. */
export type Turno = {
  numero: number;
  participante: Participante;
  reto: Reto;
};

type EstadoJuego = {
  fase: Fase;
  participante: Participante | null;
  reto: Reto | null;
  /** Ids de quienes ya jugaron. */
  jugados: string[];
  /** Ids de retos que ya salieron. */
  retosUsados: string[];
  historial: Turno[];
};

const ESTADO_INICIAL: EstadoJuego = {
  fase: 'inicio',
  participante: null,
  reto: null,
  jugados: [],
  retosUsados: [],
  historial: [],
};

/** Elige un elemento al azar. Devuelve null si la lista está vacía. */
function alAzar<T>(lista: readonly T[]): T | null {
  if (lista.length === 0) return null;
  const elegido = lista[Math.floor(Math.random() * lista.length)];
  return elegido ?? null;
}

export type Juego = {
  fase: Fase;
  ajustes: Ajustes;
  cambiarAjuste: <K extends keyof Ajustes>(clave: K, valor: Ajustes[K]) => void;
  /** Participantes que siguen en la ruleta, en orden. */
  disponibles: Participante[];
  participante: Participante | null;
  reto: Reto | null;
  historial: Turno[];
  /** Número del turno en curso (1 = primero). */
  turnoNumero: number;
  /** Total de turnos, o null si las personas pueden repetirse (partida abierta). */
  totalTurnos: number | null;
  puedeGirar: boolean;
  /** Decide la persona ANTES de animar. Devuelve a quién y en qué sector cae. */
  girar: () => { participante: Participante; indice: number } | null;
  /** La ruleta terminó de girar: pasamos a la pantalla de resultado. */
  revelar: () => void;
  /** Sortea el reto del turno. `evitarId` sirve para "Repetir reto". */
  sortearReto: (evitarId?: string) => Reto | null;
  /** Cierra el turno: registra el historial y saca a la persona de la ruleta. */
  cerrarTurno: () => void;
  reiniciar: () => void;
};

/**
 * @param participantes Lista viva de jugadores. Puede cambiar en mitad de la
 * partida si se edita desde el editor de jugadores.
 */
export function useJuego(participantes: Participante[]): Juego {
  const [ajustes, setAjustes] = useState<Ajustes>(AJUSTES_INICIALES);
  const [estado, setEstado] = useState<EstadoJuego>(ESTADO_INICIAL);

  // Espejo del estado para poder leerlo dentro de callbacks que además
  // necesitan DEVOLVER el resultado del sorteo (el updater no puede).
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const ajustesRef = useRef(ajustes);
  ajustesRef.current = ajustes;
  const participantesRef = useRef(participantes);
  participantesRef.current = participantes;

  const disponibles = useMemo(
    () =>
      ajustes.noRepetirPersonas
        ? participantes.filter((p) => !estado.jugados.includes(p.id))
        : participantes,
    [ajustes.noRepetirPersonas, estado.jugados, participantes],
  );

  const cambiarAjuste = useCallback(
    <K extends keyof Ajustes>(clave: K, valor: Ajustes[K]) => {
      setAjustes((prev) => ({ ...prev, [clave]: valor }));
    },
    [],
  );

  /** Retos elegibles según los ajustes y lo que ya salió. */
  const poolDeRetos = useCallback((evitarId?: string): Reto[] => {
    const { retosUsados } = estadoRef.current;
    let pool = ajustesRef.current.noRepetirRetos
      ? RETOS.filter((r) => !retosUsados.includes(r.id))
      : [...RETOS];

    // Si se agotó la lista, se vuelve a abrir entera: el juego nunca se traba.
    if (pool.length === 0) pool = [...RETOS];

    if (evitarId && pool.length > 1) {
      pool = pool.filter((r) => r.id !== evitarId);
    }
    return pool;
  }, []);

  const girar = useCallback((): {
    participante: Participante;
    indice: number;
  } | null => {
    const lista = ajustesRef.current.noRepetirPersonas
      ? participantesRef.current.filter(
          (p) => !estadoRef.current.jugados.includes(p.id),
        )
      : participantesRef.current;
    if (lista.length === 0) return null;

    const indice = Math.floor(Math.random() * lista.length);
    const participante = lista[indice];
    if (!participante) return null;

    setEstado((prev) => ({
      ...prev,
      fase: 'girando',
      participante,
      reto: null,
    }));
    return { participante, indice };
  }, []);

  const revelar = useCallback(() => {
    setEstado((prev) =>
      prev.fase === 'girando' ? { ...prev, fase: 'resultado' } : prev,
    );
  }, []);

  const sortearReto = useCallback(
    (evitarId?: string): Reto | null => {
      const reto = alAzar(poolDeRetos(evitarId));
      if (!reto) return null;
      setEstado((prev) => ({ ...prev, reto }));
      return reto;
    },
    [poolDeRetos],
  );

  const cerrarTurno = useCallback(() => {
    const actual = estadoRef.current;
    const participante = actual.participante;
    if (!participante) return;

    // Si se cierra antes de que termine el sorteo, se resuelve igual
    // para que el turno quede registrado completo.
    const reto = actual.reto ?? alAzar(poolDeRetos());
    if (!reto) return;

    const { noRepetirPersonas, noRepetirRetos } = ajustesRef.current;
    const jugados = noRepetirPersonas
      ? [...new Set([...actual.jugados, participante.id])]
      : actual.jugados;
    const retosUsados = noRepetirRetos
      ? [...new Set([...actual.retosUsados, reto.id])]
      : actual.retosUsados;

    const historial: Turno[] = [
      ...actual.historial,
      { numero: actual.historial.length + 1, participante, reto },
    ];

    const seAcabo =
      noRepetirPersonas &&
      participantesRef.current.every((p) => jugados.includes(p.id));

    setEstado({
      fase: seAcabo ? 'final' : 'inicio',
      participante: null,
      reto: null,
      jugados,
      retosUsados,
      historial,
    });
  }, [poolDeRetos]);

  const reiniciar = useCallback(() => {
    setEstado(ESTADO_INICIAL);
  }, []);

  /*
   * La lista de jugadores puede cambiar entre turnos. Si entra alguien nuevo
   * cuando la ronda ya había terminado, se vuelve a abrir; si se va el último
   * que quedaba por jugar, se cierra.
   */
  useEffect(() => {
    setEstado((prev) => {
      if (prev.fase === 'final' && disponibles.length > 0) {
        return { ...prev, fase: 'inicio' };
      }
      if (
        prev.fase === 'inicio' &&
        disponibles.length === 0 &&
        prev.historial.length > 0
      ) {
        return { ...prev, fase: 'final' };
      }
      return prev;
    });
  }, [disponibles.length]);

  return {
    fase: estado.fase,
    ajustes,
    cambiarAjuste,
    disponibles,
    participante: estado.participante,
    reto: estado.reto,
    historial: estado.historial,
    turnoNumero: estado.historial.length + 1,
    totalTurnos: ajustes.noRepetirPersonas ? participantes.length : null,
    puedeGirar: estado.fase === 'inicio' && disponibles.length > 0,
    girar,
    revelar,
    sortearReto,
    cerrarTurno,
    reiniciar,
  };
}
