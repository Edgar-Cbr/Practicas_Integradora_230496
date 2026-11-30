# CongresoNEXT26

Bitácora editorial interactiva del **2.º Congreso Internacional NEXT UTXJ 2026**.  
**Edgar Cabrera Velázquez · 230496 · IDGS 10A**

**[Ver la bitácora en GitHub Pages](https://edgar-cbr.github.io/Practicas_Integradora_230496/CongresoNEXT26/)**

## Diseño y funcionalidades

- **Dashboard Bento & Agenda Cronológica:** Conmutador entre vista en cuadrícula Bento y vista cronológica vertical, con paleta **Cyber Indigo & Amber** en tema oscuro y **Editorial Cobalt** en tema claro.
- **Analítica en tiempo real:** Anillo de progreso SVG, porcentaje global de avance, total de palabras redactadas y desglose por categoría (*Conferencias*, *Magistrales*, *Talleres*, *Demostración*).
- **Navegación y búsqueda:** Pestañas por jornada (Lunes 23 a Viernes 27 o vista completa `Todos`), filtros por estado/tipo y buscador instantáneo por tema o ponente.
- **Editor lateral con autoguardado:** Drawer flotante para marcar asistencia y editar conclusión personal, puntos de interés y meta personal con persistencia en `localStorage`.
- **Exportación y audio:** Descarga de la bitácora en Markdown (`NEXT26_Edgar_Cabrera_230496.md`), impresión optimizada a PDF y efectos de sonido opcionales.

## Estructura

- `index.html`: Estructura del dossier interactivo (barra superior, Bento hero, barra de filtros, tablero y panel lateral).
- `css/styles.css`: Sistema visual Bento con temas oscuro/claro, vistas Mosaico/Agenda, diseño responsivo e impresión.
- `js/data.js`: Perfil del estudiante y catálogo completo de actividades del congreso (`window.NEXT`).
- `js/app.js`: Lógica de filtrado, búsqueda, cambio de vista/tema, persistencia local, exportación `.md` y audio.
- `assets/img/`: Logotipo del congreso, avatar de perfil (`edgar.jpg`), itinerario y fotografías de ponentes (`speakers/`).
- `assets/audio/`: Efectos de sonido y audio ambiental opcional.

Rama de desarrollo: `CongresoNEXT26`.
