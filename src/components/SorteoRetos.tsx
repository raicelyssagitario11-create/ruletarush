import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { TIEMPOS, type Reto } from '../data/config';

/** Alto de cada fila del carrete, en píxeles. */
const FILA = 56;
/** Vueltas completas a la lista antes de frenar. */
const VUELTAS = 5;

type Props = {
  retos: Reto[];
  /** Reto ya decidido. Mientras sea null, el carrete espera. */
  objetivo: Reto | null;
  /** Cambia en cada sorteo, incluso si vuelve a salir el mismo reto. */
  ficha: number;
  onFin: () => void;
  onTic: (intensidad: number) => void;
};

function movimientoReducido(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function SorteoRetos({ retos, objetivo, ficha, onFin, onTic }: Props) {
  const cintaRef = useRef<HTMLDivElement | null>(null);
  const [terminado, setTerminado] = useState(false);
  const onFinRef = useRef(onFin);
  const onTicRef = useRef(onTic);
  onFinRef.current = onFin;
  onTicRef.current = onTic;

  const n = retos.length;
  // Copias suficientes para que el carrete nunca muestre un hueco.
  const secuencia: Reto[] = [];
  for (let v = 0; v <= VUELTAS + 1; v += 1) secuencia.push(...retos);

  useEffect(() => {
    if (!objetivo || n === 0) return;
    setTerminado(false);

    const indiceReto = retos.findIndex((r) => r.id === objetivo.id);
    const destino = VUELTAS * n + Math.max(0, indiceReto);
    const duracion = movimientoReducido() ? 900 : TIEMPOS.sorteoReto;
    const velocidadPico = (destino / duracion) * 4;

    const t0 = performance.now();
    let filaAnterior = -1;
    let posAnterior = 0;
    let tiempoAnterior = t0;
    let raf = 0;

    const marco = (ahora: number) => {
      const t = Math.min(1, (ahora - t0) / duracion);
      const avance = 1 - Math.pow(1 - t, 4);
      const posicion = destino * avance;

      if (cintaRef.current) {
        cintaRef.current.style.transform = `translate3d(0, ${(-posicion * FILA).toFixed(2)}px, 0)`;
      }

      const fila = Math.floor(posicion);
      if (fila !== filaAnterior) {
        const dt = Math.max(1, ahora - tiempoAnterior);
        const velocidad = (posicion - posAnterior) / dt;
        filaAnterior = fila;
        if (t > 0.02) {
          onTicRef.current(Math.min(1, Math.max(0, velocidad / velocidadPico)));
        }
      }
      posAnterior = posicion;
      tiempoAnterior = ahora;

      if (t < 1) {
        raf = requestAnimationFrame(marco);
      } else {
        setTerminado(true);
        onFinRef.current();
      }
    };

    raf = requestAnimationFrame(marco);
    return () => cancelAnimationFrame(raf);
    // `ficha` fuerza un sorteo nuevo aunque se repita el mismo reto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ficha, n]);

  return (
    <div className="flex w-full flex-col items-center">
      <p className="etiqueta mb-2">
        {terminado ? 'Tu reto' : 'Sorteando reto'}
      </p>

      <div
        className="relative w-full max-w-2xl"
        style={{ height: FILA * 3 }}
        aria-live="polite"
        aria-atomic="true"
      >
        {/* Marco del reto ganador */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 z-10 rounded-2xl border transition-all duration-300 ${
            terminado
              ? 'border-white/35 bg-white/[0.07] shadow-[0_0_50px_-8px_rgba(236,72,153,0.65)]'
              : 'border-white/15 bg-white/[0.03]'
          }`}
          style={{ top: FILA, height: FILA }}
        />

        <div className="carrete-mascara absolute inset-0 overflow-hidden">
          <div
            ref={cintaRef}
            className="absolute inset-x-0"
            style={{ top: FILA, willChange: 'transform' }}
          >
            {secuencia.map((reto, i) => (
              <div
                key={`${reto.id}-${i}`}
                className="flex items-center justify-center gap-3 px-6"
                style={{ height: FILA }}
              >
                <span className="text-3xl leading-none">{reto.emoji}</span>
                <span
                  className="titular truncate text-[clamp(1.25rem,2.6vw,2rem)] text-niebla"
                  style={{ opacity: terminado ? 1 : 0.85 }}
                >
                  {reto.titulo}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {terminado && objetivo && (
          <motion.p
            key={objetivo.id + String(ficha)}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-2xl text-balance text-center text-[clamp(1rem,1.7vw,1.35rem)] leading-snug text-niebla/85"
          >
            {objetivo.descripcion}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
