import confetti from 'canvas-confetti';

/** Los mismos acentos que usa toda la interfaz. */
const COLORES = ['#7C3AED', '#A855F7', '#EC4899', '#F472B6', '#F59E0B', '#FBBF24'];

function movimientoReducido(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Estallido de celebración al revelar a la persona elegida. */
export function lanzarConfeti(): void {
  const suave = movimientoReducido();
  const base = { colors: COLORES, disableForReducedMotion: false } as const;

  confetti({
    ...base,
    particleCount: suave ? 40 : 130,
    spread: 78,
    startVelocity: 48,
    origin: { x: 0.5, y: 0.62 },
    scalar: 1.1,
    ticks: 220,
  });

  if (suave) return;

  // Dos chorros laterales, un pelín después, para llenar la pantalla ancha.
  window.setTimeout(() => {
    confetti({
      ...base,
      particleCount: 60,
      angle: 58,
      spread: 62,
      origin: { x: 0, y: 0.75 },
      startVelocity: 55,
    });
    confetti({
      ...base,
      particleCount: 60,
      angle: 122,
      spread: 62,
      origin: { x: 1, y: 0.75 },
      startVelocity: 55,
    });
  }, 160);
}

/** Lluvia final, cuando ya pasaron todos los participantes. */
export function lanzarConfetiFinal(): void {
  if (movimientoReducido()) {
    confetti({ colors: COLORES, particleCount: 60, spread: 90, origin: { y: 0.4 } });
    return;
  }

  const fin = Date.now() + 2200;
  const marco = () => {
    confetti({
      colors: COLORES,
      particleCount: 6,
      spread: 70,
      startVelocity: 32,
      origin: { x: Math.random(), y: -0.05 },
      gravity: 0.85,
      scalar: 1.05,
      ticks: 260,
    });
    if (Date.now() < fin) requestAnimationFrame(marco);
  };
  marco();
}
