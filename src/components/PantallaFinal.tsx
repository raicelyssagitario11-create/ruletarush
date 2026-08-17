import { motion } from 'framer-motion';
import type { Turno } from '../hooks/useJuego';
import { Avatar } from './Avatar';

type Props = {
  historial: Turno[];
  onReiniciar: () => void;
};

export function PantallaFinal({ historial, onReiniciar }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-4xl flex-col items-center gap-8 px-5 py-10"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="etiqueta">{historial.length} turnos jugados</span>
        <h2
          className="titular text-balance"
          style={{
            fontSize: 'clamp(2.2rem, 5.5vw, 4.5rem)',
            backgroundImage:
              'linear-gradient(96deg, #FFFFFF 10%, #F9D3F0 48%, #FBBF24 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          ¡Intercambio completo!
        </h2>
        <p className="max-w-md text-niebla-tenue">
          Esto fue lo que pasó. Reinicia cuando quieran otra ronda.
        </p>
      </div>

      <ol
        className={`grid w-full gap-2.5 ${
          historial.length > 5 ? 'sm:grid-cols-2' : ''
        }`}
      >
        {historial.map((turno, i) => (
          <motion.li
            key={`${turno.numero}-${turno.participante.id}`}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: 0.06 * i,
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="vidrio flex items-center gap-3.5 rounded-2xl p-2.5 pr-4"
          >
            <span className="titular w-6 shrink-0 text-center text-base text-niebla-tenue">
              {turno.numero}
            </span>
            <Avatar
              participante={turno.participante}
              className="h-12 w-12 shrink-0 rounded-xl"
              claseIniciales="text-base"
            />
            <div className="min-w-0 flex-1">
              <p className="titular truncate text-lg leading-tight">
                {turno.participante.nombre}
              </p>
              <p className="truncate text-sm text-niebla-tenue">
                <span aria-hidden="true">{turno.reto.emoji}</span>{' '}
                {turno.reto.titulo}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>

      <button
        type="button"
        onClick={onReiniciar}
        className="titular rounded-full bg-gradient-to-r from-violeta via-fucsia to-ambar px-9 py-4 text-xl text-white shadow-[0_14px_40px_-12px_rgba(236,72,153,0.9)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
      >
        Reiniciar
      </button>
    </motion.section>
  );
}
