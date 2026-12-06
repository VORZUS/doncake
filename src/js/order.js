'use strict';

const DonCakeOrder = (() => {
  const maxQuantity = 10000;
  const money = value => '$' + value.toFixed(2).replace('.', ',');

  function businessDate(date, timeZone) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(date);
    const part = type => parts.find(item => item.type === type).value;
    return [part('year'), part('month'), part('day')].join('-');
  }

  function canOrder(product, config, month) {
    if (!product || product.active === false || product.upcoming || !product.variants?.length) return false;
    return product.seasonal !== 'diciembre' || (config.enableDecemberBolos && month === 12);
  }

  function isCampaignActive(campaign, month) {
    return Boolean(campaign?.enabled && campaign.months?.includes(month));
  }

  function priceFor(variant, quantity, enableWholesale) {
    const discounted = enableWholesale && Number.isInteger(variant.promoMinQty) &&
      quantity >= variant.promoMinQty && Number.isFinite(variant.promoPrice);
    return discounted ? variant.promoPrice : variant.price;
  }

  function orderLines(cart, products, config, month) {
    const lines = [];
    for (const entry of cart) {
      const product = products.find(item => item.id === entry?.id);
      if (!canOrder(product, config, month)) continue;
      const variant = product.variants.find(item => item.id === entry.variantId);
      if (!variant || !Number.isInteger(entry.qty) || entry.qty < 1 || entry.qty > maxQuantity) continue;
      const price = priceFor(variant, entry.qty, config.enableWholesale);
      lines.push({ ...entry, product, variant, price, sum: Math.round(price * 100) * entry.qty / 100 });
    }
    return lines;
  }

  const total = lines => lines.reduce((cents, line) => cents + Math.round(line.sum * 100), 0) / 100;

  function rompopeQuote(lines) {
    const bottles = lines.reduce((count, line) => count + (line.product.id === 'rompope' ? line.qty : 0), 0);
    return bottles >= 6;
  }

  function message(lines, customer) {
    const detail = lines.map(line => {
      const wholesale = line.price < line.variant.price ? ' · precio por cantidad' : '';
      return `• *${line.product.name}* · ${line.variant.label}\n  ${line.qty} × ${money(line.price)} c/u = ${money(line.sum)}${wholesale}`;
    });
    return [
      '*DONCAKE | Solicitud de pedido*',
      '',
      'Hola, DonCake. Quisiera consultar la disponibilidad de esta selección.',
      '',
      ...detail,
      '',
      `*Total de productos: ${money(total(lines))}*`,
      ...(rompopeQuote(lines) ? ['¿Me confirman el precio especial del rompope para esta cantidad?'] : []),
      '',
      `*A nombre de:* ${customer.name}`,
      ...(customer.event ? [`*Empresa o evento:* ${customer.event}`] : []),
      `*Fecha deseada:* ${customer.date.split('-').reverse().join('/')}`,
      `*Entrega o retiro:* ${customer.method}`,
      ...(customer.notes ? [`*Observaciones:* ${customer.notes}`] : []),
      '',
      'Quedo pendiente de su confirmación y del costo de entrega, si corresponde. Muchas gracias.'
    ].join('\n');
  }

  function whatsappLink(phone, summary) {
    const number = /^\d{7,15}$/.test(phone) ? phone : '';
    return `https://wa.me/${number}?text=${encodeURIComponent(summary)}`;
  }

  return { maxQuantity, money, businessDate, canOrder, isCampaignActive, priceFor, orderLines, total, rompopeQuote, message, whatsappLink };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = DonCakeOrder;
