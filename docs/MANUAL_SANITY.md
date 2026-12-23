# Manual de Sanity · Lauburu Glamping

Guía para administrar el contenido de la web desde el panel de Sanity.
Última actualización: 22 de diciembre de 2026.

---

## 1. Para qué sirve Sanity

Sanity es el panel de administración de la web de Lauburu. Desde aquí cambias, sin tocar código:

- Los textos e imágenes de la portada, «Quiénes somos» y «El alojamiento».
- Las fotos de la galería y la foto principal del alojamiento.
- La lista de lo que está incluido en la estadía.
- Las experiencias (por ejemplo, la cabalgata).
- Las preguntas frecuentes que quieras añadir.
- Los datos de capacidad, horarios, mascotas y precios que usan tanto la web como el calendario de reservas.
- Las temporadas, festivos y noches bloqueadas del calendario de reservas.

**Lo que NO se cambia desde Sanity** (son textos fijos del sitio; si necesitas modificarlos, pídelo al equipo técnico): la dirección, el correo, las redes sociales, el número de RNT, la ubicación exacta (el mapa y los botones de «Cómo llegar»), los términos y condiciones, el menú de navegación y los títulos fijos de cada sección (como «Tarifas y temporadas» o «Resolvemos tus dudas»). Sí se cambian desde **Contenido del sitio** el número de WhatsApp y el video o la imagen de «Cómo llegar».

> **Consejo:** trabaja desde un computador con pantalla grande. El panel está pensado para escritorio; desde el celular es incómodo editar.

---

## 2. Cómo entrar al panel

1. Abre en tu navegador: **https://www.lauburuglamping.com/studio**
2. Verás la pantalla de acceso de Sanity («Choose login provider»).
3. Entra con el proveedor con el que te invitaron al proyecto: **Google**, **GitHub** o **E-mail / password**.

![Pantalla de acceso a Sanity](screenshots/01-entrar-sanity-login.png)

> **Importante:** Sanity solo deja entrar a las cuentas que fueron invitadas al proyecto. Si tu correo no está autorizado, pide al administrador del proyecto que te envíe la invitación desde Sanity.

---

## 3. Lo básico del panel

### El menú lateral

Al entrar verás una barra lateral titulada **Contenido** con estos documentos (en este orden):

| Documento | Tipo | Qué es |
|---|---|---|
| **Galería** | Lista | Cada foto de la sección «Así se ve Lauburu». |
| **Inclusión del alojamiento** | Lista | Cada punto de la lista «INCLUIDO». |
| **Experiencia** | Lista | Cada tarjeta de la sección «Vive el paisaje cafetero». |
| **Pregunta frecuente** | Lista | Preguntas adicionales al final de las preguntas frecuentes. |
| **Temporada** | Lista | Rangos de fechas con condiciones propias para el calendario de reservas. |
| **Festivo** | Lista | Fechas de festivos para el calendario de reservas. |
| **Ajuste de una noche** | Lista | Excepciones para una fecha puntual: bloquear, marcar especial, etc. |
| **Contenido del sitio** | Documento único | Textos e imágenes principales de la página de inicio. |
| **Configuración y precios** | Documento único | Capacidad, horarios, mascotas y tarifas. |

![Panel de Sanity con el menú Contenido y el documento Contenido del sitio abierto](screenshots/09-studio-contenido-sitio.png)

- Los **documentos únicos** (Contenido del sitio y Configuración y precios) se abren directamente al hacer clic. No se crean desde una lista, no se duplican y no se borran.
- Las **listas** muestran todos los elementos existentes y un botón **+** arriba de la lista para crear uno nuevo. Ahí sí puedes crear, editar, duplicar o eliminar elementos.
- En la barra superior del panel también ves **Structure**, **Vision** y **Releases**. Puedes ignorar **Vision** y **Releases**: son herramientas técnicas. Lo tuyo está siempre en **Structure** (el menú **Contenido**).
- Sanity mezcla algunos textos en inglés y en español: verás por ejemplo **Published**, **Draft**, **Publish**, **Create new document**, **Search list** o **No documents of this type**. Son botones normales del panel.

### Publicar: el paso más importante

En Sanity los cambios no quedan visibles en la web en el momento en que los escribes:

1. Mientras editas, los cambios se guardan como **borrador** (verás el indicador naranja **Draft**). Solo los ves tú en el panel.
2. Cuando termines, pulsa **Publish** (publicar), normalmente al final del documento. El documento queda publicado (indicador verde **Published**) y la web puede mostrarlo.
3. Si te arrepientes antes de publicar, usa **Discard changes** para descartar el borrador.

