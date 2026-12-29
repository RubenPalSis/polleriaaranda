# Pollería Aranda

Web corporativa para una pollería y charcutería de Zaragoza. Presenta el negocio, su oferta de productos y las vías de contacto de forma clara, especialmente en móvil.

**[Ver la web publicada](https://rubenpalsis.github.io/WEBcharcuteria/)**

## Funcionalidades

- Catálogo informativo de categorías y productos, con imágenes propias del sitio.
- Información del establecimiento, ubicación y contacto.
- Navegación adaptada al móvil, cierre del menú con teclado y animaciones progresivas.
- Acceso directo a llamadas y WhatsApp.
- Metadatos de posicionamiento local.

No es una tienda con carrito o pagos online. El objetivo es facilitar que el cliente conozca los productos y contacte con el negocio.

## Tecnologías

HTML5, CSS3 y JavaScript vanilla. No requiere backend ni build.

## Desarrollo local

```bash
python3 -m http.server 8000
```

Abre <http://localhost:8000/> y prueba las secciones, el menú y los enlaces de contacto sin enviar mensajes reales.

## Estructura

- `index.html`: contenido, secciones y metadatos.
- `css/style.css`: diseño.
- `js/script.js`: interacciones, menú y scroll.
- `assets/`: logo e imágenes de producto.

Publicación estática en GitHub Pages. Los datos del negocio deben mantenerse actualizados con la información que confirme el cliente.
