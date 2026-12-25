# Web de Azulé

Sitio estático de varias páginas. Se abre con doble clic en `index.html` (el agua animada del inicio funciona mejor servido desde un hosting o un servidor local).

## Páginas
- `index.html`: inicio, con el agua animada en el hero
- `el-lugar.html`: Isla Grande, mapa ilustrado y estampillas del entorno
- `cabana-para-2.html` y `cabana-para-4.html`: recorrido interactivo por espacios con puntos sobre la foto, y control de luz "Del amanecer a la hora azulé"
- `zonas-comunes.html`: una foto grande por zona, con índice fijo
- `inversion.html`: la acción, precio, renta proyectada con selector, mercado, cronograma y preguntas frecuentes
- `contacto.html`: formulario

## Datos pendientes (van entre [corchetes] en las páginas)
- WhatsApp, correo e Instagram. El número y el correo se configuran una sola vez arriba en `js/site.js` (objeto `AZULE`); con eso se activan el botón flotante, los botones de WhatsApp y el formulario.
- Minutos de recorrido desde Cartagena (inicio, el lugar y el mapa).
- m² de cada cabaña.
- Foto de Daniel Dimatore y de Cocoa Beach Club.
- Razón social, NIT y Registro Nacional de Turismo (footer).
- Enlace a la política de datos (formulario).

## Para cambiar el recorrido de las cabañas
Cada página de cabaña tiene una sección `<section class="recorrido">` independiente. Se puede reemplazar entera por el módulo de renders sin tocar el resto de la página.

## Estructura
- `css/site.css`: todos los estilos
- `js/site.js`: comportamiento (agua, olas, recorrido, luz, comparador, selector de renta, formulario)
- `assets/img`: fotos optimizadas para web
- `assets/logo`, `assets/pattern`, `assets/fonts`: recursos de marca
- `assets/docs`: brochure de inversionistas para descargar
