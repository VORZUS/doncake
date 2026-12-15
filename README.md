# DonCake · Catálogo web de pastelería

**Caso de estudio de VORZUS** · [Ver el sitio](https://doncake.app/)

DonCake reúne productos, variantes y precios en un catálogo móvil. El cliente puede armar una lista con el carrito y revisar la solicitud de pedido en WhatsApp. La tienda confirma disponibilidad y condiciones; el sitio no procesa pagos en línea.

## Experiencia

1. Explorar el catálogo por categoría y abrir la ficha de un producto.
2. Elegir la variante y la cantidad, y revisar el total de productos en el carrito.
3. Preparar la solicitud para WhatsApp. El usuario decide si la envía.

## Decisiones técnicas

- **HTML, CSS y JavaScript**, sin un framework de interfaz.
- El catálogo está separado de las reglas del pedido. Así, los datos de productos y la lógica de cantidades, subtotales y mensajes pueden revisarse por separado.
- WhatsApp se usa como canal de confirmación, no como pasarela de pago ni como comprobante de una venta.

| Ruta | Responsabilidad |
| --- | --- |
| `src/index.html` | Catálogo, fichas y flujo de pedido |
| `src/css/` | Estilos del catálogo |
| `src/js/products.js` | Productos y variantes |
| `src/js/app.js` | Interacción de la interfaz |
| `src/js/order.js` | Reglas del carrito, subtotales y borrador del pedido |

## Vista local

Desde la raíz del repositorio:

```sh
python -m http.server 8000 --directory src
```

Abre [localhost:8000](http://localhost:8000). Algunas imágenes se referencian desde el sitio público, por lo que pueden no aparecer sin conexión. **No envíes pedidos de prueba**: la solicitud está vinculada al canal comercial activo.

## Alcance y créditos

Este repositorio conserva una recuperación del sitio desplegado a partir del HTML renderizado y recursos públicos. No es una copia exacta del repositorio de desarrollo original ni demuestra por sí mismo paridad con producción. La marca, fotografías y demás recursos de DonCake conservan sus derechos correspondientes.
