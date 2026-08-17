import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TIEMPOS, type Participante } from '../data/config';

/* Geometría en unidades del viewBox (400 x 400). */
const CX = 200;
const CY = 200;
const RADIO = 184;
const RADIO_CUBO = 62;

/** Acentos de la marca, alternados para que dos sectores vecinos no se confundan. */
const PALETA = [
  '#7C3AED',
  '#EC4899',
  '#F59E0B',
  '#A855F7',
  '#DB2777',
  '#FBBF24',
] as const;

type Color = (typeof PALETA)[number];

function colorSector(indice: number, total: number): Color {
  // Cuando el número de sectores deja el mismo color al principio y al final,
  // se rompe el empate en la costura.
  if (total > 1 && indice === total - 1 && total % PALETA.length === 1) {
    return PALETA[2];
  }
  return PALETA[indice % PALETA.length] ?? PALETA[0];
}

function colorTexto(hex: Color): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luz = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luz > 0.62 ? '#22102F' : '#FFFFFF';
}

const rad = (grados: number) => ((grados - 90) * Math.PI) / 180;
const mod360 = (v: number) => ((v % 360) + 360) % 360;

/** Punto del borde a `grados` medidos en sentido horario desde arriba. */
function punto(grados: number, radio: number): [number, number] {
  return [CX + radio * Math.cos(rad(grados)), CY + radio * Math.sin(rad(grados))];
}