> **Ojo:** cerrar el panel sin pulsar Publish deja el cambio en borrador. Si no lo ves en la web, lo primero que debes revisar es si quedó publicado. Puedes comprobarlo en los indicadores **Published** / **Draft** arriba del documento o en la lista.

### Imágenes

- Para subir una foto, entra al campo de imagen, arrástrala o haz clic para elegirla desde tu equipo.
- El campo **Imagen de portada** de *Contenido del sitio* y el campo **Imagen** de cada **Experiencia** también aceptan videos: súbelos en formato MP4 o WebM, horizontales y ligeros. El video se reproduce en silencio y en bucle.
- En las fotos puedes ajustar el **punto de enfoque** (*hotspot*) para decidir qué parte se ve cuando la web recorta la imagen. Arrastra el círculo sobre la zona importante.
- El **Texto alternativo** describe la foto para personas que no pueden verla (lectores de pantalla). Escríbelo siempre, en español y con una frase breve: «Jacuzzi exterior con vista al valle».
- Reutiliza fotos ya subidas desde la biblioteca de medios cuando sea la misma imagen, para no duplicar archivos.

### ¿Cuánto tarda en verse un cambio?

- Las secciones de la página de inicio se muestran en la web pública en unos minutos; como máximo, la página se regenera una vez por hora. Si acabas de publicar y no lo ves, espera un momento, recarga y revisa de nuevo.
- El panel de Sanity sí muestra el cambio publicado de inmediato.
- Los cambios en **Configuración y precios**, **Temporada**, **Festivo** y **Ajuste de una noche** se envían al sistema de reservas al publicar y se reflejan en el calendario de reservas.

---

## 4. Mapa rápido: qué documento cambia qué parte de la web

La página de inicio está organizada en secciones, en este orden:

| # | Sección de la web | Lo controla |
|---|---|---|
| 1 | Portada (título, subtítulo, imagen de fondo) | **Contenido del sitio** |
| 2 | Quiénes somos (título, historia, imagen) | **Contenido del sitio** |
| 3 | El alojamiento (fotos, capacidad, lista «INCLUIDO», precio «Desde») | **Contenido del sitio** + **Inclusión del alojamiento** + **Configuración y precios** |
| 4 | Tarifas y temporadas (tarjetas de precios y texto de acompañantes) | **Configuración y precios** |
| 5 | Experiencias (subtítulo de la sección y tarjetas de «Vive el paisaje cafetero») | **Contenido del sitio** + **Experiencia** |
| 6 | Galería («Así se ve Lauburu») | **Galería** |
| 7 | Cómo llegar (video o imagen, dirección y mapa) | **Contenido del sitio** + ubicación fija del sitio |
| 8 | Preguntas frecuentes («Resolvemos tus dudas») | 7 preguntas fijas + **Pregunta frecuente** + **Configuración y precios** (horarios y mascota) |
| 9 | Cierre («¿Listo para desconectarte?») | Texto fijo del sitio |

Además, **Configuración y precios**, **Temporada**, **Festivo** y **Ajuste de una noche** alimentan el calendario y el cálculo de precios de la página de reservas (`/reservas`).

---

## 5. Contenido del sitio

**Documento único.** Reúne los textos e imágenes de las tres primeras secciones de la página de inicio. Es el documento que más vas a usar.

- **Portada**: se ve así.
  ![Portada de la web](screenshots/02-web-portada.png)

- **Quiénes somos**: se ve así.
  ![Sección Quiénes somos](screenshots/03-web-nosotros.png)

- **El alojamiento**: se ve así. Fíjate en el carrusel de fotos y en la lista «INCLUIDO» de la derecha.
  ![Sección El alojamiento](screenshots/04-web-alojamiento.png)

### Campos

