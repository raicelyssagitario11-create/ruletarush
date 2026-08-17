/**
 * Motor de sonido sintético. Todo se genera con la Web Audio API:
 * no hay archivos de audio en el proyecto.
 *
 * - `tic()`   : chasquido corto cada vez que la ruleta pasa un sector.
 *               La frecuencia baja conforme la ruleta desacelera.
 * - `revelacion()` : acorde ascendente al mostrar el resultado.
 */

type ConstructorAudio = new () => AudioContext;

function obtenerConstructor(): ConstructorAudio | undefined {
  if (typeof window === 'undefined') return undefined;
  const nativo = window.AudioContext as ConstructorAudio | undefined;
  if (nativo) return nativo;
  const conPrefijo = window as unknown as {
    webkitAudioContext?: ConstructorAudio;
  };
  return conPrefijo.webkitAudioContext;
}

export class MotorSonido {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ultimoTic = 0;

  /** Crea (o reanuda) el contexto. Solo funciona tras un gesto del usuario. */
  private preparar(): { ctx: AudioContext; master: GainNode } | null {
    if (!this.ctx) {
      const Ctor = obtenerConstructor();
      if (!Ctor) return null;
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.master ? { ctx: this.ctx, master: this.master } : null;
  }

  /**
   * Chasquido de la ruleta.
   * @param intensidad 0 = casi detenida (grave y suave), 1 = a toda velocidad (agudo).
   */
  tic(intensidad: number): void {
    const audio = this.preparar();
    if (!audio) return;
    const { ctx, master } = audio;

    // Evita solapar cientos de tics si la ruleta va muy rápido.
    if (ctx.currentTime - this.ultimoTic < 0.022) return;
    this.ultimoTic = ctx.currentTime;

    const v = Math.min(1, Math.max(0, intensidad));
    const t = ctx.currentTime;
    const frecuencia = 360 + 820 * v;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(frecuencia, t);
    osc.frequency.exponentialRampToValueAtTime(frecuencia * 0.55, t + 0.05);

    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.value = frecuencia * 1.4;
    filtro.Q.value = 1.6;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.05 + 0.06 * v, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

    osc.connect(filtro).connect(env).connect(master);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  /** Acorde ascendente y brillante para la revelación del ganador. */
  revelacion(): void {
    const audio = this.preparar();
    if (!audio) return;
    const { ctx, master } = audio;
    const t0 = ctx.currentTime + 0.02;

    // Do5 – Mi5 – Sol5 – Do6
    const notas = [523.25, 659.25, 783.99, 1046.5];

    notas.forEach((nota, i) => {
      const inicio = t0 + i * 0.085;
      const duracion = 1.1 - i * 0.1;

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = nota;

      const brillo = ctx.createOscillator();
      brillo.type = 'sine';
      brillo.frequency.value = nota * 2;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, inicio);
      env.gain.exponentialRampToValueAtTime(0.13, inicio + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);

      const envBrillo = ctx.createGain();
      envBrillo.gain.setValueAtTime(0.0001, inicio);
      envBrillo.gain.exponentialRampToValueAtTime(0.035, inicio + 0.02);
      envBrillo.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion * 0.6);

      osc.connect(env).connect(master);
      brillo.connect(envBrillo).connect(master);

      osc.start(inicio);
      osc.stop(inicio + duracion + 0.05);
      brillo.start(inicio);
      brillo.stop(inicio + duracion + 0.05);
    });

    // Colchón grave que sostiene el acorde.
    const grave = ctx.createOscillator();
    grave.type = 'sine';
    grave.frequency.value = 130.81;
    const envGrave = ctx.createGain();
    envGrave.gain.setValueAtTime(0.0001, t0);
    envGrave.gain.exponentialRampToValueAtTime(0.07, t0 + 0.05);
    envGrave.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
    grave.connect(envGrave).connect(master);
    grave.start(t0);
    grave.stop(t0 + 1.5);
  }

  /** Chasquido seco y bajo para el carrete de retos. */
  ticCarrete(intensidad: number): void {
    this.tic(intensidad * 0.55);
  }
}
