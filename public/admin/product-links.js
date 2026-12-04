import {svgIcon} from '../ui/icons.js';
import {uploadGalleryImage} from './gallery-upload.js';

const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const marketplaces = {gumroad:'Gumroad', superhive:'Superhive'};
const formatClicks = new Intl.NumberFormat();
const thumbnail = image => image.replace(/\/image\.webp$/, '/thumb.webp').replace(/\/sv-textures\.webp$/, '/sv-textures-small.webp');

function mountCoupon(form, api) {
  const {code, discount, visible} = form.elements;
  const fields = form.querySelector('fieldset');
  const reload = form.querySelector('[data-reload-coupon]');
  const status = form.querySelector('[data-coupon-status]');
  const errorMessage = form.querySelector('[data-coupon-error]');
  let version;

  function show(coupon) {
    code.value = coupon.code;
    discount.value = coupon.discount;
    visible.checked = coupon.visible;
    version = coupon.version;
  }

  async function load() {
    fields.disabled = true;
    reload.hidden = true;
    status.textContent = 'Loading coupon…';
    errorMessage.textContent = '';
    try {
      show((await api('product-links-coupon-get')).coupon);
      fields.disabled = false;
    } catch (error) {
      errorMessage.textContent = error.message;
      reload.hidden = false;
    } finally {
      status.textContent = '';
    }
  }

  reload.onclick = load;
  form.oninput = () => {status.textContent = '';};
  form.onsubmit = async event => {
    event.preventDefault();
    if (fields.disabled) return;
    const body = {code:code.value.trim(), discount:discount.valueAsNumber, visible:visible.checked, version};
    fields.disabled = true;
    reload.hidden = true;
    status.textContent = 'Saving coupon…';
    errorMessage.textContent = '';
    try {
      show((await api('product-links-coupon-save', body)).coupon);
      status.textContent = 'Coupon saved.';
    } catch (error) {
      status.textContent = '';
      errorMessage.textContent = error.message;
      reload.hidden = error.status !== 409;
    } finally {
      fields.disabled = false;
    }
  };
  load();
}

