(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const config = window.DONCAKE_CONFIG;
  const products = window.DONCAKE_PRODUCTS.filter(product => product.active !== false);
  const order = DonCakeOrder;
  const money = order.money;
  const today = () => order.businessDate(new Date(), config.timeZone);
  const month = () => Number(today().slice(5, 7));
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const cartKey = 'doncake_editorial_cart_v3';
  const aliases = {'pascua-250':'pan250','pascua-500':'pan500','pascua-relleno':'relleno500','pascua-chocolate':'chocolate500','cake-250':'cake250','cake-500':'cake500','cake-1kg':'cake1000','rompope-medio':'rompope500','rompope-litro':'rompope1000','bolos':'bolo115'};
  const entries = products.flatMap(product => product.variants.map(variant => ({product, variant})));
  let selected = 'todos';
  let search = '';
  const normalized = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const matches = p => (!search || normalized(p.name+' '+p.description).includes(normalized(search)));
  let focusBeforeCart;
  let showTimer;
  let cart;
  try {
    const saved = localStorage.getItem(cartKey);
    const raw = saved ? JSON.parse(saved) : Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('doncake_cart_v2') || '{}')).map(([id, qty]) => [aliases[id], qty]));
    cart = Object.fromEntries(entries.map(({variant}) => [variant.id,raw?.[variant.id]]).filter(([,q]) => Number.isInteger(q) && q > 0 && q <= order.maxQuantity));
  } catch { cart = {}; }

  function currentLines() {
    const items = entries.map(({product, variant}) => ({id:product.id, variantId:variant.id, qty:cart[variant.id]}));
    return order.orderLines(items,products,config,month());
  }

  function toast(message) {
    const node = byId('toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(showTimer);
    showTimer = setTimeout(() => node.classList.remove('show'),2300);
  }

  function adjust(variantId, quantity, refresh = true) {
    if (!Number.isInteger(quantity) || !entries.some(({variant}) => variant.id === variantId)) return;
    if (quantity <= 0) delete cart[variantId];
    else cart[variantId] = Math.min(quantity,order.maxQuantity);
    try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch {}
    if (refresh) renderCart();
  }

  function renderProducts() {
    const parts = entries.filter(({product}) => !product.upcoming && matches(product) && (selected === 'todos' || product.category === selected)).map(({product,variant}) => {
      const available = order.canOrder(product,config,month());
      const picture = variant.image || product.image;
      const imageAlt = variant.image ? product.name + ', ' + variant.label : product.alt || product.name;
      return `<article class="product-card"><div class="product-visual">
        <button class="product-photo-link" type="button" data-detail="${escape(product.id)}" data-variant="${escape(variant.id)}" aria-label="Ver detalles de ${escape(product.name)}"><img src="${escape(picture)}" alt="${escape(imageAlt)}" loading="lazy"></button>
        ${product.badge ? `<span class="product-tag">${escape(product.badge)}</span>` : ''}
        ${available ? `<button class="product-add" type="button" data-add="${escape(variant.id)}" aria-label="Agregar ${escape(product.name)} de ${escape(variant.label)}">+</button>` : ''}
        </div><div class="product-details"><span class="product-presentation">${escape(variant.label)}</span>
        <h3 class="product-name"><button class="product-title-link" type="button" data-detail="${escape(product.id)}" data-variant="${escape(variant.id)}">${escape(product.name)}</button></h3><p class="product-note">${escape(product.description)}</p>
        <strong class="product-price">${money(variant.price)}</strong>
        ${config.enableWholesale && variant.promoMinQty ? `<span class="product-deal">Desde ${variant.promoMinQty} unidades · ${money(variant.promoPrice)} c/u</span>` : ''}
        ${!available ? '<span class="product-deal">Pedidos solo en diciembre.</span>' : ''}
        <button class="product-detail-link" type="button" data-detail="${escape(product.id)}" data-variant="${escape(variant.id)}">Ver detalles <span aria-hidden="true">↗</span></button>
        </div></article>`;
    });
    for (const product of products.filter(p => config.showUpcoming && p.upcoming && matches(p) && (selected === 'todos' || selected === p.category))) {
      parts.push(`<article class="product-card"><div class="product-visual"><button class="product-photo-link" type="button" data-detail="${escape(product.id)}" aria-label="Ver detalles de ${escape(product.name)}"><img src="${escape(product.image)}" alt="${escape(product.alt)}" loading="lazy"></button><span class="product-tag">${escape(product.badge || 'Próximamente')}</span></div><div class="product-details">${product.id === 'panetoncitos-personalizados' ? '<span class="product-presentation">100 g</span>' : ''}<h3 class="product-name"><button class="product-title-link" type="button" data-detail="${escape(product.id)}">${escape(product.name)}</button></h3><p class="product-note">${escape(product.description)}</p><button class="product-detail-link" type="button" data-detail="${escape(product.id)}">Ver detalles <span aria-hidden="true">↗</span></button><a class="underline-link" href="${escape(order.whatsappLink(config.whatsapp, 'Hola, DonCake. Quisiera consultar el precio y la disponibilidad de ' + product.name + '.'))}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp ↗</a></div></article>`);
    }
    byId('products-grid').innerHTML = parts.join('') || '<p>No encontramos productos. Prueba con otra búsqueda.</p>';
    byId('shop-count').textContent = parts.length + (parts.length === 1 ? ' presentación disponible en el catálogo' : ' presentaciones en el catálogo');
    byId('shop-category-title').textContent = selected === 'todos' ? 'Todos los productos' : config.categories[selected] || selected;
  }

  function setFilter(filter) {
    selected = filter;
    document.querySelectorAll('.filter').forEach(button => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderProducts();
  }

  function renderCart() {
    const lines = currentLines();
    byId('rompope-quote').hidden = !order.rompopeQuote(lines);
    byId('cart-badge').textContent = lines.reduce((count,line) => count + line.qty,0);
    byId('cart-total').textContent = money(order.total(lines));
    byId('checkout-button').disabled = !lines.length;
    byId('cart-items').innerHTML = lines.map(line => {
      const {product,variant,qty,price,sum} = line;
      const id = escape(variant.id);
      return `<div class="cart-item"><img class="cart-thumb" src="${escape(variant.image || product.image)}" alt="">
        <div><div class="cart-name">${escape(product.name)}</div><div class="cart-size">${escape(variant.label)} · ${money(price)} c/u</div><div class="cart-item-price">${money(sum)}</div>
        <div class="cart-discount"${price < variant.price ? '' : ' hidden'}>Precio por cantidad aplicado</div>
        <div class="cart-row"><div class="qty-controls"><button data-step="-1" data-id="${id}" aria-label="Restar una unidad">−</button>
        <input type="number" min="1" max="${order.maxQuantity}" step="1" value="${qty}" data-quantity="${id}" aria-label="Cantidad de ${escape(product.name)}, ${escape(variant.label)}">
        <button data-step="1" data-id="${id}" aria-label="Sumar una unidad">+</button></div><button class="remove-item" data-remove="${id}">Quitar</button></div></div></div>`;
    }).join('') || '<div class="cart-empty"><span>✳</span><h3>Tu carrito te espera.</h3><p>Elige un producto de la colección para empezar tu pedido.</p></div>';
  }

  const drawer = byId('cart-drawer');
  const backdrop = byId('drawer-backdrop');
  const dialog = byId('checkout-dialog');
  const form = byId('checkout-form');
  const notice = byId('checkout-notice');

  function openCart() {
    focusBeforeCart = document.activeElement;
    drawer.inert = false;
    backdrop.hidden = false;
    backdrop.classList.add('open');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    byId('close-cart').focus();
  }

  function closeCart() {
    focusBeforeCart?.focus();
    drawer.inert = true;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden','true');
    backdrop.classList.remove('open');
    backdrop.hidden = true;
    document.body.style.overflow = '';
  }

  function prepCheckout() {
    const lines = currentLines();
    if (!lines.length) return;
    closeCart();
    byId('checkout-total-value').textContent = money(order.total(lines));
    byId('checkout-quote').hidden = !order.rompopeQuote(lines);
    byId('order-proof-lines').innerHTML = lines.map(({product,variant,qty,sum}) => `<li><span><b>${qty} × ${escape(product.name)}</b><small>${escape(variant.label)}</small></span><strong>${money(sum)}</strong></li>`).join('');
    notice.textContent = '';
    form.elements.date.min = today();
    validateDate();
    dialog.showModal();
  }

  function validateDate() {
    const date = form.elements.date;
    const wrongMonth = date.value && currentLines().some(line => line.product.seasonal === 'diciembre') && date.value.slice(5,7) !== '12';
    date.setCustomValidity(wrongMonth ? 'Los bolis helados se entregan solo en diciembre. Elige una fecha de diciembre o quítalos del carrito.' : '');
  }

  function message() {
    validateDate();
    const name = form.elements.customer;
    name.setCustomValidity(name.value.trim() ? '' : 'Escribe tu nombre.');
    if (!form.reportValidity()) return '';
    const lines = currentLines();
    if (!lines.length) return '';
    return order.message(lines, {name:name.value.trim(), date:form.elements.date.value, method:form.elements.delivery.value, notes:form.elements.notes.value.trim()});
  }

  const productDialog = byId('product-dialog');
  const productBody = byId('product-dialog-body');
  let productFocus;
  let detailProduct;
  let detailVariant;

  function openProduct(id, variantId) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const wasOpen = productDialog.open;
    if (!wasOpen) productFocus = document.activeElement;
    detailProduct = product;
    detailVariant = product.variants.find(v => v.id === variantId) || product.variants[0];
    const v = detailVariant;
    const available = order.canOrder(product,config,month());
    const quote = !v;
    const picture = v?.image || product.image;
    const label = v?.label || (product.id === 'panetoncitos-personalizados' ? '100 g' : 'Por consultar');
    const related = products.filter(p => p.id !== id && p.category === product.category && (!p.upcoming || config.showUpcoming)).sort((a,b) => Number(b.image.includes('panetone-')) - Number(a.image.includes('panetone-'))).slice(0,3);
    productBody.innerHTML = `<div class="pd-breadcrumb">Inicio <span>/</span> Tienda <span>/</span> ${escape(config.categories[product.category] || product.category)}</div><div class="pd-shop-layout"><aside class="pd-shop-sidebar"><h3>Categorías</h3>${Object.entries(config.categories).map(([key,title]) => `<button type="button" data-pd-category="${escape(key)}" ${key===product.category ? 'class="current"' : ''}>${escape(title)}</button>`).join('')}<p>Pedidos artesanales por WhatsApp.</p></aside><div class="pd-shop-content">
      <div class="pd-main"><div class="pd-photo"><img src="${escape(picture)}" alt="${escape(v?.image ? product.name + ', ' + v.label : product.alt || product.name)}">${product.badge ? `<span class="product-tag">${escape(product.badge)}</span>` : ''}</div>
      <div class="pd-copy"><span class="eyebrow">${escape(config.categories[product.category] || 'Colección DonCake')}</span><h2 id="product-dialog-title">${escape(product.name)}</h2><div class="pd-price">${v ? money(v.price) : 'Precio por consultar'}</div><p>${escape(product.description)}</p>
      ${product.variants.length > 1 ? `<label class="pd-label" for="pd-variant">Presentación</label><select id="pd-variant" class="pd-select">${product.variants.map(option => `<option value="${escape(option.id)}"${option.id === v.id ? ' selected' : ''}>${escape(option.label)} · ${money(option.price)}</option>`).join('')}</select>` : `<div class="pd-fact"><span>Presentación</span><strong>${escape(label)}</strong></div>`}
      ${available ? `<div class="pd-order"><div class="pd-quantity"><label for="pd-qty">Cantidad</label><input id="pd-qty" type="number" min="1" max="${order.maxQuantity}" value="1" step="1"></div><button class="button-primary" type="button" data-pd-add>Agregar al carrito <span>↗</span></button></div>${config.enableWholesale && v.promoMinQty ? `<p class="pd-discount">Desde ${v.promoMinQty} unidades · ${money(v.promoPrice)} c/u</p>` : ''}` : quote ? `<a class="button-primary pd-contact" href="${escape(config.whatsapp ? order.whatsappLink(config.whatsapp,'Hola, DonCake. Quisiera consultar el precio y la disponibilidad de ' + product.name + '.') : config.instagram)}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp <span>↗</span></a>` : '<p>Pedidos solo en diciembre.</p>'}
      <small class="pd-muted">Pedidos sujetos a disponibilidad y confirmación.</small></div></div>
      <div class="pd-tabs" role="tablist" aria-label="Información del producto"><button type="button" id="pd-tab-desc" role="tab" aria-selected="true" aria-controls="pd-desc" data-pd-tab="desc">Descripción</button><button type="button" id="pd-tab-info" role="tab" aria-selected="false" aria-controls="pd-info" tabindex="-1" data-pd-tab="info">Información adicional</button></div>
      <div id="pd-desc" class="pd-tab-panel" role="tabpanel" aria-labelledby="pd-tab-desc"><p>${escape(product.description)}</p></div><div id="pd-info" class="pd-tab-panel" role="tabpanel" aria-labelledby="pd-tab-info" hidden><dl><div><dt>Presentación</dt><dd>${escape(label)}</dd></div><div><dt>Categoría</dt><dd>${escape(config.categories[product.category] || product.category)}</dd></div><div><dt>Precio</dt><dd>${v ? money(v.price) : 'Por consultar'}</dd></div></dl></div>
      ${related.length ? `<section class="pd-related"><h3>También te puede gustar.</h3><div class="pd-related-grid">${related.map(p => `<button type="button" data-pd-related="${escape(p.id)}"><img src="${escape(p.image)}" alt="${escape(p.alt || p.name)}"><strong>${escape(p.name)}</strong><span>${p.variants.length ? money(p.variants[0].price) : 'Consultar precio'}</span></button>`).join('')}</div></section>` : ''}</div></div>`;
    if (!wasOpen) productDialog.showModal();
    productDialog.scrollTop = 0;
    byId('product-close').focus();
  }
  function selectProductTab(tab) {
    for (const name of ['desc','info']) {
      byId('pd-' + name).hidden = name !== tab;
      const b = byId('pd-tab-' + name);
      b.setAttribute('aria-selected',String(name === tab));
      b.tabIndex = name === tab ? 0 : -1;
    }
  }
  productDialog.addEventListener('click',event => {
    if (event.target === productDialog || event.target.closest('#product-close')) {productDialog.close(); return;}
    const category = event.target.closest('[data-pd-category]');
    if (category) { productDialog.close(); setFilter(category.dataset.pdCategory); byId('catalogo').scrollIntoView(); return; }
    const related = event.target.closest('[data-pd-related]');
    if (related) {openProduct(related.dataset.pdRelated); return;}
    const tab = event.target.closest('[data-pd-tab]');
    if (tab) {selectProductTab(tab.dataset.pdTab);return;}
    if (event.target.closest('[data-pd-add]') && detailVariant && order.canOrder(detailProduct,config,month())) {
      const qty = byId('pd-qty');
      if (!qty.reportValidity() || !Number.isInteger(Number(qty.value)) || Number(qty.value)<1) return;
      adjust(detailVariant.id,(cart[detailVariant.id] || 0) + Number(qty.value));
      const name = detailProduct.name;
      productDialog.close();
      toast(name + ' añadido al pedido.');
    }
  });
  productDialog.addEventListener('keydown',event => {
    if (!event.target.closest('[role="tab"]') || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const tab = event.key === 'Home' ? 'desc' : event.key === 'End' ? 'info' : event.target.dataset.pdTab === 'desc' ? 'info' : 'desc';
    selectProductTab(tab); byId('pd-tab-' + tab).focus();
  });
  productDialog.addEventListener('change',event => {if(event.target.id === 'pd-variant') openProduct(detailProduct.id,event.target.value);});
  productDialog.addEventListener('close',() => productFocus?.focus());

  byId('products-grid').addEventListener('click', event => {
    const detail = event.target.closest('[data-detail]');
    if (detail) { openProduct(detail.dataset.detail, detail.dataset.variant); return; }
    const id = event.target.closest('[data-add]')?.dataset.add;
    const entry = entries.find(({variant}) => variant.id === id);
    if (!entry || !order.canOrder(entry.product,config,month())) return;
    adjust(id,(cart[id] || 0) + 1);
    toast(entry.product.name + ' añadido al pedido.');
  });
  document.querySelectorAll('[data-category-link]').forEach(button => button.addEventListener('click', () => {
    setFilter(button.dataset.categoryLink);
    byId('catalogo').scrollIntoView();
  }));
  const filters = document.querySelector('.filters');
  const categories = new Set(products.filter(p => !p.upcoming || config.showUpcoming).map(p => p.category));
  for (const category of categories) {
    if ([...filters.querySelectorAll('button')].some(button=>button.dataset.filter === category)) continue;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'filter'; button.dataset.filter = category;
    button.textContent = config.categories[category] || category;
    filters.append(button);
  }
  filters.addEventListener('click',event => { const button = event.target.closest('[data-filter]'); if (button) setFilter(button.dataset.filter); });
  byId('shop-search').addEventListener('input', e => { search = e.target.value.trim(); renderProducts(); });
  byId('side-cart').addEventListener('click',openCart);
  byId('cart-trigger').addEventListener('click',openCart);
  byId('close-cart').addEventListener('click',closeCart);
  backdrop.addEventListener('click',closeCart);
  drawer.addEventListener('keydown',event => {
    if (event.key === 'Escape') closeCart();
    if (event.key !== 'Tab') return;
    const controls = [...drawer.querySelectorAll('button:not(:disabled),input')];
    const first = controls[0], last = controls[controls.length-1];
    if (event.shiftKey && document.activeElement === first) {event.preventDefault();last.focus();}
    else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first.focus();}
  });
  byId('cart-items').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.remove) {adjust(button.dataset.remove,0); byId('close-cart').focus(); return;}
    if (button.dataset.step) {
      adjust(button.dataset.id,(cart[button.dataset.id] || 0) + Number(button.dataset.step));
      ([...drawer.querySelectorAll('[data-step]')].find(b => b.dataset.id === button.dataset.id && b.dataset.step === button.dataset.step) || byId('close-cart')).focus();
    }
  });
  byId('cart-items').addEventListener('input',event => {
    const input = event.target.closest('[data-quantity]');
    if (!input || !input.value || !input.validity.valid) return;
    adjust(input.dataset.quantity, Number(input.value), false);
    const lines = currentLines();
    const line = lines.find(item => item.variantId === input.dataset.quantity);
    if (!line) return;
    const row = input.closest('.cart-item');
    row.querySelector('.cart-size').textContent = line.variant.label + ' · ' + money(line.price) + ' c/u';
    row.querySelector('.cart-item-price').textContent = money(line.sum);
    row.querySelector('.cart-discount').hidden = line.price >= line.variant.price;
    byId('rompope-quote').hidden = !order.rompopeQuote(lines);
    byId('cart-total').textContent = money(order.total(lines));
    byId('cart-badge').textContent = lines.reduce((count,item) => count + item.qty,0);
  });
  byId('cart-items').addEventListener('focusout', event => {
    const input = event.target.closest('[data-quantity]');
    if (input) input.value = cart[input.dataset.quantity] || 1;
  });
  byId('checkout-button').addEventListener('click',prepCheckout);
  byId('close-checkout').addEventListener('click',() => dialog.close());
  dialog.addEventListener('close',() => byId('cart-trigger').focus());
  dialog.addEventListener('click',event => { if (event.target === dialog && !event.target.closest('form')) { const r=dialog.getBoundingClientRect(); if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close(); }});
  form.elements.date.addEventListener('input',validateDate);
  form.elements.customer.addEventListener('input',() => form.elements.customer.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = message();
    if (!text) return;
    window.open(order.whatsappLink(config.whatsapp,text),'_blank','noopener,noreferrer');
    notice.textContent = config.whatsapp ? 'Revisa el mensaje en WhatsApp y pulsa enviar para consultar tu pedido.' : 'Selecciona tu chat con DonCake para enviar el mensaje.';
  });
  byId('copy-order').addEventListener('click', async () => {
    const text = message();
    if (!text) return;
    try { await navigator.clipboard.writeText(text); notice.textContent = 'Mensaje copiado. Ya puedes pegarlo en tu conversación con DonCake.'; }
    catch { window.prompt('Copia el mensaje de tu pedido',text); }
  });
  if (!config.whatsapp) {
    byId('send-order').textContent = 'Compartir por WhatsApp ↗';
    byId('instagram-order').hidden = false;
  }
  byId('menu-toggle').addEventListener('click',() => {
    const open = byId('mobile-nav').classList.toggle('open');
    byId('menu-toggle').setAttribute('aria-expanded',String(open));
  });
  byId('mobile-nav').addEventListener('click',() => {byId('mobile-nav').classList.remove('open'); byId('menu-toggle').setAttribute('aria-expanded','false');});
  byId('year').textContent = today().slice(0,4);
  const classic = products.find(p => p.id === 'pan-clasico');
  const breaks = config.enableWholesale ? (classic?.variants || []).filter(v => Number.isInteger(v.promoMinQty) && Number.isFinite(v.promoPrice)) : [];
  const wholesale = byId('mayoristas');
  if (breaks.length) {
    wholesale.querySelector('.wholesale-row').innerHTML = breaks.map(v => `<div><small>${escape(v.label.toUpperCase())} · DESDE ${v.promoMinQty} UNIDADES</small><strong>${money(v.promoPrice)}</strong></div>`).join('');
    const explanation = breaks.map(v => `${v.label}: ${money(v.promoPrice)} por unidad a partir de ${v.promoMinQty} panes`).join('. ');
    byId('faq-wholesale').textContent = 'Sí. Cada tamaño de Pan de Pascua clásico se cuenta por separado. ' + explanation + '.';
  } else if (config.enableWholesale) {
    byId('faq-wholesale').textContent = 'Consulta con DonCake el precio especial del Pan de Pascua clásico desde 31 unidades de la misma presentación (250 g o 450 g).';
  } else {
    wholesale.hidden = true;
    document.querySelector('.catalog-note').hidden = true;
    document.querySelectorAll('a[href="#mayoristas"]').forEach(link => { link.hidden = true; });
    byId('faq-wholesale').textContent = 'Consulta con DonCake las condiciones para tu pedido.';
  }
  if (!order.isCampaignActive(config.campaign,month())) {
    byId('season-strip').textContent = month() === 1 ? 'ENERO · TEMPORADA DE REYES' : 'DONCAKE · PASTELERÍA POR ENCARGO';
    byId('season-title').textContent = month() === 1 ? 'EDICIÓN DE REYES' : 'COLECCIÓN ARTESANAL';
    byId('catalog-season').textContent = 'temporada.';
  }
  setFilter('todos');
  renderCart();
})();