function sectorPath(desde: number, hasta: number): string {
  const [x1, y1] = punto(desde, RADIO);
  const [x2, y2] = punto(hasta, RADIO);
  const arcoGrande = hasta - desde > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${x1} ${y1} A ${RADIO} ${RADIO} 0 ${arcoGrande} 1 ${x2} ${y2} Z`;
}

function recortar(nombre: string, max: number): string {
  return nombre.length > max ? `${nombre.slice(0, max - 1)}…` : nombre;
}

function movimientoReducido(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Orden de giro: cambia de identidad (`ficha`) en cada tirada. */
export type Objetivo = { indice: number; ficha: number };

type Props = {
  participantes: Participante[];
  objetivo: Objetivo | null;
  girando: boolean;
  puedeGirar: boolean;
  onGirar: () => void;
  onFin: () => void;
  onTic: (intensidad: number) => void;
};

export function Ruleta({
  participantes,
  objetivo,
  girando,
  puedeGirar,
  onGirar,
  onFin,
  onTic,
}: Props) {
  const grupoRef = useRef<SVGGElement | null>(null);
  const punteroRef = useRef<HTMLDivElement | null>(null);
  const rotacionRef = useRef(0);
  /**
   * Ángulo en el que quedó la ruleta al detenerse. Sirve para decidir qué
   * nombres hay que voltear: un sector que antes estaba a la derecha puede
   * terminar a la izquierda, y su texto quedaría de cabeza.
   */
  const [rotacionEnReposo, setRotacionEnReposo] = useState(0);

  // Callbacks siempre frescos sin reiniciar la animación en curso.
  const onFinRef = useRef(onFin);
  const onTicRef = useRef(onTic);
  onFinRef.current = onFin;
  onTicRef.current = onTic;

  const total = participantes.length;
  const paso = total > 0 ? 360 / total : 360;

  const aplicar = (angulo: number) => {
    grupoRef.current?.setAttribute(
      'transform',
      `rotate(${angulo.toFixed(3)} ${CX} ${CY})`,
    );
  };

  // Mantiene el ángulo tras cualquier re-render (cambia la lista de sectores).
  useLayoutEffect(() => {
    aplicar(rotacionRef.current);
  });

  const empujarPuntero = () => {
    const el = punteroRef.current;
    if (!el) return;
    el.style.transition = 'none';
    el.style.transform = 'rotate(-11deg)';
    requestAnimationFrame(() => {
      el.style.transition = 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'rotate(0deg)';
    });
  };

  useEffect(() => {
    if (!objetivo || total === 0) return;

    // El sector ya está decidido: la animación solo viaja hasta su ángulo.
    const centroSector = (objetivo.indice + 0.5) * paso;
    const desvio = (Math.random() - 0.5) * paso * 0.7;
    const inicio = rotacionRef.current;
    const vueltas =
      TIEMPOS.vueltasMinimas +
      Math.floor(Math.random() * (TIEMPOS.vueltasExtra + 1));
    const recorrido =
      vueltas * 360 + mod360(mod360(-centroSector + desvio) - mod360(inicio));
    const duracion = movimientoReducido() ? 1200 : TIEMPOS.giro;

    const t0 = performance.now();
    // Velocidad inicial de la curva de frenado (derivada de 1-(1-t)^4 en t=0).
    const velocidadPico = (recorrido / duracion) * 4;
    let cruceAnterior = Math.floor(inicio / paso);
    let anguloAnterior = inicio;
    let tiempoAnterior = t0;
    let raf = 0;

    const marco = (ahora: number) => {
      const t = Math.min(1, (ahora - t0) / duracion);
      const avance = 1 - Math.pow(1 - t, 4);
      const angulo = inicio + recorrido * avance;
      // Se guarda en cada cuadro: si React vuelve a pintar a mitad del giro
      // (por ejemplo al abrir los ajustes), la ruleta no salta hacia atrás.
      rotacionRef.current = angulo;
      aplicar(angulo);

      const cruce = Math.floor(angulo / paso);
      if (cruce !== cruceAnterior) {
        const dt = Math.max(1, ahora - tiempoAnterior);
        const velocidad = (angulo - anguloAnterior) / dt;
        const intensidad = Math.min(1, Math.max(0, velocidad / velocidadPico));
        cruceAnterior = cruce;
        onTicRef.current(intensidad);
        empujarPuntero();
      }
      anguloAnterior = angulo;
      tiempoAnterior = ahora;

      if (t < 1) {
        raf = requestAnimationFrame(marco);
      } else {
        rotacionRef.current = mod360(angulo);
        aplicar(rotacionRef.current);
        setRotacionEnReposo(rotacionRef.current);
        onFinRef.current();
      }
    };

    raf = requestAnimationFrame(marco);
    return () => cancelAnimationFrame(raf);
  }, [objetivo, paso, total]);

  const tamanoTexto = total > 14 ? 10 : total > 10 ? 12.5 : 15;
  const maxCaracteres = total > 12 ? 10 : 15;

  return (
    <div className="relative aspect-square w-full select-none">
      <svg
        viewBox="0 0 400 400"
        className="h-full w-full"
        style={{
          filter:
            'drop-shadow(0 22px 60px rgb(124 58 237 / 0.35)) drop-shadow(0 0 90px rgb(236 72 153 / 0.22))',
        }}
        role="img"
        aria-label={`Ruleta con ${total} ${total === 1 ? 'participante' : 'participantes'}`}
      >
        <defs>
          <linearGradient id="aroExterior" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="45%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <radialGradient id="luzRuleta" cx="32%" cy="18%" r="78%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.26" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
          </radialGradient>
          <radialGradient id="cubo" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#2A1740" />
            <stop offset="100%" stopColor="#0B0713" />
          </radialGradient>
        </defs>

        {/* Aro exterior luminoso */}
        <circle
          cx={CX}
          cy={CY}
          r={RADIO + 9}
          fill="none"
          stroke="url(#aroExterior)"
          strokeWidth="7"
          opacity="0.95"
        />
        <circle
          cx={CX}
          cy={CY}
          r={RADIO + 4}
          fill="none"
          stroke="rgba(11,7,19,0.9)"
          strokeWidth="4"
        />

        {/* Sectores: giran juntos */}
        <g ref={grupoRef}>
          {participantes.map((p, i) => {
            const color = colorSector(i, total);
            const desde = i * paso;
            const hasta = desde + paso;
            const centro = desde + paso / 2;
            // Se voltea según dónde queda el sector EN PANTALLA, no en la rueda.
            const invertir = mod360(centro + rotacionEnReposo) > 180;
            const distancia = RADIO * 0.88;
            const texto = colorTexto(color);

            return (
              <g key={p.id}>
                {total === 1 ? (
                  <circle cx={CX} cy={CY} r={RADIO} fill={color} />
                ) : (
                  <path
                    d={sectorPath(desde, hasta)}
                    fill={color}
                    stroke="rgba(11,7,19,0.35)"
                    strokeWidth="1.5"
                  />
                )}
                <g
                  transform={`rotate(${centro + (invertir ? 90 : -90)} ${CX} ${CY})`}
                >
                  <text
                    x={invertir ? CX - distancia : CX + distancia}
                    y={CY}
                    textAnchor={invertir ? 'start' : 'end'}
                    dominantBaseline="central"
                    fontSize={tamanoTexto}
                    fill={texto}
                    stroke={texto === '#FFFFFF' ? 'rgba(0,0,0,0.22)' : 'none'}
                    strokeWidth={texto === '#FFFFFF' ? 2.5 : 0}
                    style={{
                      paintOrder: 'stroke',
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      letterSpacing: '0.01em',
                    }}
                  >
                    {recortar(p.nombre, maxCaracteres)}
                  </text>
                </g>
              </g>
            );
          })}
        </g>

        {/* Luz fija: no gira con la rueda, así el foco parece de la sala */}
        <circle
          cx={CX}
          cy={CY}
          r={RADIO}
          fill="url(#luzRuleta)"
          pointerEvents="none"
        />
        <circle
          cx={CX}
          cy={CY}
          r={RADIO}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />

        {/* Hueco central */}
        <circle cx={CX} cy={CY} r={RADIO_CUBO + 6} fill="url(#cubo)" />
        <circle
          cx={CX}
          cy={CY}
          r={RADIO_CUBO + 6}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1"
        />
      </svg>

      {/* Puntero: se sacude en cada tic */}
      <div
        ref={punteroRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2"
        style={{ transformOrigin: '50% 10%', width: '11%', top: '-2.5%' }}
      >
        <svg viewBox="0 0 44 62" className="w-full">
          <defs>
            <linearGradient id="puntero" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <path
            d="M22 60 L3 17 A21 15 0 0 1 41 17 Z"
            fill="url(#puntero)"
            stroke="rgba(11,7,19,0.55)"
            strokeWidth="2"
            style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.55))' }}
          />
          <circle cx="22" cy="14" r="4.5" fill="rgba(11,7,19,0.45)" />
        </svg>
      </div>

      {/* Botón central */}
      <button
        type="button"
        onClick={onGirar}
        disabled={!puedeGirar}
        aria-label={girando ? 'Girando la ruleta' : 'Girar la ruleta'}
        className={`absolute left-1/2 top-1/2 flex h-[29%] w-[29%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 transition duration-200 ${
          puedeGirar
            ? 'anima-pulso cursor-pointer hover:scale-105 active:scale-[0.97]'
            : 'cursor-default opacity-80'
        }`}
        style={{
          background: girando
            ? 'radial-gradient(circle at 50% 30%, #3B1D63, #150C24)'
            : 'radial-gradient(circle at 50% 25%, #A855F7, #7C3AED 45%, #DB2777 100%)',
        }}
      >
        <span
          className="titular text-white"
          style={{
            fontSize: 'clamp(1rem, 2.1vw, 1.6rem)',
            letterSpacing: '0.06em',
          }}
        >
          {girando ? '···' : 'GIRAR'}
        </span>
      </button>
    </div>
  );
}