export function mountProductLinks({root, api, notify}) {
  root.innerHTML = `<div class="admin-product-links">
    <div class="page-heading"><div><p class="eyebrow">Website</p><h1>Product Links<span>.</span></h1></div>
      <a class="secondary" href="/links" target="_blank" rel="noopener">View public page ${svgIcon('arrowUpRight')}</a>
    </div>
    <form class="product-links-coupon" aria-labelledby="product-links-coupon-title">
      <h2 id="product-links-coupon-title">Discount coupon</h2>
      <fieldset disabled>
        <div class="product-links-coupon-fields">
          <label>Coupon code<input name="code" maxlength="120" spellcheck="false" autocapitalize="off" autocomplete="off" required></label>
          <label>Discount (%)<input name="discount" type="number" min="0.01" max="100" step="0.01" required></label>
        </div>
        <label class="check"><input name="visible" type="checkbox"> Show coupon on the public page</label>
        <button class="primary" type="submit">Save coupon</button>
      </fieldset>
      <p class="fine" data-coupon-status role="status"></p>
      <p data-coupon-error role="alert"></p>
      <button class="secondary" type="button" data-reload-coupon hidden>Reload saved coupon</button>
    </form>
    <div class="product-links-toolbar">
      <button class="primary" type="button" data-add-link disabled>${svgIcon('plus')} Add product</button>
      <button class="secondary" type="button" data-refresh-links>${svgIcon('refresh')} Refresh clicks</button>
    </div>
    <p class="fine" data-links-status role="status"></p>
    <ul class="product-links-list" aria-label="Products"></ul>
    <dialog aria-labelledby="product-link-editor-title">
      <form>
        <div class="dialog-head"><h2 id="product-link-editor-title"></h2><button type="button" data-close-editor aria-label="Close dialog">${svgIcon('close')}</button></div>
        <label>Cover image<input name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" autofocus></label>
        <img class="product-link-current-cover" alt="Current cover" hidden>
        <p class="fine">A square image works best. JPG, PNG, WebP or AVIF.</p>
        <label>Gumroad URL<input name="gumroad" type="url" maxlength="2048"></label>
        <label>Superhive URL<input name="superhive" type="url" maxlength="2048"></label>
        <p class="fine">Enter one or both marketplace URLs.</p>
        <details data-product-options>
          <summary>Display options</summary>
          <label>Display order<input name="position" type="number" min="0" max="9999" step="1" required></label>
          <p class="fine">Lower numbers appear first.</p>
          <label class="check"><input name="visible" type="checkbox"> Show on the public page</label>
        </details>
        <p class="fine" data-save-status role="status"></p>
        <p data-save-error role="alert"></p>
        <div class="actions"><button class="primary" type="submit">Save product</button></div>
      </form>
    </dialog>
  </div>`;
  const panel = root.querySelector('.admin-product-links');
  mountCoupon(panel.querySelector('.product-links-coupon'), api);
  const add = panel.querySelector('[data-add-link]');
  const refresh = panel.querySelector('[data-refresh-links]');
  const list = panel.querySelector('.product-links-list');
  const status = panel.querySelector('[data-links-status]');
  const dialog = panel.querySelector('dialog');
  const form = dialog.querySelector('form');
  const fields = form.elements;
  const cover = form.querySelector('img');
  const close = form.querySelector('[data-close-editor]');
  const errorMessage = form.querySelector('[data-save-error]');
  const saveStatus = form.querySelector('[data-save-status]');
  let products = [], editing = null, uploaded = null, saving = false, disposed = false, loadId = 0;

  function render() {
    list.innerHTML = products.map(product => {
      const name = escape(product.title);
      const counts = Object.entries(marketplaces).map(([platform, label]) => {
        const link = product.product_links.find(offer => offer.platform === platform);
        return link ? `<div><dt class="fine">${label}</dt><dd>${formatClicks.format(link.clicks)} <span class="fine">clicks</span></dd></div>` : '';
      }).join('');
      return `<li class="product-link-row">
        <img src="${escape(thumbnail(product.image))}" alt="" width="68" height="68" loading="lazy">
        <div class="product-link-summary"><strong>${name}</strong><span class="fine">${product.visible ? 'Published' : 'Hidden'} · Order ${product.position}</span></div>
        <dl class="product-link-count" aria-label="Marketplace clicks">${counts}</dl>
        <button class="secondary" type="button" data-edit-link="${escape(product.id)}" aria-label="Edit ${name}">${svgIcon('edit')} Edit</button>
      </li>`;
    }).join('');
  }

  async function load() {
    const request = ++loadId;
    refresh.disabled = true;
    status.textContent = 'Loading product links…';
    try {
      const result = await api('product-links-list');
      if (disposed || request !== loadId) return;
      products = result.products;
      render();
      add.disabled = false;
      status.textContent = products.length ? '' : 'Add a product to publish your first marketplace links.';
    } catch (error) {
      if (!disposed && request === loadId) status.textContent = error.message;
    } finally {if (request === loadId) refresh.disabled = false;}
  }

  function open(product = null) {
    editing = product;
    uploaded = null;
    form.reset();
    form.querySelector('h2').textContent = product ? 'Edit product' : 'Add product';
    form.querySelector('[data-product-options]').open = false;
    for (const platform of Object.keys(marketplaces)) {
      fields[platform].value = product?.product_links.find(link => link.platform === platform)?.destination ?? '';
    }
    fields.position.value = product?.position ?? 100;
    fields.visible.checked = product?.visible ?? true;
    fields.cover.required = !product;
    cover.hidden = !product;
    if (product) cover.src = thumbnail(product.image);
    else cover.removeAttribute('src');
    errorMessage.textContent = '';
    saveStatus.textContent = '';
    dialog.showModal();
  }

  add.onclick = () => open();
  refresh.onclick = load;
  list.onclick = event => {
    const id = event.target.closest('[data-edit-link]')?.dataset.editLink;
    if (id) open(products.find(product => product.id === id));
  };
  close.onclick = () => dialog.close();
  dialog.addEventListener('cancel', event => {if (saving) event.preventDefault();});
  fields.cover.onchange = () => {uploaded = null;};
  form.onsubmit = async event => {
    event.preventDefault();
    if (saving) return;
    const file = fields.cover.files[0];
    const gumroad = fields.gumroad.value.trim(), superhive = fields.superhive.value.trim();
    if (!gumroad && !superhive) {
      errorMessage.textContent = 'Enter at least one marketplace URL.';
      fields.gumroad.focus();
      return;
    }
    saving = true;
    const record = {
      title:editing?.title || file?.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' '), gumroad, superhive,
      visible:fields.visible.checked, position:fields.position.valueAsNumber, image:editing?.image,
      ...(editing ? {id:editing.id, version:editing.version} : {}),
    };
    for (const control of fields) control.disabled = true;
    errorMessage.textContent = '';
    saveStatus.textContent = file && !uploaded ? 'Uploading image…' : 'Saving product…';
    try {
      if (file && !uploaded) uploaded = await uploadGalleryImage(file, api, message => {saveStatus.textContent = message;}, 'product-links-upload');
      if (disposed) return;
      if (uploaded) record.image = uploaded.full;
      saveStatus.textContent = 'Saving product…';
      const {id} = await api('product-links-save', record);
      if (disposed) return;
      notify('Product saved.');
      await load();
      if (disposed) return;
      dialog.close();
      const editButton = [...list.querySelectorAll('[data-edit-link]')].find(button => button.dataset.editLink === id);
      (editButton || add).focus();
    } catch (error) {
      if (!disposed) errorMessage.textContent = error.message;
    } finally {
      saving = false;
      saveStatus.textContent = '';
      for (const control of fields) control.disabled = false;
    }
  };
  load();
  return () => {
    disposed = true;
    if (dialog.open) dialog.close();
    panel.remove();
  };
}
