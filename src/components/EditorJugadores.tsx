import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { LIMITES, type Participante } from '../data/config';
import type { Participantes } from '../hooks/useParticipantes';
import { fotoADataUrl } from '../lib/imagen';
import { Avatar } from './Avatar';

type Props = {
  abierto: boolean;
  jugadores: Participantes;
  onCerrar: () => void;
};

type PropsFicha = {
  participante: Participante;
  indice: number;
  puedeQuitar: boolean;
  onRenombrar: (nombre: string) => void;
  onFoto: (foto: string) => void;
  onQuitar: () => void;
  onError: (mensaje: string) => void;
};

function FichaJugador({
  participante,
  indice,
  puedeQuitar,
  onRenombrar,
  onFoto,
  onQuitar,
  onError,
}: PropsFicha) {
  const entradaArchivo = useRef<HTMLInputElement | null>(null);
  const [cargando, setCargando] = useState(false);

  const elegirFoto = async (archivo: File | undefined) => {
    if (!archivo) return;
    setCargando(true);
    try {
      onFoto(await fotoADataUrl(archivo));
    } catch {
      onError(`No se pudo leer la foto de ${participante.nombre}.`);
    } finally {
      setCargando(false);
      if (entradaArchivo.current) entradaArchivo.current.value = '';
    }
  };

  return (
    <li className="vidrio flex items-center gap-3 rounded-2xl p-3">
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => entradaArchivo.current?.click()}
          className="group relative block h-16 w-16 overflow-hidden rounded-full transition duration-200 hover:brightness-110"
          aria-label={`Cambiar la foto de ${participante.nombre}`}
        >
          <Avatar
            participante={participante}
            className="h-16 w-16 rounded-full"
            claseIniciales="text-xl"
          />
          <span
            className="capa-foto absolute inset-0 flex items-center justify-center bg-noche/55"
            data-cargando={cargando}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.3l1.1-1.8a1 1 0 0 1 .86-.5h6.48a1 1 0 0 1 .86.5L17.2 7h2.3A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" />
              <circle cx="12" cy="13" r="3.4" />
            </svg>
          </span>
        </button>

        {participante.foto && (
          <button
            type="button"
            onClick={() => onFoto('')}
            aria-label={`Quitar la foto de ${participante.nombre}`}
            className="absolute -right-1.5 -top-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-noche-2 text-niebla-tenue transition hover:text-niebla"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}

        <input
          ref={entradaArchivo}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void elegirFoto(e.target.files?.[0])}
        />
      </div>

      <div className="min-w-0 flex-1">
        <input
          type="text"
          aria-label={`Nombre del jugador ${indice + 1}`}
          value={participante.nombre}
          onChange={(e) => onRenombrar(e.target.value)}
          onBlur={(e) => {
            if (!e.target.value.trim()) onRenombrar(`Jugador ${indice + 1}`);
          }}
          maxLength={24}
          placeholder="Nombre"
          className="w-full rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-niebla outline-none transition duration-200 placeholder:text-niebla-tenue/60 focus:border-fucsia/70 focus:bg-white/8"
        />
      </div>

      <button
        type="button"
        onClick={onQuitar}
        disabled={!puedeQuitar}
        aria-label={`Quitar a ${participante.nombre}`}
        title={
          puedeQuitar
            ? `Quitar a ${participante.nombre}`
            : `Hacen falta al menos ${LIMITES.minJugadores} jugadores`
        }
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-niebla-tenue transition duration-200 enabled:hover:bg-fucsia/15 enabled:hover:text-fucsia-claro disabled:cursor-not-allowed disabled:opacity-30"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 7h16M9 7V5h6v2M6.5 7l.8 12.1A1 1 0 0 0 8.3 20h7.4a1 1 0 0 0 1-.9L17.5 7M10 11v5M14 11v5" />
        </svg>
      </button>
    </li>
  );
}

export function EditorJugadores({ abierto, jugadores, onCerrar }: Props) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCerrar();
      }
    };
    window.addEventListener('keydown', alPulsar, true);
    return () => window.removeEventListener('keydown', alPulsar, true);
  }, [abierto, onCerrar]);

  const aviso = error ?? jugadores.aviso;

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-noche/80 p-4 backdrop-blur-xl sm:items-center sm:p-8"
          onClick={onCerrar}
          role="dialog"
          aria-modal="true"
          aria-label="Editar jugadores"
        >
          <motion.div
            initial={{ y: 18, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="vidrio my-auto flex w-full max-w-3xl flex-col gap-5 rounded-3xl p-6"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 className="titular text-2xl">Jugadores</h2>
                <p className="text-sm text-niebla-tenue">
                  Toca una foto para cambiarla. Entre {LIMITES.minJugadores} y{' '}
                  {LIMITES.maxJugadores} personas.
                </p>
              </div>
              <span className="vidrio shrink-0 rounded-full px-3 py-1.5 text-sm text-niebla">
                {jugadores.lista.length} de {LIMITES.maxJugadores}
              </span>
            </header>

            {aviso && (
              <p
                role="status"
                className="rounded-xl border border-ambar/40 bg-ambar/10 px-4 py-2.5 text-sm text-ambar-claro"
              >
                {aviso}
              </p>
            )}

            <ul className="grid gap-2.5 sm:grid-cols-2">
              {jugadores.lista.map((p, i) => (
                <FichaJugador
                  key={p.id}
                  participante={p}
                  indice={i}
                  puedeQuitar={jugadores.puedeQuitar}
                  onRenombrar={(nombre) => jugadores.renombrar(p.id, nombre)}
                  onFoto={(foto) => jugadores.cambiarFoto(p.id, foto)}
                  onQuitar={() => jugadores.quitar(p.id)}
                  onError={setError}
                />
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={jugadores.agregar}
                disabled={!jugadores.puedeAgregar}
                className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-niebla transition duration-200 enabled:hover:border-fucsia/60 enabled:hover:bg-fucsia/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Agregar jugador
              </button>

              {jugadores.personalizada && (
                <button
                  type="button"
                  onClick={jugadores.restaurar}
                  className="rounded-full px-4 py-2.5 text-sm text-niebla-tenue transition duration-200 hover:text-niebla"
                >
                  Restaurar lista original
                </button>
              )}

              <button
                type="button"
                onClick={onCerrar}
                className="titular ml-auto rounded-full bg-gradient-to-r from-violeta via-fucsia to-ambar px-7 py-2.5 text-white shadow-[0_12px_34px_-12px_rgba(236,72,153,0.9)] transition duration-200 hover:brightness-110"
              >
                Listo
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