| Campo | Dónde se ve | Qué escribir |
|---|---|---|
| **Título de portada** *(obligatorio)* | Titular grande de la portada | Una frase corta que resuma la promesa del glamping. Ej.: «Tu refugio entre las montañas de Manizales». |
| **Subtítulo de portada** *(obligatorio)* | Frase debajo del titular | Una línea breve que complemente el título. Ej.: «Un glamping privado para desconectarte». |
| **Imagen de portada** | Fondo de la portada | Foto horizontal o video (MP4 o WebM) de buena calidad. Si es video, se reproduce en silencio y en bucle. La web le aplica un filtro verde oscuro para que el texto se lea bien. |
| **Título de quiénes somos** | Título de la sección «Quiénes somos» | Ej.: «Un lugar hecho para descansar». |
| **Historia** | Párrafos de «Quiénes somos» | Texto de la historia. **Cada salto de línea crea un párrafo nuevo**; deja una línea en blanco entre párrafos. |
| **Imagen de quiénes somos** | Foto al lado de la historia | Foto horizontal o vertical; la web la recorta según el tamaño de pantalla. |
| **Video o imagen de cómo llegar** | Espacio grande de la sección «Cómo llegar» | Sube un video (MP4 o WebM) o una foto que muestre cómo llegar. Si es video, se reproduce en silencio y en bucle. Si lo dejas vacío, se muestra un marcador de «video o imagen pendiente». |
| **Subtítulo de experiencias** | Frase debajo del título de «Experiencias» | Texto breve que acompaña el título fijo «Vive el paisaje cafetero». Ej.: «Planes para complementar tu estadía en Lauburu». |
| **Descripción del alojamiento** | — | *Hoy la web no muestra este campo* (el texto de la sección es fijo). Puedes dejarlo o escribir un borrador, pero no cambiará lo que ven los visitantes. |
| **Foto principal del alojamiento** | Primera foto del carrusel de «El alojamiento» y foto del proceso de reserva | Tiene dos partes: **Imagen** y **Texto alternativo** (obligatorio). |
| **Fotos complementarias del alojamiento** | Fotos siguientes del carrusel | Hasta **4 fotos**. Cada una con su **Imagen** y su **Texto alternativo** (obligatorio). |
| **WhatsApp público** | Botón flotante, footer y enlaces de WhatsApp | Número internacional sin símbolos ni espacios (ej.: `573115806767`). Si lo dejas vacío o inválido, la web usa el número de respaldo configurado en el código. |

Así se ven las fotos del alojamiento dentro de **Contenido del sitio**:

![Foto principal y fotos complementarias en Sanity](screenshots/10-studio-contenido-fotos.png)

Más abajo están las **fotos complementarias** y el campo **WhatsApp público**:

![Fotos complementarias y WhatsApp público en Sanity](screenshots/11-studio-contenido-whatsapp.png)

### Cómo cambiar el número de WhatsApp

1. Abre **Contenido del sitio**.
2. En **WhatsApp público**, escribe el número internacional solo con dígitos, por ejemplo `573115806767`.
3. Pulsa **Publish**.
4. Espera unos minutos y recarga la página. El cambio se aplica al botón flotante, al footer y a todos los enlaces de WhatsApp del sitio.

> **Tip:** no escribas espacios, guiones ni el signo `+`; el número debe empezar por el indicativo del país (Colombia: `57`).

### Cómo cambiar el video o la imagen de «Cómo llegar»

1. Abre **Contenido del sitio**.
2. En **Video o imagen de cómo llegar**, haz clic en el campo y sube un video (MP4 o WebM) o una foto (o elige una de la biblioteca).
3. Pulsa **Publish**.
4. Espera unos minutos y recarga la página de inicio. El archivo se muestra en el espacio grande de la sección «Cómo llegar»; a su derecha quedan la dirección, el mapa pequeño y los botones de Google Maps y Waze.

### Cómo cambiar el título y el subtítulo de la portada

1. En el menú lateral, haz clic en **Contenido del sitio**.
2. Edita el campo **Título de portada** y/o **Subtítulo de portada**.
3. Pulsa **Publish**.
4. Espera unos minutos y recarga la página de inicio para verlo.

### Cómo cambiar las fotos del alojamiento

1. Abre **Contenido del sitio**.
2. En **Foto principal del alojamiento**, haz clic en **Imagen** y sube la nueva foto (o elige una de la biblioteca).
3. Escribe el **Texto alternativo** describiendo la foto.
4. Para añadir más fotos al carrusel, usa **Fotos complementarias del alojamiento** → **Add item**. Puedes agregar hasta 4.
5. Ajusta el punto de enfoque de cada imagen si algún recorte no te convence.
6. Pulsa **Publish**.

> **Tip:** la primera foto del carrusel también aparece en la página de reservas como imagen del alojamiento. Si cambias la foto principal, revísala también allí.

---

## 6. Galería

Cada documento de **Galería** es una foto de la sección **«Así se ve Lauburu»**. La web ordena las fotos de menor a mayor número de **Orden** y las coloca en una cuadrícula de 2 columnas en celular y 3 en escritorio.

