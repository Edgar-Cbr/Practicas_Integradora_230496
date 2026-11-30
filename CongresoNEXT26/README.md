# CongresoNEXT26

Bitácora interactiva del 2.º Congreso Internacional NEXT UTXJ 2026.  
**Edgar Cabrera Velázquez · 230496 · IDGS 10A**

**[Ver la bitácora en GitHub Pages](https://edgar-cbr.github.io/Practicas_Integradora_230496/CongresoNEXT26/)**

## Uso

Abrir `index.html` en el navegador (o publicarlo mediante GitHub Pages). Permite navegar por la línea de tiempo horizontal del congreso (del lunes 23 al viernes 27 de noviembre de 2026), marcar asistencia por actividad, redactar o editar reflexiones con autoguardado en `localStorage`, activar efectos de sonido, exportar a Markdown (`.md`) e imprimir/guardar en PDF.

## Estructura

- `index.html`: Estructura principal de la bitácora interactiva.
- `css/styles.css`: Hoja de estilos responsiva (escritorio, móvil e impresión).
- `js/data.js`: Perfil del estudiante y catálogo completo de actividades del congreso (`window.NEXT`).
- `js/app.js`: Lógica de línea de tiempo con inercia, panel lateral, persistencia local, exportación `.md` y audio.
- `assets/img/`: Logotipo del congreso, avatar de perfil (`edgar.jpg`), itinerario y fotografías de ponentes (`speakers/`).
- `assets/audio/`: Efectos de sonido e hilo ambiental opcional.

Rama de desarrollo: `CongresoNEXT26`.
