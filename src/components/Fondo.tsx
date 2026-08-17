/**
 * Atmósfera de la sala: degradado radial profundo, dos luces difusas que
 * se mueven muy lento y una malla de puntos casi invisible que da textura.
 * Todo es decorativo, por eso queda fuera del árbol accesible.
 */
export function Fondo() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-noche" />

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 8%, #241041 0%, #14082400 55%), radial-gradient(80% 60% at 50% 120%, #2a0b2e 0%, #0b071300 70%)',
        }}
      />

      <div
        className="anima-deriva-a absolute -left-[18vw] top-[6vh] h-[52vw] w-[52vw] rounded-full opacity-55 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, #7C3AED 0%, #7C3AED00 68%)',
        }}
      />
      <div
        className="anima-deriva-b absolute -right-[14vw] bottom-[-10vh] h-[48vw] w-[48vw] rounded-full opacity-50 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle at 60% 60%, #EC4899 0%, #EC489900 68%)',
        }}
      />
      <div
        className="anima-deriva-a absolute right-[22vw] top-[-12vh] h-[26vw] w-[26vw] rounded-full opacity-30 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, #F59E0B 0%, #F59E0B00 70%)',
          animationDuration: '38s',
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.22) 1px, transparent 0)',
          backgroundSize: '38px 38px',
          maskImage:
            'radial-gradient(80% 70% at 50% 45%, #000 0%, transparent 75%)',
          WebkitMaskImage:
            'radial-gradient(80% 70% at 50% 45%, #000 0%, transparent 75%)',
        }}
      />
    </div>
  );
}