![Galería en la web](screenshots/07-web-galeria.png)

Así se ve la lista y un documento de **Galería** en Sanity:

![Documento de Galería abierto en Sanity](screenshots/12-studio-galeria.png)

### Campos

| Campo | Qué hace |
|---|---|
| **Nombre interno** *(obligatorio)* | Nombre para reconocerla dentro del panel. **No se muestra en la web.** Ej.: «Terraza con comedor». |
| **Foto ancha** | Actívala para fotos horizontales: ocupan dos columnas y se ven en formato panorámico (16:9). Déjala desactivada para fotos verticales (formato 4:5). |
| **Orden** | Número para ordenar. El valor más bajo aparece primero. Si dos tienen el mismo número, se muestran juntas. |
| **Imagen** *(obligatorio)* | La foto. |
| **Texto alternativo** *(obligatorio)* | Descripción breve de la foto para accesibilidad. También se usa como referencia interna de la imagen. Ej.: «Interior con ventanal y vista a las montañas». |

### Cómo agregar una foto a la galería

1. En el menú lateral, haz clic en **Galería**.
2. Pulsa el botón **+** que está arriba de la lista (también puedes usar **Create new document** en la barra superior).
3. Escribe el **Nombre interno**.
4. Sube la **Imagen**.
5. Escribe el **Texto alternativo**.
6. Si es horizontal, activa **Foto ancha**.
7. Asigna un **Orden** (por ejemplo, 10, 20, 30… para no tener que renumerar cada vez que insertas una).
8. Pulsa **Publish**.

### Cómo cambiar el orden de las fotos

1. Abre el documento de la foto que quieres mover.
2. Cambia el campo **Orden** por un número menor (más arriba) o mayor (más abajo).
3. Pulsa **Publish**.

> **Tips:**
> - Si la galería se queda vacía, la web muestra marcadores de «foto pendiente». Mejor no borrar todas las fotos.
> - Antes de subir una foto de una experiencia o del alojamiento, pregúntate si ya existe en la biblioteca: reutilizarla mantiene la web liviana.
> - Para una cuadrícula equilibrada, alterna fotos verticales con una que otra horizontal en modo **Foto ancha**.

---

## 7. Inclusión del alojamiento

