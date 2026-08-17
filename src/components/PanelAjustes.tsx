import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import type { Ajustes } from '../data/config';

type Props = {
  ajustes: Ajustes;
  onCambiar: <K extends keyof Ajustes>(clave: K, valor: Ajustes[K]) => void;
  onReiniciar: () => void;
  onEditarJugadores: () => void;
  /** Cuántas personas hay en la ruleta ahora mismo. */
  totalJugadores: number;
};

type PropsInterruptor = {
  etiqueta: string;
  detalle: string;
  activo: boolean;
  onCambiar: (valor: boolean) => void;
};

function Interruptor({ etiqueta, detalle, activo, onCambiar }: PropsInterruptor) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => onCambiar(!activo)}
      className="group flex w-full items-start gap-4 rounded-2xl border border-white/8 bg-white/[0.03] p-4 text-left transition duration-200 hover:border-white/20 hover:bg-white/[0.06]"
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 ${
          activo ? 'bg-gradient-to-r from-violeta to-fucsia' : 'bg-white/15'
        }`}
      >
        <span
          className={`h-[18px] w-[18px] rounded-full bg-white shadow transition-transform duration-200 ${
            activo ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
      <span className="min-w-0">
        <span className="block font-medium text-niebla">{etiqueta}</span>
        <span className="block text-sm leading-snug text-niebla-tenue">
          {detalle}
        </span>
      </span>
    </button>
  );
}

export function PanelAjustes({
  ajustes,
  onCambiar,
  onReiniciar,
  onEditarJugadores,
  totalJugadores,
}: Props) {
  const [abierto, setAbierto] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  const cerrar = () => {
    setAbierto(false);
    setConfirmando(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-label="Abrir ajustes"
        aria-expanded={abierto}
        className="vidrio group flex h-11 w-11 items-center justify-center rounded-full transition duration-200 hover:bg-white/10"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-niebla transition-transform duration-500 group-hover:rotate-90"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3.2" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.35.4.65.73.85.3.19.65.29 1 .29H21a2 2 0 1 1 0 4h-.09c-.7 0-1.34.42-1.61 1.06z" />
        </svg>
      </button>

      <AnimatePresence>
        {abierto && (
          <>
            <motion.div
              key="velo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-noche/60"
              onClick={cerrar}
            />
            <motion.aside
              key="panel"
              initial={{ x: '100%', opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0.6 }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              className="vidrio fixed right-0 top-0 z-50 flex h-full w-[min(24rem,92vw)] flex-col gap-5 overflow-y-auto rounded-l-3xl p-6"
              aria-label="Ajustes de la partida"
            >
              <div className="flex items-center justify-between">
                <h2 className="titular text-2xl">Ajustes</h2>
                <button
                  type="button"
                  onClick={cerrar}
                  aria-label="Cerrar ajustes"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-niebla-tenue transition hover:bg-white/10 hover:text-niebla"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  cerrar();
                  onEditarJugadores();
                }}
                className="flex w-full items-center gap-4 rounded-2xl border border-white/8 bg-white/[0.03] p-4 text-left transition duration-200 hover:border-white/20 hover:bg-white/[0.06]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 shrink-0 text-fucsia-claro"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="8" r="3.2" />
                  <path d="M3.5 19a5.5 5.5 0 0 1 11 0M16.5 5.2a3.2 3.2 0 0 1 0 6M18 19a5.6 5.6 0 0 0-2.4-4.6" />
                </svg>
                <span className="min-w-0">
                  <span className="block font-medium text-niebla">
                    Editar jugadores
                  </span>
                  <span className="block text-sm leading-snug text-niebla-tenue">
                    Nombres, fotos y cuántos juegan. Ahora hay {totalJugadores}.
                  </span>
                </span>
              </button>

              <div className="flex flex-col gap-3">
                <Interruptor
                  etiqueta="No repetir personas"
                  detalle="Quien ya jugó sale de la ruleta."
                  activo={ajustes.noRepetirPersonas}
                  onCambiar={(v) => onCambiar('noRepetirPersonas', v)}
                />
                <Interruptor
                  etiqueta="No repetir retos"
                  detalle="Cada reto sale una sola vez, hasta agotar la lista."
                  activo={ajustes.noRepetirRetos}
                  onCambiar={(v) => onCambiar('noRepetirRetos', v)}
                />
                <Interruptor
                  etiqueta="Sonido"
                  detalle="Tics de la ruleta y acorde de la revelación."
                  activo={ajustes.sonido}
                  onCambiar={(v) => onCambiar('sonido', v)}
                />
              </div>

              <div className="mt-auto flex flex-col gap-4">
                <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                  <p className="etiqueta mb-2">Atajos</p>
                  <dl className="flex flex-col gap-1.5 text-sm text-niebla-tenue">
                    <div className="flex items-center justify-between gap-3">
                      <dt>Girar</dt>
                      <dd className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-xs text-niebla">
                        Espacio
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt>Cerrar el turno</dt>
                      <dd className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-xs text-niebla">
                        Esc
                      </dd>
                    </div>
                  </dl>
                </div>

                {confirmando ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onReiniciar();
                        cerrar();
                      }}
                      className="flex-1 rounded-2xl bg-fucsia px-4 py-3 font-medium text-white transition hover:brightness-110"
                    >
                      Sí, reiniciar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmando(false)}
                      className="rounded-2xl border border-white/15 px-4 py-3 text-niebla transition hover:bg-white/10"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmando(true)}
                    className="rounded-2xl border border-white/15 px-4 py-3 font-medium text-niebla transition hover:border-fucsia/60 hover:bg-fucsia/10"
                  >
                    Reiniciar todo
                  </button>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
