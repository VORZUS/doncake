/*
  CATÁLOGO DONCAKE
  Para agregar productos puedes editar este archivo o abrir editar-catalogo.html
  y descargar una nueva versión de products.js.

  categories: pan | cake | bebida | bolo | especial
  promoMinQty: cantidad mínima para promoción (31 = más de 30)
  promoPrice: precio unitario aplicable desde esa cantidad.
  Product image: assets/images/archivo.jpg, o assets/illustrations/archivo.svg.
*/
window.DONCAKE_PRODUCTS = [
  {
    id: 'pan-clasico',
    name: 'Pan de Pascua clásico',
    category: 'pan',
    description: 'Pan dulce con frutas, en dos tamaños para regalar o compartir.',
    image: 'https://doncake.app/assets/catalogo-08.webp',
    alt: 'Pan dulce navideño con frutas, fotografiado de cerca',
    badge: '',
    variants: [
      { id: 'pan250', label: '250 g', price: 3.5 },
      { id: 'pan500', image: 'https://doncake.app/assets/catalogo-01.webp', label: '450 g', price: 6 }
    ]
  },
  {
    id: 'pan-relleno',
    name: 'Pan de Pascua personalizado con relleno',
    category: 'pan',
    description: 'Cuéntanos en las notas qué relleno te gustaría y lo confirmaremos contigo.',
    image: 'https://doncake.app/assets/catalogo-09.webp',
    alt: 'Pan de Pascua partido a la mitad que muestra su interior',
    badge: 'Personalizable',
    variants: [
      { id: 'relleno500', label: '450 g', price: 7 }
    ]
  },
  {
    id: 'pan-chocolate',
    name: 'Pan de Pascua de chocolate',
    category: 'pan',
    description: 'Pan de Pascua de 450 g para quienes siempre eligen chocolate.',
    image: 'https://doncake.app/assets/catalogo-10.webp',
    alt: 'Imagen ilustrativa de un pan de Pascua bañado en chocolate y cubierto de trocitos de chocolate',
    badge: 'Imagen ilustrativa',
    variants: [
      { id: 'chocolate500', label: '450 g', price: 6 }
    ]
  },
  {
    "id": "pan-salado-especial",
    "name": "Pan especial salado",
    "category": "pan",
    "description": "Pan especial salado de 450 g, ideal para compartir.",
    "image": "https://doncake.app/assets/catalogo-11.webp",
    "alt": "Pan salado con jamón y queso",
    "badge": "",
    "variants": [
      {
        "id": "pan-salado-especial-unidad",
        "label": "450 g",
        "price": 6
      }
    ]
  },
  {
    "id": "pan-pascua-especial-relleno",
    "name": "Pan de Pascua especial con relleno",
    "category": "pan",
    "description": "Pan de Pascua especial con relleno y cobertura de chocolate.",
    "image": "https://doncake.app/assets/catalogo-12.webp",
    "alt": "Pan de Pascua con cobertura de chocolate partido a la mitad",
    "badge": "",
    "variants": [
      {
        "id": "pan-pascua-especial-relleno-unidad",
        "label": "450 g",
        "price": 7
      }
    ]
  },
  {
    "id": "panetone-pistacho",
    "name": "Panetone de pistacho especial",
    "category": "pan",
    "description": "Panetone especial con cobertura y trocitos de pistacho.",
    "image": "https://doncake.app/assets/catalogo-13.webp",
    "alt": "Panetone con cobertura de pistacho",
    "badge": "",
    "variants": [
      {
        "id": "panetone-pistacho-unidad",
        "label": "450 g",
        "price": 7
      }
    ]
  },
  {
    "id": "panetone-salado",
    "name": "Panetone salado especial",
    "category": "pan",
    "description": "Panetone salado especial, una alternativa para compartir.",
    "image": "https://doncake.app/assets/catalogo-14.webp",
    "alt": "Panetone salado cortado en porciones",
    "badge": "",
    "variants": [
      {
        "id": "panetone-salado-unidad",
        "label": "450 g",
        "price": 6
      }
    ]
  },
  {
    "id": "panetone-especial-relleno",
    "name": "Panetone especial con relleno",
    "category": "pan",
    "description": "Panetone especial con relleno y decoración de galletas.",
    "image": "https://doncake.app/assets/catalogo-15.webp",
    "alt": "Panetone con cobertura clara y galletas",
    "badge": "",
    "variants": [
      {
        "id": "panetone-especial-relleno-unidad",
        "label": "450 g",
        "price": 7
      }
    ]
  },
  {
    "id": "panetone-higo",
    "name": "Panetone especial con higo",
    "category": "pan",
    "description": "Panetone con higo en presentación navideña.",
    "image": "https://doncake.app/assets/catalogo-16.webp",
    "alt": "Panetone con higo en empaque navideño",
    "badge": "",
    "variants": [
      {
        "id": "panetone-higo-unidad",
        "label": "450 g",
        "price": 6
      }
    ]
  },
  {
    "id": "panetone-relleno-especial",
    "name": "Panetone con relleno",
    "category": "pan",
    "description": "Panetone con relleno de 450 g; consulta el sabor disponible.",
    "image": "https://doncake.app/assets/catalogo-17.webp",
    "alt": "Panetone cortado con relleno de color caramelo",
    "badge": "",
    "variants": [
      {
        "id": "panetone-relleno-especial-unidad",
        "label": "450 g",
        "price": 7
      }
    ]
  },
  {
    "id": "panetoncitos-personalizados",
    "name": "Panetoncitos personalizados",
    "category": "pan",
    "description": "Panetoncitos de 100 g en una cajita navideña personalizada, ideales para regalos, compañeros, amigo secreto o para disfrutar individualmente. Imagen referencial.",
    "image": "https://doncake.app/assets/catalogo-18.webp",
    "alt": "Imagen ilustrativa de panetoncitos navideños de 100 g con caja de regalo personalizada.",
    "badge": "Consulta el precio",
    "upcoming": true,
    "variants": []
  },
  {
    id: 'cake-navideno',
    name: 'Cake navideño',
    category: 'cake',
    description: 'Con glaseado y frutas. Elige el tamaño según las personas que se sienten a tu mesa.',
    image: 'https://doncake.app/assets/catalogo-06.webp',
    alt: 'Cake navideño en forma de rosca decorado con glaseado',
    badge: 'Tres tamaños',
    variants: [
      { id: 'cake250', image: 'https://doncake.app/assets/catalogo-19.webp', label: '250 g', price: 5 },
      { id: 'cake500', image: 'https://doncake.app/assets/catalogo-20.webp', label: '500 g', price: 10 },
      { id: 'cake1000', label: '1 kg', price: 15 }
    ]
  },
  {
    id: 'rompope',
    name: 'Rompope',
    category: 'bebida',
    description: 'Ponche de crema artesanal. Desde 6 botellas, consulta el precio especial para tu pedido.',
    image: 'https://doncake.app/assets/catalogo-21.webp',
    alt: 'Botella pequeña de rompope de color crema con tapa roja',
    badge: '',
    variants: [
      { id: 'rompope500', label: 'Botella pequeña · ½ litro', price: 6 },
      { id: 'rompope1000', label: 'Botella grande · 1 litro', price: 12, image: 'https://doncake.app/assets/catalogo-22.webp' }
    ]
  },
  {
    id: 'bolos',
    name: 'Bolis helados',
    category: 'bolo',
    description: 'Pregunta por vainilla, coco, capuchino, mazapán, cheesecake de fresa, pie de limón u Oreo. Confirmamos los sabores al pedir.',
    image: 'https://doncake.app/assets/catalogo-23.webp',
    alt: 'Bolis helados de varios colores en funditas individuales',
    badge: 'Solo diciembre',
    seasonal: 'diciembre',
    variants: [
      { id: 'bolo115', label: 'Por unidad', price: 1 }
    ]
  },
  {
    id: 'rosca-reyes',
    active: false,
    name: 'Rosca de Reyes',
    category: 'especial',
    description: 'En enero, consulta tamaños, precios y fechas de entrega directamente con DonCake.',
    image: 'https://doncake.app/assets/catalogo-24.webp',
    alt: 'Ilustración decorativa de Rosca de Reyes, no fotografía',
    badge: 'En enero',
    upcoming: true,
    variants: []
  }
];
