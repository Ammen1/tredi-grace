(function () {
  'use strict';
  if (!window.TREDI_SHOP) {
    document.getElementById('grid').textContent =
      'The products could not load. Please message @tredi_graceofficial on Instagram.';
    return; // products.js has a typing mistake.
  }
  const { currency, phone, instagram } = window.TREDI_SHOP;
  const Bag = window.TrediBag;
  const products = Bag.uniqueIds(window.TREDI_SHOP.products.map(Bag.complete));
  const STORAGE_KEY = 'tredi-grace-bag';
  const TOAST_MS = 2600;
  const $ = (id) => document.getElementById(id);
  const find = (id) => products.find((p) => p.id === id);

  let bag = loadBag();
  let staged = products[0];
  let opened = null;
  let toastTimer = 0;

  function loadBag() {
    try {
      return Bag.clean(JSON.parse(localStorage.getItem(STORAGE_KEY)), products);
    } catch (error) {
      return []; // Storage is blocked or damaged: start with an empty bag.
    }
  }

  function saveBag(next) {
    bag = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
    } catch (error) {
      // Private browsing can block storage. The bag still works until the page closes.
    }
    renderBag();
  }

  /* Builds an element. Text is always set as text, never as HTML. */
  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  const picture = (product, alt = product.name) =>
    el('img', { src: product.image, alt, width: 1440, height: 1050 });

  function toast(text) {
    $('toast').textContent = text;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), TOAST_MS);
  }

  function addToBag(product, color = '') {
    saveBag(Bag.add(bag, product.id, color));
    toast(`${product.name}${color ? `, ${color.toLowerCase()},` : ''} is in your bag`);
  }

  function renderGrid() {
    $('grid').replaceChildren(...products.map((product) => {
      const open = el('button', { type: 'button', className: 'photo', onclick: () => openProduct(product) }, picture(product, ''));
      open.setAttribute('aria-label', `View ${product.name}`);
      const hasColors = product.colors.length > 0;
      const buy = el('button', {
        type: 'button',
        className: 'button navy',
        textContent: hasColors ? 'Choose colour' : 'Add to bag',
        onclick: () => (hasColors ? openProduct(product) : addToBag(product))
      });
      buy.setAttribute('aria-label', `${buy.textContent}: ${product.name}`);
      return el('article', {}, open, el('div', { className: 'card-copy' },
        el('div', {},
          el('h3', { textContent: product.name }),
          el('p', { textContent: product.type }),
          el('p', { className: 'price', textContent: Bag.formatPrice(product.price, currency) })),
        buy));
    }));
  }

  function stage(product) {
    staged = product;
    $('stage-image').src = product.image;
    $('stage-image').alt = product.name;
    $('stage-name').textContent = product.name;
    $('stage-type').textContent = product.type;
    [...$('picker').children].forEach((button, i) => {
      button.setAttribute('aria-pressed', String(products[i] === product));
    });
  }

  function renderPicker() {
    $('picker').replaceChildren(...products.map((product) => {
      const button = el('button', { type: 'button', onclick: () => stage(product) }, picture(product, ''));
      button.setAttribute('aria-label', product.name);
      return button;
    }));
  }

  function openProduct(product) {
    opened = product;
    $('product-image').src = product.image;
    $('product-image').alt = product.name;
    $('product-name').textContent = product.name;
    $('product-type').textContent = product.type;
    $('product-price').textContent = Bag.formatPrice(product.price, currency);
    $('product-details').replaceChildren(...product.details.map((text) => el('li', { textContent: text })));
    $('product-colors').hidden = product.colors.length === 0;
    $('color-options').replaceChildren(...product.colors.map((color, i) =>
      el('label', {}, el('input', { type: 'radio', name: 'color', value: color, checked: i === 0 }), el('span', { textContent: color }))));
    $('product').showModal();
  }

  function bagLine(line) {
    const product = find(line.id);
    const label = `${product.name}${line.color ? `, ${line.color}` : ''}`;
    const change = (qty, key) => {
      saveBag(Bag.setQty(bag, line.id, line.color, qty));
      // The pressed button was redrawn: focus its replacement, or the title if the line is gone.
      const again = [...$('bag-lines').querySelectorAll('button')].find((b) => b.dataset.key === key);
      (again && !again.disabled ? again : $('bag-title')).focus();
    };
    const step = (text, name, qty) => {
      const key = `${name}|${label}|${line.id}`;
      const button = el('button', { type: 'button', textContent: text, onclick: () => change(qty, key) });
      button.dataset.key = key;
      button.setAttribute('aria-label', `${name} ${label}, ${line.qty} in bag`);
      return button;
    };
    const more = step('+', 'One more', line.qty + 1);
    more.disabled = line.qty >= Bag.MAX_QTY;
    return el('div', { className: 'line-item' },
      picture(product, ''),
      el('div', {},
        el('strong', { textContent: product.name }),
        el('span', { textContent: [line.color, Bag.formatPrice(product.price, currency)].filter(Boolean).join(', ') })),
      el('div', { className: 'qty' }, step('\u2212', 'One less', line.qty - 1), el('span', { textContent: line.qty }), more));
  }

  function renderBag() {
    const items = Bag.count(bag);
    $('bag-count').textContent = items;
    $('open-bag').setAttribute('aria-label', `Open bag, ${items} ${items === 1 ? 'item' : 'items'}`);
    $('bag-order').hidden = items === 0;
    if (items === 0) {
      $('bag-lines').replaceChildren(
        el('p', { className: 'empty', textContent: 'Your bag is empty. Add something you love.' }),
        el('button', { type: 'button', className: 'button navy', textContent: 'See the products', onclick: goToShop }));
      return;
    }
    $('bag-lines').replaceChildren(...bag.map(bagLine));
    const sum = Bag.total(bag, products);
    $('bag-total').textContent = sum === null
      ? 'We will confirm the price when you message us.'
      : `Total: ${Bag.formatPrice(sum, currency)}`;
    const message = Bag.orderMessage(bag, products, currency);
    $('order-text').value = message;
    $('send-sms').href = `sms:${phone}?body=${encodeURIComponent(message)}`;
  }

  function goToShop() {
    $('bag').close();
    $('shop').scrollIntoView();
  }

  async function copyOrder() {
    try {
      await navigator.clipboard.writeText($('order-text').value);
      $('copy-note').textContent = 'Order copied. Paste it in the Instagram chat and send.';
    } catch (error) {
      $('order-text').select();
      $('copy-note').textContent = 'Could not copy by itself. Copy the message below and paste it in the chat.';
    }
  }

  function connectLinks() {
    const setAll = (selector, href) => document.querySelectorAll(selector).forEach((a) => { a.href = href; });
    setAll('[data-instagram]', `https://www.instagram.com/${instagram}/`);
    setAll('[data-message], #send-instagram', `https://ig.me/m/${instagram}`);
    setAll('[data-call]', `tel:${phone}`);
    document.querySelectorAll('[data-phone]').forEach((node) => {
      node.textContent = phone.replace(/^(\d\d)(\d\d)(\d\d)(\d{4})$/, '$1 $2 $3 $4');
    });
  }

  function isOutside(dialog, event) {
    const box = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom);
  }

  function connectButtons() {
    $('open-bag').onclick = () => $('bag').showModal();
    $('stage-view').onclick = () => openProduct(staged);
    $('send-instagram').addEventListener('click', copyOrder);
    $('product-add').onclick = () => {
      const chosen = document.querySelector('input[name="color"]:checked');
      addToBag(opened, chosen ? chosen.value : '');
      $('product').close();
    };
    document.querySelectorAll('dialog').forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        if (isOutside(dialog, event) || event.target.closest('[data-close]')) dialog.close();
      });
    });
  }

  connectLinks();
  connectButtons();
  renderGrid();
  renderBag();
  if (products.length) {
    renderPicker();
    stage(staged);
  }
})();
