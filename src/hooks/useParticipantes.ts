import { useCallback, useEffect, useMemo, useState } from 'react';
import { LIMITES, PARTICIPANTES, type Participante } from '../data/config';
import {
  guardarJugadores,
  leerJugadores,
  olvidarJugadores,
} from '../lib/almacenamiento';

export type Participantes = {
  lista: Participante[];
  /** true si la lista viene del editor y no del archivo de configuración. */
  personalizada: boolean;
  puedeAgregar: boolean;
  puedeQuitar: boolean;
  /** Mensaje cuando el navegador no pudo guardar (por ejemplo, sin espacio). */
  aviso: string | null;
  agregar: () => void;
  quitar: (id: string) => void;
  renombrar: (id: string, nombre: string) => void;
  cambiarFoto: (id: string, foto: string) => void;
  /** Vuelve a la lista de `src/data/config.ts`. */
  restaurar: () => void;
};

function nuevoId(): string {
  return `j-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4)}`;
}

/**
 * La lista de jugadores de la partida. Arranca con lo que haya en
 * `src/data/config.ts` y, en cuanto se edita desde el juego, pasa a vivir en
 * el navegador.
 */
export function useParticipantes(): Participantes {
  const guardada = useMemo(() => leerJugadores(), []);
  const [lista, setLista] = useState<Participante[]>(
    () => guardada ?? PARTICIPANTES,
  );
  const [personalizada, setPersonalizada] = useState(guardada !== null);
  const [aviso, setAviso] = useState<string | null>(null);

  // Se guarda al vuelo. Mientras nadie use el editor no se escribe nada, así
  // quien edite `config.ts` a mano sigue mandando.
  useEffect(() => {
    if (!personalizada) return;
    setAviso(
      guardarJugadores(lista)
        ? null
        : 'No se pudo guardar la lista en este navegador. Los cambios valen solo para esta sesión.',
    );
  }, [lista, personalizada]);

  /** Toda edición pasa por aquí: actualización funcional, sin listas viejas. */
  const editar = useCallback(
    (cambio: (actual: Participante[]) => Participante[]) => {
      setPersonalizada(true);
      setLista(cambio);
    },
    [],
  );

  const agregar = useCallback(() => {
    editar((actual) =>
      actual.length >= LIMITES.maxJugadores
        ? actual
        : [
            ...actual,
            {
              id: nuevoId(),
              nombre: `Jugador ${actual.length + 1}`,
              foto: '',
            },
          ],
    );
  }, [editar]);

  const quitar = useCallback(
    (id: string) => {
      editar((actual) =>
        actual.length <= LIMITES.minJugadores
          ? actual
          : actual.filter((p) => p.id !== id),
      );
    },
    [editar],
  );

  const renombrar = useCallback(
    (id: string, nombre: string) => {
      editar((actual) =>
        actual.map((p) => (p.id === id ? { ...p, nombre } : p)),
      );
    },
    [editar],
  );

  const cambiarFoto = useCallback(
    (id: string, foto: string) => {
      editar((actual) => actual.map((p) => (p.id === id ? { ...p, foto } : p)));
    },
    [editar],
  );

  const restaurar = useCallback(() => {
    olvidarJugadores();
    setPersonalizada(false);
    setLista(PARTICIPANTES);
    setAviso(null);
  }, []);

  return {
    lista,
    personalizada,
    puedeAgregar: lista.length < LIMITES.maxJugadores,
    puedeQuitar: lista.length > LIMITES.minJugadores,
    aviso,
    agregar,
    quitar,
    renombrar,
    cambiarFoto,
    restaurar,
  };
}
