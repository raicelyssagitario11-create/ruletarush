/** Lado del recorte cuadrado que se guarda, en píxeles. */
const LADO = 480;

/**
 * Convierte la foto elegida en un cuadrado pequeño listo para guardar.
 *
 * Se recorta al centro y se reescala antes de convertir a data URL: una foto
 * de 4 MB del móvil quedaría enorme en el almacenamiento del navegador, y así
 * pesa unos 60 KB sin que se note en pantalla.
 */
export async function fotoADataUrl(archivo: File): Promise<string> {
  const bitmap = await createImageBitmap(archivo, {
    imageOrientation: 'from-image',
  });

  try {
    const lado = Math.min(bitmap.width, bitmap.height);
    const lienzo = document.createElement('canvas');
    lienzo.width = LADO;
    lienzo.height = LADO;

    const ctx = lienzo.getContext('2d');
    if (!ctx) throw new Error('El navegador no permitió procesar la imagen.');

    ctx.drawImage(
      bitmap,
      (bitmap.width - lado) / 2,
      (bitmap.height - lado) / 2,
      lado,
      lado,
      0,
      0,
      LADO,
      LADO,
    );

    return lienzo.toDataURL('image/jpeg', 0.82);
  } finally {
    bitmap.close();
  }
}