Cada documento de **Inclusión del alojamiento** es una línea de la lista **«INCLUIDO»** que aparece en la sección «El alojamiento» (a la derecha del carrusel). Mira la captura de la sección en el [punto 5](#5-contenido-del-sitio).

Así se ve un documento de **Inclusión del alojamiento** en Sanity:

![Documento de Inclusión del alojamiento en Sanity](screenshots/13-studio-inclusion.png)

> En la captura el documento está en **Draft** (borrador): todavía no reemplaza la lista que se ve en la web. Cuando lo publiques, los elementos publicados de Sanity pasarán a ser la lista «INCLUIDO».

### Campos

| Campo | Qué hace |
|---|---|
| **Título** *(obligatorio)* | El texto que se muestra en la lista. Ej.: «Jacuzzi privado». |
| **Orden** | Número para ordenar la lista de menor a mayor. |

### Cómo agregar o quitar un incluido

1. Haz clic en **Inclusión del alojamiento** en el menú lateral.
2. Para agregar: pulsa el botón **+** arriba de la lista, escribe el **Título**, asigna un **Orden** y pulsa **Publish**.
3. Para quitar: abre el documento y elimínalo, o pídele ayuda a alguien con permisos amplios de edición si no ves la opción Eliminar.
4. Para cambiar el orden, edita el campo **Orden** y pulsa **Publish**.

> **Tip:** escribe cada incluido como una frase corta y concreta, sin punto final. La lista se lee mejor con 5 o 6 elementos. Actualmente el sitio muestra cinco si no hay documentos en Sanity (lista de respaldo).

---

## 8. Experiencia

Cada documento de **Experiencia** es una tarjeta de la sección **«Vive el paisaje cafetero»**. Cada tarjeta muestra una foto o un video, nombre, etiqueta de tipo, descripción y el enlace fijo «Agrégala al reservar».

![Sección Experiencias en la web](screenshots/06-web-experiencias.png)

Así se ve el documento de la experiencia **cabalgata** en Sanity:

![Documento de Experiencia abierto en Sanity](screenshots/14-studio-experiencia.png)

### Campos

| Campo | Qué hace |
|---|---|
| **Nombre** *(obligatorio)* | Título de la tarjeta. Ej.: «Cabalgata». |
| **Descripción** *(obligatorio)* | Texto breve debajo del nombre. Una o dos frases. |
| **Tipo** | Elige **incluido** o **extra**. Se muestra como una etiqueta al lado del nombre: «Incluido» o «Extra». Por defecto aparece «extra». |
| **Imagen** | Foto o video de la tarjeta. Se muestra en formato horizontal (4:3). Si es foto, se puede ampliar al hacer clic; si es video, se reproduce en silencio y en bucle. |

### Cómo agregar una experiencia

1. En el menú lateral, haz clic en **Experiencia**.
2. Pulsa el botón **+** que está arriba de la lista.
3. Escribe **Nombre** y **Descripción**.
4. Elige el **Tipo** correcto (si no estás seguro, deja «extra»).
5. Sube una **Imagen** (foto o video).
6. Pulsa **Publish**.

> **Tips:**
> - El enlace «Agrégala al reservar» siempre lleva al calendario de reservas. Hoy la única experiencia que se puede agregar al pago de una reserva es la **cabalgata**; usa esta sección para mostrar planes y que el visitante te consulte por WhatsApp.
> - Las experiencias no tienen campo de orden: en la web aparecen en el orden en que están en la lista del panel. Si quieres cambiarles el orden, avísale al equipo técnico.
> - Si dejas la lista vacía, la web muestra una tarjeta de ejemplo con la cabalgata.

---

## 9. Pregunta frecuente

Cada documento de **Pregunta frecuente** añade una pregunta al final de la sección **«Resolvemos tus dudas»**. Al hacer clic en una pregunta se despliega la respuesta.

![Preguntas frecuentes en la web](screenshots/08-web-preguntas.png)

### Campos

| Campo | Qué hace |
|---|---|
| **Pregunta** *(obligatorio)* | El texto de la pregunta. |
| **Respuesta** *(obligatorio)* | La respuesta que se ve al desplegarla. |
| **Orden** | Número para ordenar las preguntas añadidas de menor a mayor. |

### Las 7 preguntas fijas

La web siempre muestra primero estas preguntas, que no se editan desde Pregunta frecuente:

1. ¿A qué hora es el check-in y el check-out? → usa **Hora de check-in** y **Hora de check-out** de Configuración y precios.
2. ¿Hay parqueadero? → texto fijo.
3. ¿Puedo llevar a mi mascota? → usa **Mascota por noche** de Configuración y precios.
4. ¿Cuánto peso resiste la malla catamarán? → texto fijo.
5. ¿Qué clima hace y qué ropa debo llevar? → texto fijo.
6. ¿Puedo llevar mi propia comida y bebidas? → texto fijo.
7. ¿Lauburu está registrado ante el Registro Nacional de Turismo? → texto fijo con el número de RNT.

Tus preguntas de Sanity aparecen **después** de esas siete.

### Cómo agregar una pregunta frecuente

1. Haz clic en **Pregunta frecuente** en el menú lateral.
2. Pulsa el botón **+** que está arriba de la lista.
3. Escribe **Pregunta** y **Respuesta**.
4. Asigna un **Orden**.
5. Pulsa **Publish**.

> **Tip:** no repitas las preguntas fijas (horarios, mascota, RNT): esas ya se actualizan solas al cambiar Configuración y precios o al pedir cambios de textos fijos al equipo técnico. Usa este espacio para dudas propias del glamping: cómo llegar, qué llevar, política de cancelación, etc.

---

## 10. Configuración y precios

**Documento único.** Dentro puede aparecer como «Configuración general y precios». Reúne los datos operativos que usan la página de inicio, la página de reservas y los correos de confirmación.

Los cambios aquí se sincronizan con el sistema de reservas cuando pulsas **Publish**.

Así se ve el inicio de **Configuración y precios** en Sanity:

![Configuración y precios en Sanity](screenshots/15-studio-configuracion.png)

> **Si aparece «New Configuración y precios»:** no es un error. Significa que el documento único todavía no se había creado en Sanity. Es el mismo formulario; completa los campos obligatorios que falten y pulsa **Publish** para crearlo. Varios campos obligatorios (como **Máximo de acompañantes**, **Mascota por noche** o **Máximo de huéspedes**) pueden aparecer vacíos la primera vez.

### Campos

| Campo | Qué controla en la web y la reserva | Valor de ejemplo |
|---|---|---|
| **Precio base entre semana** | Tarjeta «Entre semana» y precio «Desde» en El alojamiento. Noches de domingo a jueves (sin festivos ni temporada alta). | 420000 |
| **Precio fin de semana** | Noches de viernes, sábado y puentes. | 490000 |
| **Precio temporada alta** | Noches dentro de una temporada. | 490000 |
| **Precio fecha especial** | Tarjeta «Tarifa única» de la página de inicio y noches marcadas como fecha especial. | 490000 |
| **Persona extra por noche** | Cálculo de huéspedes adicionales en la reserva. | 70000 |
| **Máximo de acompañantes** | Frase «Puedes sumar hasta N acompañantes» en Tarifas y límite de personas adicionales en la reserva. Si lo pones en 0, la web oculta esa frase. | 4 |
| **Adulto adicional por noche** | Precio del adulto adicional en la web y en la reserva. | 70000 |
| **Niño adicional por noche** | Precio del niño adicional (4 a 11 años) en la web y en la reserva. | 50000 |
| **Mascota por noche** | Valor por mascota en la pregunta de mascotas y en la reserva. | 70000 |
| **Máximo de huéspedes** | Frase «Hasta N personas» en El alojamiento y validación de la reserva. | 6 |
| **Huéspedes incluidos** | Frase «La tarifa incluye N personas» y «por noche para N personas». | 2 |
| **Hora de check-in** | Pregunta de horarios y paso de llegada en la reserva. Formato 24 horas `HH:MM`. | 15:00 |
| **Hora de check-out** | Pregunta de horarios y paso de salida en la reserva. Formato 24 horas `HH:MM`. | 12:00 |
| **Mínimo noches puente** | Noches mínimas que exige el calendario de reservas en puentes. | 2 |
| **Minutos de reserva apartada** | Cuántos minutos se apartan las fechas mientras la persona completa el pago. | 15 |
| **Cobrar noche de festivo como tarifa alta** | Si está activo, las noches de festivo se cobran a tarifa alta. | Activado |

![Sección Tarifas y temporadas](screenshots/05-web-tarifas.png)

### Importante sobre los precios: tarifas unificadas

Hoy el negocio trabaja con **tarifas unificadas**. Al sincronizar, el sistema de reservas aplica siempre estos valores:

- Noche entre semana: **$420.000**.
- Noche de fin de semana, temporada alta, festivo o fecha especial: **$490.000**.
- Persona extra, adulto adicional: **$70.000** por noche.
- Niño adicional (4 a 11 años): **$50.000** por noche.
- Menores de 4 años: gratis (texto fijo de la web).

Por eso, aunque cambies en Sanity los campos de **precio** (precio base, fin de semana, temporada, fecha especial, persona extra, adulto adicional, niño adicional o el interruptor de festivo), la web y la reserva seguirán cobrando las tarifas unificadas. **Si necesitas cambiar una tarifa, pídelo al equipo técnico**; no se logra desde este panel.

Si puedes cambiar y sí surten efecto los demás datos: **máximo de acompañantes, mascota por noche, máximo de huéspedes, huéspedes incluidos, hora de check-in, hora de check-out, mínimo de noches puente, minutos de reserva apartada**.

### Cómo cambiar la hora de check-in y check-out

1. Abre **Configuración y precios**.
2. Escribe la hora en formato de 24 horas, siempre con dos puntos: por ejemplo `15:00` o `12:00`. No escribas «3 p. m.», porque el campo solo acepta `HH:MM`.
3. Pulsa **Publish**.
4. Revisa la pregunta «¿A qué hora es el check-in y el check-out?» en la página de inicio y la página de reservas.

### Cómo cambiar la capacidad (personas incluidas y acompañantes)

1. Abre **Configuración y precios**.
2. Ajusta **Huéspedes incluidos**, **Máximo de huéspedes** y **Máximo de acompañantes**.
3. Pulsa **Publish**.
4. Verifica que los números tengan sentido juntos: máximo de huéspedes debe ser mayor o igual a huéspedes incluidos, y los acompañantes no deberían superar la diferencia.

> **Tip:** los campos de precio no aceptan decimales ni puntos; escribe solo el número (por ejemplo `420000`), no `$420.000`.

---

## 11. Temporada

Cada documento de **Temporada** define un rango de fechas con condiciones especiales para el calendario de reservas. No cambia la sección de Tarifas de la página de inicio, solo el comportamiento y los precios de la reserva.

### Campos

| Campo | Qué hace |
|---|---|
| **Nombre** *(obligatorio)* | Nombre interno del rango. Ej.: «Fin de año», «Semana Santa». |
| **Primera noche** *(obligatorio)* | Fecha de la primera noche incluida en la temporada. |
| **Última noche** *(obligatorio)* | Fecha de la última noche incluida. Debe ser igual o posterior a la primera noche. |
| **Precio propio por noche** | Precio para las noches de esta temporada. **Hoy se aplica la tarifa alta unificada de $490.000.** |
| **Precio propio por persona extra** | Valor por persona extra en esta temporada. **Hoy se aplica la tarifa unificada de $70.000.** |
| **Mínimo de noches** *(obligatorio)* | Noches mínimas para reservar dentro de esta temporada. Por defecto 1. |

### Cómo crear una temporada

1. Haz clic en **Temporada** en el menú lateral.
2. Pulsa el botón **+** que está arriba de la lista.
3. Escribe el **Nombre**.
4. Elige **Primera noche** y **Última noche** en el calendario.
5. Define el **Mínimo de noches** que quieras exigir (por ejemplo, 2 o 3 noches en un puente).
6. Pulsa **Publish**.

> **Tip:** las dos fechas son noches de estadía; la salida es el día siguiente a la «Última noche». Antes de crear una temporada, revisa que ninguna otra se superponga con las mismas fechas.

---

## 12. Festivo

Cada documento de **Festivo** marca una fecha de festivo para el calendario de reservas. En esas noches, si la opción «Cobrar noche de festivo como tarifa alta» está activa, se cobra tarifa alta ($490.000).

### Campos

| Campo | Qué hace |
|---|---|
| **Fecha** *(obligatorio)* | Día del festivo. |
| **Nombre** *(obligatorio)* | Nombre del festivo. Ej.: «Día de los Reyes Magos». |

### Cómo agregar un festivo

1. Haz clic en **Festivo** en el menú lateral.
2. Pulsa el botón **+** que está arriba de la lista.
3. Elige la **Fecha**.
4. Escribe el **Nombre**.
5. Pulsa **Publish**.

> **Tip:** registra solo los días festivos reales del calendario colombiano; los fines de semana ya se cobran a tarifa alta sin necesidad de crearlos aquí.

---

## 13. Ajuste de una noche

Cada documento de **Ajuste de una noche** es una excepción para una fecha puntual del calendario de reservas: bloquearla para no recibir reservas, marcarla como fecha especial o asignarle un precio propio.

### Campos

| Campo | Qué hace |
|---|---|
| **Fecha** *(obligatorio)* | La noche a la que aplica el ajuste. |
| **Precio propio** | Precio de esa noche. **Hoy, si escribes un valor, la noche queda como fecha especial y se cobra a la tarifa alta unificada de $490.000.** |
| **Fecha especial** | Si está activo, la noche se cobra a tarifa alta ($490.000). |
| **Noche bloqueada** | Si está activo, esa noche no se puede reservar (aparece ocupada en el calendario). |
| **Motivo** | Nota interna para recordar por qué hiciste el ajuste. No se muestra al visitante. |

### Cómo bloquear una noche

1. Haz clic en **Ajuste de una noche** en el menú lateral.
2. Pulsa el botón **+** que está arriba de la lista.
3. Elige la **Fecha**.
4. Activa **Noche bloqueada**.
5. Escribe un **Motivo** para tu registro interno (por ejemplo: «Mantenimiento del jacuzzi»).
6. Pulsa **Publish**.
7. Entra al calendario de reservas y confirma que la noche aparece ocupada.

### Cómo marcar una fecha especial

1. Crea un **Ajuste de una noche** para la fecha.
2. Activa **Fecha especial**.
3. Pulsa **Publish**.

> **Tips:**
> - Para desbloquear una noche, abre el ajuste, desactiva **Noche bloqueada** y pulsa **Publish**.
> - Una noche bloqueada no se puede reservar, aunque esté dentro de una temporada o sea festivo.
> - No uses este documento para festivos generales: para eso está **Festivo**.

---

## 14. Preguntas frecuentes del administrador

### Cambié un texto y no se ve en la web

1. Revisa que el documento esté publicado y no en borrador (pulsa **Publish** si hace falta).
2. Espera unos minutos y recarga la página. La página de inicio se regenera como máximo cada hora.
3. Confirma que editaste el documento correcto mirando la tabla del [punto 4](#4-mapa-rápido-qué-documento-cambia-qué-parte-de-la-web).
4. Si sigue sin verse, pide al equipo técnico que revise la publicación.

### Publiqué una foto y no aparece o se ve cortada

- Verifica que la imagen tenga un archivo válido y que el campo no esté vacío.
- Ajusta el **hotspot** para elegir la zona que debe quedar visible.
- La web recorta las fotos según el espacio de cada sección: portada horizontal, galería vertical (4:5) o ancha (16:9), experiencias 4:3, alojamiento 3:2. Usa fotos con la proporción adecuada.

### No veo la opción de crear en Contenido del sitio o Configuración y precios

Es normal: son documentos únicos. Solo se editan, no se crean ni se eliminan. Si necesitas editar una lista, entra al documento correspondiente (Galería, Experiencia, etc.).

### Cambié un precio en Configuración y precios y la web sigue mostrando el mismo

Es por las tarifas unificadas: los campos de precio (entre semana, fin de semana, temporada, fecha especial, persona extra, adulto adicional, niño adicional) se reemplazan por los valores vigentes al sincronizar. Revisa la sección [«Importante sobre los precios»](#importante-sobre-los-precios-tarifas-unificadas).

### Quiero cambiar el número de WhatsApp, la dirección o el RNT

- **WhatsApp:** sí se cambia desde Sanity. Entra a **Contenido del sitio** → **WhatsApp público**, escribe el número internacional solo con dígitos (ej.: `573115806767`), pulsa **Publish** y espera a que la web se regenere. Se actualiza el botón flotante, el footer y todos los enlaces de WhatsApp.
- **Dirección y RNT:** esos datos no se editan desde Sanity: están fijados en la configuración técnica del sitio. Solicítalos al equipo técnico.

### Eliminé un documento o una foto por error

- Si aún no habías publicado el borrador, descarta los cambios con **Discard changes**.
- Si ya está publicado, el equipo técnico puede revisar el historial de versiones del documento en Sanity para recuperar una versión anterior.
- Para una foto, siempre puedes volver a subirla desde tu equipo o desde la biblioteca de medios.

### Borré todas las fotos de la galería y ahora se ven marcadores

La web usa una lista de respaldo cuando la galería está vacía. Vuelve a crear las fotos en **Galería**; los marcadores desaparecerán cuando haya al menos una foto publicada.

### ¿Puedo dejar cosas a medias?

Sí. Los cambios quedan como borrador y no afectan la web hasta que pulses **Publish**. Puedes salir, cerrar sesión y volver más tarde: el borrador te espera.

---

## 15. Buenas prácticas de contenido

- **Fotos:** horizontales para portada y tarjetas (al menos 1600 px de ancho), verticales para la galería en modo normal, buenas condiciones de luz y sin texto incrustado.
- **Textos:** frases claras, cercanas y en segunda persona («Escríbenos», «Puedes llegar…»), sin mayúsculas sostenidas ni signos de admiración.
- **Precios:** escribe números enteros sin puntos ni símbolos (`420000`).
- **Horas:** siempre en formato 24 h `HH:MM` (`15:00`, `12:00`).
- **Texto alternativo:** describe lo que se ve, no lo que quieres vender («Jacuzzi exterior con vista al valle», no «El mejor jacuzzi»).
- **Antes de publicar:** lee una vez más como si fueras un visitante y revisa ortografía y coherencia con lo que muestra la web.

---

## 16. Chuleta de referencia rápida

| Documento | Tipo | Campos obligatorios | Dónde se ve |
|---|---|---|---|
| **Contenido del sitio** | Único | Título y subtítulo de portada; Imagen y Texto alternativo de la foto principal del alojamiento | Portada, Quiénes somos, El alojamiento |
| **Galería** | Lista | Nombre interno, Imagen, Texto alternativo | Galería «Así se ve Lauburu» |
| **Inclusión del alojamiento** | Lista | Título | Lista «INCLUIDO» en El alojamiento |
| **Experiencia** | Lista | Nombre, Descripción | Sección «Vive el paisaje cafetero» |
| **Pregunta frecuente** | Lista | Pregunta, Respuesta | Final de «Resolvemos tus dudas» |
| **Configuración y precios** | Único | Varios (capacidad, horas, tarifas) | Tarifas y temporadas, El alojamiento, preguntas fijas y página de reservas |
| **Temporada** | Lista | Nombre, Primera noche, Última noche, Mínimo de noches | Calendario y precios de la reserva |
| **Festivo** | Lista | Fecha, Nombre | Calendario de la reserva (tarifa alta) |
| **Ajuste de una noche** | Lista | Fecha | Calendario de la reserva (bloqueo, fecha especial o precio) |

**Regla de oro:** si no pulsaste **Publish**, no está publicado.
