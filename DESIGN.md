# DESIGN.md: Toluca Altas Montañas

## Dirección: "Cartel de día de partido"
La landing se lee como el cartel y el programa de un partido: titulares condensados en mayúsculas, bloques planos de rojo, tinta y papel, y la foto del equipo sin tapar. Sin cristal esmerilado, sin tarjetas dentro de tarjetas, sin degradados decorativos. El diagnóstico previo mostró una landing toda oscura con el mismo patrón en cada sección (etiqueta, título bicolor, párrafo, tarjetas translúcidas). La nueva dirección alterna superficies (tinta, papel, rojo) para que cada sección tenga su propio peso.

**Razón de la luz.** Los padres abren la página en el celular, a menudo en la calle. Las secciones de lectura y el formulario van sobre papel claro, que se lee mejor con sol. El hero y el pie van en tinta, para que la foto y el escudo tengan fuerza.

**Admin (modo Operate).** Superficies planas en tinta, bordes finos, un solo rojo para la acción principal. La densidad y la legibilidad mandan sobre la expresión.

## Color
| Token | Valor | Uso |
|---|---|---|
| `ink` | `#15100F` | Fondo oscuro (hero, pie, admin) |
| `ink-2` | `#201917` | Superficies elevadas sobre tinta |
| `paper` | `#F5EFE6` | Fondo claro de lectura y formulario |
| `paper-2` | `#EBE3D6` | Bandas y campos sobre papel |
| `text-paper` | `#1B1514` | Texto principal sobre papel |
| `muted-paper` | `#5E544E` | Texto secundario sobre papel (6.5:1) |
| `rojo` | `#D50032` | Acción principal, fondo rojo, blanco encima (5.3:1) |
| `rojo-hover` | `#B30029` | Hover de la acción |
| `rojo-texto` | `#B0002A` | Rojo como texto sobre papel (6.2:1) |
| `rojo-claro` | `#FF5A74` | Rojo como texto sobre tinta (6.4:1) |
| `ok` | `#1E7A46` / `#5BD68A` | Éxito sobre papel / sobre tinta |

Reglas: el texto secundario sobre tinta usa `white/70` o más. El rojo ocupa superficies o acciones, no párrafos.

## Tipografía
- **Display:** Barlow Condensed 700/800, mayúsculas, interlineado 0.95 a 1.0, tracking 0 a 0.01em. Solo en titulares y números grandes.
- **Cuerpo y UI:** Geist 400/500/600. Etiquetas de campo en 600. Nada de `extrabold` en cuerpo ni en botones.
- **Escala:** 12 / 14 / 16 / 18 / 24 / 36 / `clamp(3rem, 9vw, 7rem)`. Mínimo 12 px (solo metadatos); el texto corrido va en 16 px.
- Medida de lectura máxima de 65 caracteres en párrafos.

## Espaciado y forma
- Secciones con `py-20 md:py-28`. Separación fuerte entre secciones, compacta dentro de ellas.
- Radios: 6 px en controles, 10 px en superficies. Nada de `rounded-3xl`.
- Sombras: solo en el selector abierto y el botón de WhatsApp, con desplazamiento y desenfoque suave.
- Objetivos táctiles de 44 px como mínimo.

## Componentes
- **Botón primario:** rojo plano, texto blanco, 48 px de alto. Un solo primario por vista.
- **Botón secundario:** borde 1 px, sin relleno. **Terciario:** texto subrayado.
- **Campo:** etiqueta visible encima, fondo `paper-2` sobre papel, borde 1 px, foco con anillo rojo de 2 px y desplazamiento de 2 px. Error: texto bajo el campo, `aria-describedby`.
- **Iconos:** lucide-react, trazo 1.75. Sin emoji como iconos.

## Movimiento
- Un solo momento: entrada del hero al cargar (opacidad y 12 px de subida, 500 ms, ease-out exponencial).
- Interacciones: 150 ms, solo `transform` y `opacity`, `color` y `background-color`.
- Sin animaciones infinitas. Sin inclinación 3D. `prefers-reduced-motion` conserva los cambios de estado sin desplazamiento.

## Qué no se hace
Etiquetas encima de los títulos. Títulos con dos colores. Tarjetas translúcidas con desenfoque. Gradiente de texto. Barras de color en el borde de una tarjeta.
