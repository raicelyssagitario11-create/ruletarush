import { AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from './components/Avatar';
import { EditorJugadores } from './components/EditorJugadores';
import { Fondo } from './components/Fondo';
import { PanelAjustes } from './components/PanelAjustes';
import { PantallaFinal } from './components/PantallaFinal';
import { PantallaResultado } from './components/PantallaResultado';
import { Ruleta, type Objetivo } from './components/Ruleta';
import { LIMITES, RETOS } from './data/config';
import { useJuego } from './hooks/useJuego';
import { useParticipantes } from './hooks/useParticipantes';
import { useSonido } from './hooks/useSonido';
import { lanzarConfeti, lanzarConfetiFinal } from './lib/confeti';

export default function App() {
  const jugadores = useParticipantes();
  const juego = useJuego(jugadores.lista);
  const sonido = useSonido(juego.ajustes.sonido);
  const [objetivo, setObjetivo] = useState<Objetivo | null>(null);
  const [editorAbierto, setEditorAbierto] = useState(false);
  const fichaRef = useRef(1);

  const { girar, revelar, cerrarTurno, sortearReto, reiniciar } = juego;

  const manejarGirar = useCallback(() => {
    const tirada = girar();
    if (!tirada) return;
    fichaRef.current += 1;
    setObjetivo({ indice: tirada.indice, ficha: fichaRef.current });
  }, [girar]);

  const manejarFin = useCallback(() => {
    revelar();
    sonido.revelacion();
    lanzarConfeti();
  }, [revelar, sonido]);

  const manejarSiguiente = useCallback(() => {
    setObjetivo(null);
    cerrarTurno();
  }, [cerrarTurno]);

  const manejarSortear = useCallback(
    (evitarId?: string) => {
      sortearReto(evitarId);
    },
    [sortearReto],
  );

  const manejarReiniciar = useCallback(() => {
    setObjetivo(null);
    reiniciar();
  }, [reiniciar]);

  /* Atajos: espacio para girar, Esc para cerrar el turno. */
  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      if (editorAbierto) return;
      if (e.key === 'Escape' && juego.fase === 'resultado') {
        manejarSiguiente();
        return;
      }
      if (e.code === 'Space' && juego.puedeGirar) {
        const foco = document.activeElement;
        // Escribiendo en un campo, el espacio es un espacio.
        if (
          foco instanceof HTMLInputElement ||
          foco instanceof HTMLTextAreaElement ||
          (foco instanceof HTMLElement && foco.isContentEditable)
        ) {
          return;
        }
        // Si el foco está en un botón, dejamos que el botón haga su trabajo.
        if (foco instanceof HTMLButtonElement) return;
        e.preventDefault();
        manejarGirar();
      }
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, [
    editorAbierto,
    juego.fase,
    juego.puedeGirar,
    manejarGirar,
    manejarSiguiente,
  ]);

  /* Lluvia de confeti al cerrar la ronda completa. */
  useEffect(() => {
    if (juego.fase === 'final') lanzarConfetiFinal();
  }, [juego.fase]);

  const contador = juego.totalTurnos
    ? `Turno ${Math.min(juego.turnoNumero, juego.totalTurnos)} de ${juego.totalTurnos}`
    : `Turno ${juego.turnoNumero}`;

  const idsDisponibles = useMemo(
    () => new Set(juego.disponibles.map((p) => p.id)),
    [juego.disponibles],
  );

  const faltanJugadores = jugadores.lista.length < LIMITES.minJugadores;
  const faltanRetos = RETOS.length === 0;
  const faltanDatos = faltanJugadores || faltanRetos;

  return (
    <div className="relative flex min-h-full flex-col">
      <Fondo />

      <header className="flex items-center justify-between gap-4 px-5 py-5 md:px-8">
        <div className="flex items-baseline gap-2.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 self-center rounded-full bg-gradient-to-br from-ambar to-fucsia shadow-[0_0_16px_rgba(236,72,153,0.9)]"
          />
          <h1 className="titular text-base sm:text-xl md:text-2xl">
            Ruleta del{' '}
            <span
              style={{
                backgroundImage:
                  'linear-gradient(96deg, #A855F7, #EC4899 55%, #F59E0B)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              Intercambio
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {juego.fase !== 'final' && !faltanDatos && (
            <span className="vidrio rounded-full px-3 py-1.5 text-xs text-niebla sm:px-4 sm:py-2 sm:text-sm">
              {contador}
            </span>
          )}
          <PanelAjustes
            ajustes={juego.ajustes}
            onCambiar={juego.cambiarAjuste}
            onReiniciar={manejarReiniciar}
            onEditarJugadores={() => setEditorAbierto(true)}
            totalJugadores={jugadores.lista.length}
          />
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 pb-8">
        {faltanDatos ? (
          <div className="vidrio max-w-lg rounded-3xl p-8 text-center">
            {faltanJugadores ? (
              <>
                <h2 className="titular mb-2 text-3xl">Faltan jugadores</h2>
                <p className="mb-6 text-niebla-tenue">
                  La ruleta necesita al menos {LIMITES.minJugadores} personas
                  para funcionar.
                </p>
                <button
                  type="button"
                  onClick={() => setEditorAbierto(true)}
                  className="titular rounded-full bg-gradient-to-r from-violeta via-fucsia to-ambar px-7 py-3 text-white transition duration-200 hover:brightness-110"
                >
                  Editar jugadores
                </button>
              </>
            ) : (
              <>
                <h2 className="titular mb-2 text-3xl">Faltan retos</h2>
                <p className="text-niebla-tenue">
                  Abre <code className="text-niebla">src/data/config.ts</code> y
                  agrega al menos un reto a la lista <code>RETOS</code>.
                </p>
              </>
            )}
          </div>
        ) : juego.fase === 'final' ? (
          <PantallaFinal
            historial={juego.historial}
            onReiniciar={manejarReiniciar}
          />
        ) : (
          <div className="flex w-full flex-col items-center gap-7">
            <div style={{ width: 'min(88vw, 62vh)' }}>
              <Ruleta
                participantes={juego.disponibles}
                objetivo={objetivo}
                girando={juego.fase === 'girando'}
                puedeGirar={juego.puedeGirar}
                onGirar={manejarGirar}
                onFin={manejarFin}
                onTic={sonido.tic}
              />
            </div>

            <p className="text-center text-sm text-niebla-tenue">
              {juego.fase === 'girando' ? (
                'Girando…'
              ) : (
                <>
                  Pulsa GIRAR
                  <span className="hidden sm:inline"> o la barra espaciadora</span>
                </>
              )}
            </p>

            {/* Quiénes siguen en juego */}
            <ul className="flex max-w-4xl flex-wrap items-center justify-center gap-2">
              {jugadores.lista.map((p) => {
                const sigue = idsDisponibles.has(p.id);
                return (
                  <li
                    key={p.id}
                    className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 transition duration-300 ${
                      sigue
                        ? 'border-white/12 bg-white/[0.05] text-niebla'
                        : 'border-white/5 bg-transparent text-niebla-tenue/60'
                    }`}
                  >
                    <Avatar
                      participante={p}
                      className={`h-7 w-7 rounded-full transition duration-300 ${
                        sigue ? '' : 'opacity-40 grayscale'
                      }`}
                      claseIniciales="text-[0.6rem]"
                    />
                    <span
                      className={`text-sm ${sigue ? '' : 'line-through decoration-white/30'}`}
                    >
                      {p.nombre}
                    </span>
                  </li>
                );
              })}

              <li>
                <button
                  type="button"
                  onClick={() => setEditorAbierto(true)}
                  className="flex items-center gap-2 rounded-full border border-dashed border-white/20 py-2 pl-3 pr-3.5 text-sm text-niebla-tenue transition duration-200 hover:border-fucsia/60 hover:text-niebla"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z" />
                  </svg>
                  Editar jugadores
                </button>
              </li>
            </ul>
          </div>
        )}
      </main>

      <AnimatePresence>
        {juego.fase === 'resultado' && juego.participante && (
          <PantallaResultado
            key={juego.participante.id + String(juego.turnoNumero)}
            participante={juego.participante}
            reto={juego.reto}
            retos={RETOS}
            turnoTexto={contador}
            onSortear={manejarSortear}
            onSiguiente={manejarSiguiente}
            onTic={sonido.ticCarrete}
          />
        )}
      </AnimatePresence>

      <EditorJugadores
        abierto={editorAbierto}
        jugadores={jugadores}
        onCerrar={() => setEditorAbierto(false)}
      />
    </div>
  );
}
