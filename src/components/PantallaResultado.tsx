import { AnimatePresence, motion, type Transition } from 'framer-motion';
import { useEffect, useState } from 'react';
import { TIEMPOS, type Participante, type Reto } from '../data/config';
import { Avatar } from './Avatar';
import { SorteoRetos } from './SorteoRetos';

type Props = {
  participante: Participante;
  reto: Reto | null;
  retos: Reto[];
  /** Texto del contador, ej. "Turno 3 de 8". */
  turnoTexto: string;
  /** Pide un reto nuevo al juego. `evitarId` es el reto que ya está en pantalla. */
  onSortear: (evitarId?: string) => void;
  onSiguiente: () => void;
  onTic: (intensidad: number) => void;
};

const RESORTE: Transition = {
  type: 'spring',
  stiffness: 120,
  damping: 16,
  mass: 0.9,
};

export function PantallaResultado({
  participante,
  reto,
  retos,
  turnoTexto,
  onSortear,
  onSiguiente,
  onTic,
}: Props) {
  const [ficha, setFicha] = useState(0);
  const [listo, setListo] = useState(false);
  const enSorteo = ficha > 0;

  // Un respiro para mirar quién salió, y arranca el sorteo del reto.
  useEffect(() => {
    const id = window.setTimeout(() => {
      onSortear();
      setFicha((f) => f + 1);
    }, TIEMPOS.esperaAntesDelReto);
    return () => window.clearTimeout(id);
  }, [onSortear]);

  const repetirReto = () => {
    setListo(false);
    onSortear(reto?.id);
    setFicha((f) => f + 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="fixed inset-0 z-40 overflow-y-auto bg-noche/88 backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
      aria-label={`Resultado: ${participante.nombre}`}
    >
      <div className="flex min-h-full flex-col items-center justify-center gap-4 px-5 py-6 md:gap-5">
        <span className="etiqueta">{turnoTexto}</span>

        {/* Foto: entra con escala y desenfoque, y se recoge al empezar el sorteo */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0, filter: 'blur(22px)' }}
          animate={{
            scale: enSorteo ? 0.78 : 1,
            opacity: 1,
            filter: 'blur(0px)',
          }}
          transition={RESORTE}
          className="borde-vivo rounded-full p-[5px] shadow-[0_24px_80px_-20px_rgba(124,58,237,0.85)]"
        >
          <Avatar
            participante={participante}
            className="h-[clamp(120px,19vh,220px)] w-[clamp(120px,19vh,220px)] rounded-full"
            claseIniciales="text-[clamp(2.5rem,6vh,4.5rem)]"
          />
        </motion.div>

        <motion.h2
          initial={{ y: 26, opacity: 0, filter: 'blur(14px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          transition={{ ...RESORTE, delay: 0.08 }}
          className="titular text-center text-balance"
          style={{
            fontSize: 'clamp(3rem, 12vw, 9rem)',
            backgroundImage:
              'linear-gradient(96deg, #FFFFFF 12%, #F9D3F0 45%, #FBBF24 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {participante.nombre}
        </motion.h2>

        <AnimatePresence>
          {enSorteo && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-full max-w-3xl flex-col items-center"
            >
              <SorteoRetos
                retos={retos}
                objetivo={reto}
                ficha={ficha}
                onFin={() => setListo(true)}
                onTic={onTic}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {listo && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={onSiguiente}
                className="titular rounded-full bg-gradient-to-r from-violeta via-fucsia to-ambar px-8 py-3.5 text-lg text-white shadow-[0_14px_40px_-12px_rgba(236,72,153,0.9)] transition duration-200 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0"
              >
                Siguiente turno
              </button>
              <button
                type="button"
                onClick={repetirReto}
                className="vidrio titular rounded-full px-7 py-3.5 text-lg text-niebla transition duration-200 hover:bg-white/10 hover:-translate-y-0.5 active:translate-y-0"
              >
                Repetir reto
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {!listo && (
          <p className="hidden text-xs text-niebla-tenue sm:block">
            Esc para cerrar el turno
          </p>
        )}
      </div>
    </motion.div>
  );
}
