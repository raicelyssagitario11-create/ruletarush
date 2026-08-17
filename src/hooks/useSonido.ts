import { useCallback, useEffect, useRef } from 'react';
import { MotorSonido } from '../lib/sonido';

export type ApiSonido = {
  /** Chasquido de la ruleta. `intensidad` 0..1 según la velocidad actual. */
  tic: (intensidad: number) => void;
  /** Chasquido del carrete de retos. */
  ticCarrete: (intensidad: number) => void;
  /** Acorde ascendente de la revelación. */
  revelacion: () => void;
};

/**
 * Envuelve el motor de audio y respeta el toggle de sonido.
 * El AudioContext se crea perezosamente, en el primer sonido real,
 * que siempre ocurre después de un clic o una tecla del usuario.
 */
export function useSonido(activo: boolean): ApiSonido {
  const motorRef = useRef<MotorSonido | null>(null);
  const activoRef = useRef(activo);

  useEffect(() => {
    activoRef.current = activo;
  }, [activo]);

  const motor = useCallback((): MotorSonido | null => {
    if (!activoRef.current) return null;
    motorRef.current ??= new MotorSonido();
    return motorRef.current;
  }, []);

  const tic = useCallback(
    (intensidad: number) => motor()?.tic(intensidad),
    [motor],
  );
  const ticCarrete = useCallback(
    (intensidad: number) => motor()?.ticCarrete(intensidad),
    [motor],
  );
  const revelacion = useCallback(() => motor()?.revelacion(), [motor]);

  return { tic, ticCarrete, revelacion };
}
