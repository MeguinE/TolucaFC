# DESIGN.md: Toluca Altas Montañas

## Dirección: "Noche de estadio"
Se parte de la identidad de `main` (fondo oscuro, rojo Toluca, Geist) y se sube el oficio: titulares enormes en tipografía condensada, fotografía a sangre con luz roja, texturas de grano, bloques de color a todo el ancho y movimiento con intención. La landing alterna secciones oscuras con un bloque rojo de campeonato para marcar ritmo.

Se evita lo que delata una plantilla: etiquetas encima de los títulos, títulos bicolor con degradado, tarjetas de cristal apiladas en todas partes y brillos decorativos sin fuente de luz. El cristal solo se usa donde cumple una función (barra superior al hacer scroll, franja de datos del hero y el formulario sobre la foto).

## Color
| Token | Valor | Uso |
|---|---|---|
| `ink` | `#15100F` | Fondo base |
| `ink-2` | `#201917` | Superficies elevadas |
| `rojo` | `#D50032` | Acción principal, bloque rojo, cinta de valores |
| `rojo-hover` | `#B30029` | Hover de la acción |
| `rojo-claro` | `#FF5A74` | Rojo como texto o borde sobre fondo oscuro (6.4:1) |
| Blanco | `#FAFAFA` | Texto principal; secundario mínimo `white/70` |

Luz: el rojo aparece como fuente de luz desde una esquina (resplandor desenfocado) y como bloque sólido. Nunca como texto corrido.

## Tipografía
- **Display:** Barlow Condensed 700/800, mayúsculas, interlineado 0.86 a 0.95. Titulares de sección entre 2.75 y 5.5 rem. El hero llega a 11 rem.
- **Contraste de trazo:** una línea del titular va en contorno (`text-outline`) para jugar con la línea sólida.
- **Cuerpo y UI:** Geist 400/500/600. Mínimo 14 px en interfaz y 16 px en texto corrido. Medida máxima de 65 caracteres.

## Composición
- Hero a pantalla completa con titular anclado abajo a la izquierda, franja de datos y un solo CTA principal.
- Cinta de valores en rojo, a todo el ancho, como corte entre hero y contenido.
- "Nosotros": fotografía con marco desfasado, palabra gigante en contorno de fondo.
- Categorías: tarjetas con foto, etiqueta de años y horarios por sede.
- Registro: formulario sobre cristal oscuro, con la foto del estadio atenuada detrás.
- Pie: palabra gigante en contorno y franja roja superior.
- Radios: 8 px en controles, 16 px en tarjetas. Objetivos táctiles de 44 px o más.

## Movimiento
Un lenguaje, con curva `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out exponencial).
- **Carga del hero:** zoom lento de la foto (2.4 s), titular que sube por líneas con 120 ms de desfase, línea roja que crece.
- **Scroll:** cada bloque aparece una sola vez (opacidad y 28 px), con 90 ms de desfase entre hermanos.
- **Cinta de valores:** desplazamiento lento de 38 s, se pausa al pasar el cursor.
- **Hover (solo con puntero fino):** barrido de luz en los botones principales, elevación y zoom de foto en categorías.
- **Estados:** la categoría detectada entra con un pop de 260 ms. La confirmación del registro dibuja una palomita.
- **Reduced motion:** sin desplazamientos ni zoom. Quedan fundidos cortos. La cinta se detiene y envuelve.
- Nada de animación en acciones frecuentes del panel de administración.

## Admin (modo Operate)
Mismo lenguaje, sin teatro: fondo oscuro con un resplandor rojo, paneles de cristal tenue, tarjetas de resumen con número en display, tabla semántica, chips de categoría y avatar con inicial. La barra lateral lleva la franja roja.
