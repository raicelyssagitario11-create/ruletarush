# Ruleta del Intercambio

Juego para una reunión de amigos. La ruleta elige a una persona, y una lista de
retos decide qué tiene que hacer esa persona sobre el amigo que le tocó en el
intercambio de regalos. Pensado para verse en una tele o un proyector.

Vite + React 19 + TypeScript · Tailwind CSS v4 · Framer Motion · canvas-confetti.
Sin backend y sin base de datos: todo corre en tu máquina.

---

## Cómo correr el proyecto

```bash
npm install     # solo la primera vez
npm run dev
```

Abre la dirección que imprime la terminal (normalmente <http://localhost:5173>).

**Para jugar desde el móvil**: la terminal imprime también una línea `Network:`
con una dirección tipo `http://192.168.1.x:5173`. Ábrela en el teléfono estando
en el mismo wifi que el ordenador. El ordenador tiene que quedarse con
`npm run dev` corriendo.

Otros comandos:

| Comando             | Para qué sirve                                    |
| ------------------- | ------------------------------------------------- |
| `npm run dev`       | Servidor de desarrollo con recarga en caliente.   |
| `npm run typecheck` | Revisa los tipos sin compilar.                    |
| `npm run build`     | Genera la versión de producción en `dist/`.       |
| `npm run preview`   | Sirve lo que hay en `dist/` para probarlo.        |

---

## Editar jugadores desde el juego (lo más cómodo)

Botón **Editar jugadores**, debajo de la ruleta o dentro del panel del
engranaje. Desde ahí, sin tocar código:

- **Cambiar un nombre**: escribe en el campo. Se guarda solo.
- **Poner una foto**: toca la foto redonda y elige un archivo de tu equipo o
  del móvil. Se recorta al centro y se reduce a 480 × 480 px antes de
  guardarla, así que no importa que la foto original pese varios MB.
- **Quitar una foto**: la ✕ sobre la foto. Vuelve al círculo con iniciales.
- **Agregar o quitar gente**: “Agregar jugador” y el icono de papelera.
  **Mínimo 2, máximo 10.** Al llegar al tope, los botones se desactivan.
- **Volver a la lista del archivo**: “Restaurar lista original”.

Lo que edites queda guardado **en el navegador** (localStorage), así que
sobrevive a recargar la página, pero es de ese navegador y ese equipo. Se
mantiene la partida en curso: si agregas a alguien cuando la ronda ya había
terminado, la ruleta se vuelve a abrir para el que falta.

> Mientras no uses el editor, manda la lista de `src/data/config.ts`. En cuanto
> lo uses, manda la copia del navegador. Para volver al archivo, usa
> “Restaurar lista original”.

---

## Dónde poner las fotos (si prefieres archivos)

Alternativa al editor: dejar las fotos en `public/fotos/` y referenciarlas desde
`config.ts`. Útil si quieres que la lista viaje con el proyecto en vez de vivir
en un navegador.

Un archivo por persona:

```
public/fotos/ana.jpg
public/fotos/carlos.jpg
```

- Recorte **cuadrado** (se muestran en círculo, se ve el centro).
- Mínimo 400 × 400 px; para proyector, 800 × 800 px se ve mejor.
- Nombres de archivo sin espacios ni acentos.

**Si falta una foto no pasa nada:** el juego muestra un círculo con degradado y
las iniciales de la persona. Puedes jugar sin ninguna foto.

---

## Cómo editar participantes y retos

Todo el contenido vive en **`src/data/config.ts`**. Es el único archivo que
necesitas tocar. Los **retos solo se editan aquí**; los jugadores puedes
editarlos aquí o desde el juego.

### Participantes

```ts
export const PARTICIPANTES: Participante[] = [
  { id: 'p1', nombre: 'Ana',    foto: '/fotos/ana.jpg' },
  { id: 'p2', nombre: 'Carlos', foto: '/fotos/carlos.jpg' },
];
```

- `id`: identificador único, interno. No se muestra.
- `nombre`: lo que se lee en la ruleta y en la pantalla del ganador.
- `foto`: la ruta empieza en `/fotos/`, **sin** escribir `public/`.

Para agregar a alguien, copia una línea y cámbiale el `id`. Para quitarlo, borra
su línea. La ruleta se reparte sola entre los que queden. El rango admitido es
de **2 a 10 jugadores** (`LIMITES` en el mismo archivo).

### Retos

```ts
export const RETOS: Reto[] = [
  {
    id: 'r1',
    emoji: '🎨',
    titulo: 'Cartoon gemelo',
    descripcion: 'Busca una imagen, caricatura o personaje que se le parezca y muéstralo.',
  },
];
```

- `titulo`: corto. Es lo que pasa rápido en el sorteo tipo tragamonedas.
- `descripcion`: la instrucción completa que queda en pantalla. Escríbela
  hablándole a quien salió en la ruleta.

### Ajustes por defecto y ritmo

En el mismo archivo, más abajo:

- `AJUSTES_INICIALES`: con qué valores arranca la partida (no repetir personas,
  no repetir retos, sonido).
- `TIEMPOS`: duración del giro, vueltas, pausa antes del sorteo del reto.

Los cambios se ven al guardar, sin reiniciar el servidor.

---

## Cómo se juega

1. **GIRAR** (o la barra espaciadora). La ruleta arranca rápido y frena suave.
2. Se detiene, salta el confeti y aparece la persona a pantalla completa.
3. Un segundo y medio después arranca el sorteo del reto.
4. **Siguiente turno** cierra el turno y saca a esa persona de la ruleta.
   **Repetir reto** vuelve a sortear sin cambiar de persona.
5. Cuando ya pasaron todos, sale el resumen de la ronda con un botón
   **Reiniciar**.

### Atajos

| Tecla      | Acción             |
| ---------- | ------------------ |
| `Espacio`  | Girar la ruleta    |
| `Esc`      | Cerrar el turno    |

### Panel de ajustes (el engranaje, arriba a la derecha)

- **No repetir personas** (activado): quien ya jugó sale de la ruleta y la
  partida termina cuando pasaron todos. Si lo apagas, la ronda no se acaba
  nunca y el contador solo cuenta turnos.
- **No repetir retos** (desactivado): cada reto sale una sola vez. Cuando se
  agota la lista, se vuelve a abrir entera.
- **Sonido**: los tics de la ruleta y el acorde de la revelación. Se generan con
  la Web Audio API, no hay archivos de audio.
- **Reiniciar todo**: borra los turnos jugados y devuelve a todos a la ruleta.

---

## Estructura

```
src/
  data/config.ts              ← participantes, retos y ajustes (edita aquí)
  hooks/
    useJuego.ts               ← turnos, quién sigue disponible, qué retos salieron
    useParticipantes.ts       ← lista de jugadores, límites 2–10 y guardado
    useSonido.ts              ← toggle de sonido sobre el motor de audio
  lib/
    sonido.ts                 ← tics y acorde con Web Audio API
    confeti.ts                ← estallidos de canvas-confetti
    almacenamiento.ts         ← la lista editada, guardada en el navegador
    imagen.ts                 ← recorte y reescalado de las fotos subidas
  components/
    Ruleta.tsx                ← rueda SVG, giro y tics sincronizados
    EditorJugadores.tsx       ← nombres, fotos y alta/baja de jugadores
    PantallaResultado.tsx     ← revelación de la persona y orquestación del turno
    SorteoRetos.tsx           ← carrete de retos tipo tragamonedas
    PanelAjustes.tsx          ← panel del engranaje
    PantallaFinal.tsx         ← resumen de la ronda
    Avatar.tsx                ← foto con respaldo de iniciales
    Fondo.tsx                 ← degradados y luces del fondo
public/fotos/                 ← aquí van las fotos
```

Detalle de implementación: la persona ganadora **se decide antes** de animar, y
la ruleta viaja hasta ese ángulo. Nunca hay desfase entre lo que se ve y el
resultado. Lo mismo con el reto y el carrete.
