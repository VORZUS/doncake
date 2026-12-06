(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const key='doncake-editorial-borrador-v1';
  for (const [id, label] of Object.entries(window.DONCAKE_CONFIG.categories)) {
    $('f-category').add(new Option(label, id));
  }
  const original=JSON.parse(JSON.stringify(window.DONCAKE_PRODUCTS || []));
  let products;
  try{const draft=JSON.parse(localStorage.getItem(key)||'null');products=Array.isArray(draft)?draft:original;}catch(e){products=original;}
  let active=products[0]?.id || null;
  let draftImage='';
  let editingNew=false;
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'producto';
  function store(){try{localStorage.setItem(key,JSON.stringify(products));}catch(e){$('editor-status').textContent='El almacenamiento del navegador está lleno. Exporta el archivo para no perder los cambios.';}}
  function renderList(){ $('editor-list').innerHTML=products.map(p=>`<button type="button" data-id="${escape(p.id)}" class="${p.id===active?'active':''}"><img src="${escape(p.image || 'https://doncake.app/assets/illustrations/rosca.webp')}" alt=""><span>${escape(p.name)}</span></button>`).join('')||'<p>No hay productos.</p>'; }
  function variantRow(v={}){
    const row=document.createElement('div'); row.className='variant-editor';
    if (v.id) row.dataset.variantId = v.id;
    row.innerHTML=`<label>Presentación<input class="v-label" maxlength="35" value="${escape(v.label||'')}" placeholder="Ej. 500 g" required></label><label>Precio ($)<input class="v-price" type="number" min="0" max="99999" step="0.01" value="${v.price??''}" required></label><label>Mínimo promo<input class="v-min" type="number" min="2" step="1" value="${v.promoMinQty??''}" placeholder="31"></label><label>Precio promo ($)<input class="v-promo" type="number" min="0" step="0.01" value="${v.promoPrice??''}" placeholder="1.75"></label><button type="button" class="remove-variant" aria-label="Eliminar presentación">×</button>`;
    row.querySelector('.remove-variant').addEventListener('click',()=>row.remove());
    $('variant-editors').appendChild(row);
  }
  function loadProduct(){
    const p=products.find(p=>p.id===active)||{};
    $('f-active').checked = p.active !== false;
    if (p.category && ![...$('f-category').options].some(option => option.value === p.category)) {
      $('f-category').add(new Option(p.category, p.category));
    }
    $('f-name').value=p.name||'';$('f-category').value=p.category||'especial';$('f-description').value=p.description||'';$('f-badge').value=p.badge||'';$('f-seasonal').value=p.seasonal||'';$('f-image').value=p.image||'';$('f-upcoming').checked=!!p.upcoming;
    $('image-preview').src=p.image||'https://doncake.app/assets/illustrations/rosca.webp';
    $('variant-editors').innerHTML='';
    (p.variants?.length?p.variants:[{}]).forEach(variantRow);
    draftImage='';$('f-upload').value='';$('editor-status').textContent='';renderList();
  }
  function setStatus(message){$('editor-status').textContent=message;}
  function saveProduct(){
    const name=$('f-name').value.trim();if(!name){setStatus('Escribe el nombre.');return false;}
    const current=products.find(p=>p.id===active);
    const newId=current?.id||slug(name)+'-'+Date.now().toString(36).slice(-5);
    const variants=Array.from(document.querySelectorAll('.variant-editor')).map((row,i)=>{
      const label=row.querySelector('.v-label').value.trim(); const priceText=row.querySelector('.v-price').value.trim();
      const minText=row.querySelector('.v-min').value.trim();const promoText=row.querySelector('.v-promo').value.trim();
      if (!label || !priceText) return null;
      const previous=current?.variants?.find(v=>v.id===row.dataset.variantId);
      const variant={...(previous?.image && !draftImage && $('f-image').value.trim()===current.image ? {image:previous.image} : {}),id:row.dataset.variantId||`${slug(label)}-${Date.now().toString(36)}-${i+1}`,label,price:Number(priceText)};
      if(minText!==''&&promoText!==''){variant.promoMinQty=Number(minText);variant.promoPrice=Number(promoText);}
      return variant;
    }).filter(Boolean);
    if(!variants.length&&!$('f-upcoming').checked){setStatus('Agrega al menos una presentación con precio.');return false;}
    if(variants.some(v=>!Number.isFinite(v.price)||v.price<0 || (v.promoMinQty!=null&&(!Number.isInteger(v.promoMinQty)||v.promoMinQty<2||v.promoPrice<0)))){setStatus('Revisa los precios y las promociones.');return false;}
    const image=(draftImage||$('f-image').value.trim()||'https://doncake.app/assets/illustrations/rosca.webp');
    const p={id:newId,name,active:$('f-active').checked,category:$('f-category').value,description:$('f-description').value.trim(),image,alt:`Imagen del producto ${name}`,badge:$('f-badge').value.trim(),variants,};
    const seasonal=$('f-seasonal').value.trim();if(seasonal)p.seasonal=seasonal;
    if($('f-upcoming').checked)p.upcoming=true;
    const i=products.findIndex(p=>p.id===newId);
    if(i===-1)products.push(p);else products[i]=p;
    active=newId;editingNew=false;store();loadProduct();setStatus('✓ Guardado en este navegador. Descarga products.js para publicarlo.');return true;
  }
  $('editor-list').addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(!b)return;active=b.dataset.id;editingNew=false;loadProduct();});
  $('editor-form').addEventListener('submit',e=>{e.preventDefault();saveProduct();});
  $('new-product').addEventListener('click',()=>{active=null;editingNew=true;loadProduct();$('f-name').focus();});
  $('new-variant').addEventListener('click',()=>variantRow());
  $('delete-product').addEventListener('click',()=>{if(!active)return;const p=products.find(p=>p.id===active);if(!p||!confirm(`¿Eliminar «${p.name}» del catálogo en este editor?`))return;products=products.filter(p=>p.id!==active);active=products[0]?.id||null;store();loadProduct();setStatus('Producto eliminado del borrador. Exporta para publicar.');});
  $('restore').addEventListener('click',()=>{if(!confirm('¿Restaurar todos los productos originales? Se perderán los cambios no exportados.'))return;products=JSON.parse(JSON.stringify(original));active=products[0]?.id||null;store();loadProduct();setStatus('Catálogo original restaurado.');});
  $('f-image').addEventListener('change',e=>{$('image-preview').src=e.target.value.trim()||'https://doncake.app/assets/illustrations/rosca.webp';draftImage='';});
  $('f-upload').addEventListener('change',e=>{
    const file=e.target.files?.[0];if(!file)return;
    if(!file.type.startsWith('image/')){setStatus('Selecciona JPG, PNG o WebP.');return;}
    const fr=new FileReader();fr.onload=()=>{
      const im=new Image(); im.onload=()=>{
        const max=880, scale=Math.min(1,max/Math.max(im.width,im.height));
        const canvas=document.createElement('canvas');canvas.width=Math.round(im.width*scale);canvas.height=Math.round(im.height*scale);
        canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);
        draftImage=canvas.toDataURL('image/jpeg',.79);$('image-preview').src=draftImage;$('f-image').value='';
        setStatus('Imagen cargada. Guarda el producto y luego exporta products.js.');
      };im.onerror=()=>setStatus('No se pudo leer esa imagen.');im.src=fr.result;
    };fr.readAsDataURL(file);
  });
  $('download-products').addEventListener('click',()=>{
    const body=`/* DonCake — Catálogo exportado desde editar-catalogo.html */\nwindow.DONCAKE_PRODUCTS = ${JSON.stringify(products,null,2)};\n`;
    const blob=new Blob([body],{type:'text/javascript;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='products.js';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);setStatus('Archivo descargado. Reemplaza js/products.js dentro de tu página web.');
  });
  renderList();loadProduct();
})();
