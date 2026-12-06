// Número de pedidos con código de país y solo dígitos. Vacío permite compartir manualmente.
const WHATSAPP_NUMBER = '593983011553';

window.DONCAKE_CONFIG = {
  whatsapp: WHATSAPP_NUMBER,
  instagram: 'https://www.instagram.com/doncake.ec/',
  timeZone: 'America/Guayaquil',
  showUpcoming: true,
  enableDecemberBolos: true,
  enableWholesale: true,
  campaign: {
    enabled: true,
    months: [11, 12],
    text: 'Pastelería de Navidad · Pedidos por encargo'
  },
  categories: {
    pan: 'Panes de Pascua',
    cake: 'Cakes navideños',
    bebida: 'Rompope',
    bolo: 'Bolis helados'
  }
};
