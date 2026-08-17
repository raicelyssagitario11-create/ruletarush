import { useState } from 'react';
import type { Participante } from '../data/config';

/** Degradados de respaldo. Cada persona recibe siempre el mismo. */
const DEGRADADOS: readonly [string, string][] = [
  ['#7C3AED', '#EC4899'],
  ['#EC4899', '#F59E0B'],
  ['#A855F7', '#F472B6'],
  ['#F59E0B', '#EC4899'],
  ['#6D28D9', '#A855F7'],
  ['#DB2777', '#7C3AED'],
];

function huella(texto: string): number {
  let h = 0;
  for (let i = 0; i < texto.length; i += 1) {
    h = (h * 31 + texto.charCodeAt(i)) % 9973;
  }
  return h;
}

/** Hasta dos iniciales. 'María José' -> 'MJ', 'Amigo 1' -> 'A1'. */
export function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return '?';
  const letras = palabras.slice(0, 2).map((p) => p.charAt(0));
  return letras.join('').toUpperCase();
}

type Props = {
  participante: Participante;
  /** Clases del contenedor. Debe definir tamaño y forma. */
  className?: string;
  /** Tamaño tipográfico de las iniciales cuando no hay foto. */
  claseIniciales?: string;
};

/**
 * Foto del participante. Si el archivo no existe o falla la carga,
 * cae en un círculo con degradado e iniciales: la app nunca se ve rota.
 */
export function Avatar({
  participante,
  className = '',
  claseIniciales = 'text-4xl',
}: Props) {
  // Se guarda QUÉ imagen falló, no un simple "falló". Así, si la persona sube
  // una foto nueva, se intenta cargar aunque la anterior no existiera.
  const [fotoFallida, setFotoFallida] = useState<string | null>(null);
  const par = DEGRADADOS[huella(participante.id) % DEGRADADOS.length] ?? [
    '#7C3AED',
    '#EC4899',
  ];
  const mostrarFoto =
    Boolean(participante.foto) && fotoFallida !== participante.foto;

  return (
    <div
      className={`relative overflow-hidden bg-noche-2 ${className}`}
      style={
        mostrarFoto
          ? undefined
          : { backgroundImage: `linear-gradient(140deg, ${par[0]}, ${par[1]})` }
      }
    >
      {mostrarFoto ? (
        <img
          src={participante.foto}
          alt={participante.nombre}
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFotoFallida(participante.foto)}
          draggable={false}
        />
      ) : (
        <span
          aria-hidden="true"
          className={`titular absolute inset-0 flex items-center justify-center text-white/95 ${claseIniciales}`}
          style={{ textShadow: '0 2px 18px rgb(0 0 0 / 0.35)' }}
        >
          {iniciales(participante.nombre)}
        </span>
      )}
    </div>
  );
}
