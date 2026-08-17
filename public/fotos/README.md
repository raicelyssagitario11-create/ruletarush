# Fotos de los participantes

Deja aquí las fotos de la gente que juega. Un archivo por persona.

> ¿Prefieres no tocar archivos? Dentro del juego, el botón **Editar jugadores**
> deja subir cada foto desde tu equipo o tu móvil, y la guarda en el navegador.
> Esta carpeta es la alternativa: sirve para que las fotos viajen con el
> proyecto.

## Cómo se conectan con el juego

En `src/data/config.ts`, cada participante tiene un campo `foto` con la ruta
del archivo **empezando en `/fotos/`**:

```ts
{ id: 'p1', nombre: 'Ana', foto: '/fotos/ana.jpg' }
```

Ese `foto: '/fotos/ana.jpg'` corresponde al archivo `public/fotos/ana.jpg`.
No escribas `public/` en la ruta: en producción esta carpeta es la raíz del sitio.

## Recomendaciones

- Formato: `.jpg`, `.png` o `.webp`.
- Recorte **cuadrado** (la foto se muestra en un círculo, el centro es lo que se ve).
- Mínimo 400 × 400 px. Para proyector, 800 × 800 px se ve mejor.
- Nombres de archivo sin espacios ni acentos: `maria-jose.jpg`, no `María José.jpg`.

## Si falta una foto

No pasa nada. Cuando el archivo no existe o no carga, el juego muestra un
círculo con degradado y las iniciales de la persona. Puedes empezar a jugar
sin ninguna foto y agregarlas después.
