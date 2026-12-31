# Pizzería Ro-ma — Guía de imágenes locales (`assets/`)

El sitio incluye fotografías online de respaldo para que se vea completo desde el primer momento. Si querés usar tus propias fotos, solo tenés que guardarlas dentro de la carpeta `assets/` respetando los nombres de la tabla.

**Extensiones aceptadas automáticamente:** `.jpg`, `.jpeg`, `.png` o `.webp` (el sitio detecta cualquiera de ellas).

## Nombres de archivo en `assets/`

| Archivo (sin extensión) | Ejemplo | Dónde se muestra |
| :--- | :--- | :--- |
| `portada` | `assets/portada.jpg` | Imagen de fondo principal de la portada (Hero). |
| `opcion-pedido` | `assets/opcion-pedido.jpg` | Tarjeta **"Te lo llevamos"** (hacer pedido / delivery). |
| `opcion-menu` | `assets/opcion-menu.jpg` | Tarjeta **"Elegí tranquilo"** (ver el menú). |
| `opcion-llamar` | `assets/opcion-llamar.jpg` | Tarjeta **"¿Preferís hablar?"** (llamar por teléfono). |
| `comida-1` a `comida-8` | `assets/comida-1.jpg` | Fotos de la sección **Galería** ("De nuestra cocina a tu mesa"). |

## Notas rápidas

- **Prioridad local:** Si existe el archivo en `assets/`, la página lo usa automáticamente en lugar de la foto online.
- **Galería:** Se cargan en orden secuencial desde `comida-1` hasta `comida-8` (si falta un número en el medio, corta ahí). Si todavía no agregaste ninguna foto `comida-*`, la galería muestra 6 imágenes de ejemplo.
- **Textos cortos de la galería:** Podés editar las etiquetas y títulos breves de cada foto desde el arreglo `GALLERY_CAPTIONS` al comienzo de `js/gallery.js`.
- **Recomendación de tamaño:** Para que carguen rápido y se vean nítidas, conviene usar imágenes horizontales de al menos `1200px` de ancho en formato `.webp` o `.jpg` optimizado.
