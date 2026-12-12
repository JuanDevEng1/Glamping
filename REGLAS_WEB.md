# Reglas de interfaz web · Lauburu Glamping

Estas reglas documentan los tokens y patrones presentes en `frontend/app/globals.css` y los componentes de interfaz existentes. Si una regla cambia, actualizar primero el token o componente de referencia y después sus usos; no crear excepciones locales sin una necesidad justificada.

## 1. Principios

- Diseñar mobile-first y validar tanto móvil como escritorio.
- Mantener una interfaz cálida, clara, tranquila y coherente con la identidad de Lauburu.
- Usar español, tutear y evitar urgencia falsa, promesas no verificadas y textos extensos en mayúsculas.
- Priorizar semántica HTML, navegación por teclado, contraste accesible y estados de foco visibles.

## 2. Colores

Usar los tokens CSS/Tailwind definidos en `frontend/app/globals.css`; no introducir colores hexadecimales directos en componentes.

| Token | Valor | Uso de referencia |
| --- | --- | --- |
| `verde` | `#2f4a3a` | Color primario, encabezados, fondos oscuros y texto sobre fondos claros. |
| `cafe` | `#5b3a29` | Texto de lectura sobre fondo claro. |
| `terracota` | `#b5563a` | CTA y acentos. |
| `terracota-oscuro` | `#9e4a31` | Hover del CTA y texto pequeño de acento. |
| `crema` | `#f3ebdd` | Fondo principal y texto sobre fondos oscuros. |
| `miel` | `#d9a441` | Detalles, bordes y acentos puntuales. |
| `niebla` | `#c9d1cb` | Divisores, placeholders y superficies secundarias. |
| `blanco` | `#ffffff` | Superficie de tarjetas sobre crema. |
| `verde-hoja` | `#3a5747` | Detalles decorativos sobre verde. |
| `verde-tinte` | `#e4e9e5` | Fondo sutil de secciones alternas. |

Comprobar el contraste de texto y controles al elegir combinaciones; no asumir que un color de acento sirve para texto pequeño sobre cualquier fondo.

## 3. Tipografía

- Usar **Lora** (`font-serif`) para títulos y énfasis editoriales.
- Usar **Poppins** (`font-sans`) para cuerpo, controles y navegación.
- Reutilizar la escala fluida definida en `globals.css`: `text-h1`, `text-h2`, `text-h3`, `text-body`, `text-small`, `text-button`, `text-menu` y `text-overline`.
- Mantener párrafos legibles y de ancho moderado; el patrón de contenido existente usa hasta `65ch`.

## 4. Forma, espaciado y elevación

- Radios disponibles: `rounded-full` para botones y chips, `rounded-card` (12 px) para tarjetas e imágenes, `rounded-block` (16 px) para bloques destacados y `rounded-sm` (8 px) para detalles pequeños.
- Usar los espaciados Tailwind y patrones existentes; por ejemplo, las secciones usan `py-12` en móvil y `md:py-24` en pantallas mayores.
- La sombra definida es `shadow-soft`, reservada para elementos flotantes como el encabezado con desplazamiento. No añadir sombras arbitrarias.
- Evitar valores sueltos de color, radio o sombra que dupliquen los tokens.

## 5. Componentes

### Botones

- Reutilizar `claseBoton` de `frontend/components/ui.tsx`.
- Variantes existentes: `primario`, `secundario`, `sobreVerde`, `texto` y `textoSobreVerde`.
- Los botones de acción tienen forma de píldora y una altura normal de 48 px o compacta de 44 px (en escritorio puede crecer a 48 px).
- Los elementos interactivos muestran cursor de mano y una respuesta suave de color o elevación; respetar siempre el cursor y estilo de elementos deshabilitados. Las fotos reales pueden hacer un zoom interior sutil, recortado por su contenedor; no presentar los marcadores de foto como enlaces.
- Respetar `prefers-reduced-motion` en efectos de hover, transiciones y transformaciones.
- Usar `<Link>`, `<a>` o `<button>` según la acción; no usar elementos interactivos solo por su apariencia.
- Los estados deshabilitados deben seguir siendo comprensibles y claramente visibles.

### Secciones y tarjetas

- Reutilizar `Seccion`, `EncabezadoSeccion` y `Tarjeta` de `frontend/components/ui.tsx`.
- Cada sección debe tener encabezado semántico y asociación accesible (`aria-labelledby`) cuando corresponda.
- Usar los fondos permitidos: crema, verde teñido o verde con texto claro.
- Las tarjetas usan superficie blanca, radio de 12 px, borde niebla o miel y espaciado consistente.

### Iconos e imágenes

- Usar `IconoTDesign` (`frontend/components/IconoTDesign.tsx`) para los iconos disponibles en el subconjunto local de TDesign; sus SVG usan `currentColor` y se renderizan sin solicitudes remotas. Mantener Lucide cuando no haya un equivalente adecuado, como el documento de identidad o la huella de mascota.
- `IconoTDesign` oculta los SVG decorativos a tecnologías de asistencia; el control que los contiene debe tener su propio nombre accesible. Al añadir vectores TDesign, conservar la licencia MIT en `frontend/components/tdesign-LICENSE`.
- Usar `next/image` para imágenes reales, con texto alternativo descriptivo, `sizes` y crédito/licencia cuando correspondan.
- No redibujar el logo. Usar únicamente los recursos aprobados de `frontend/public/brand/`.

## 6. Accesibilidad e interacción

- Mantener el enlace para saltar al contenido, landmarks semánticos, jerarquía correcta de encabezados y etiquetas de formularios.
- Todo control interactivo debe poder operarse con teclado y tener un nombre accesible; no depender solo del color para comunicar estado.
- El foco visible global es de 2 px con separación; sobre fondos oscuros usa el color miel.
- Respetar `prefers-reduced-motion`; evitar animaciones que dificulten lectura o interacción.
- Acordeones y menús deben conservar estados accesibles, cierre por teclado cuando aplique y foco predecible.

## 7. Contenido en la interfaz

- Escribir en español claro, cálido y directo, tuteando.
- No publicar inclusiones, precios, horarios, disponibilidad, condiciones ni afirmaciones legales hasta verificarlos.
- Evitar "ofertón", urgencia falsa, afirmaciones exageradas y mayúsculas sostenidas.
- Los textos auxiliares en estilo *overline* pueden conservar el tratamiento visual del componente, sin extender ese estilo a titulares o párrafos.
