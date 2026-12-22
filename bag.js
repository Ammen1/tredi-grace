/* Shopping bag logic. Every function returns a new bag and never changes the old one. */
(function (root) {
  'use strict';
  const MAX_QTY = 20;
  const same = (line, id, color) => line.id === id && line.color === color;
  const clamp = (n) => Math.min(MAX_QTY, Math.max(0, Math.trunc(n)));

  function setQty(bag, id, color, qty) {
    const next = clamp(qty);
    if (next === 0) return bag.filter((line) => !same(line, id, color));
    if (bag.some((line) => same(line, id, color))) {
      return bag.map((line) => (same(line, id, color) ? { ...line, qty: next } : line));
    }
    return [...bag, { id, color, qty: next }];
  }

  function add(bag, id, color = '') {
    const found = bag.find((line) => same(line, id, color));
    return setQty(bag, id, color, (found ? found.qty : 0) + 1);
  }

  const count = (bag) => bag.reduce((sum, line) => sum + line.qty, 0);

  /* Drops anything unreadable, and products no longer in the shop. */
  function clean(saved, products) {
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((line) => {
        const product = line && products.find((p) => p.id === line.id);
        if (!product || !Number.isInteger(line.qty) || line.qty < 1) return false;
        return product.colors.length ? product.colors.includes(line.color) : line.color === '';
      })
      .map(({ id, color, qty }) => ({ id, color, qty: clamp(qty) }));
  }

  /* Fills in anything left out of products.js, and accepts prices typed as '1,500'. */
  function complete(product) {
    const price = parseFloat(String(product.price ?? '').replace(/,/g, ''));
    return { type: '', details: [], colors: [], ...product, price: price > 0 ? price : null };
  }

  /* Two products with the same id would be mixed up in the bag, so copies get their own. */
  const uniqueIds = (products) => products.map((product, i) =>
    (products.findIndex((p) => p.id === product.id) === i ? product : { ...product, id: `${product.id}-copy-${i}` }));

  const formatPrice = (price, currency) =>
    typeof price === 'number' ? `${price.toLocaleString('en-US')} ${currency}` : 'Ask for price';

  /* The total, or null while any product in the bag has no price yet. */
  function total(bag, products) {
    const prices = bag.map((line) => products.find((p) => p.id === line.id).price);
    if (!prices.length || prices.some((price) => typeof price !== 'number')) return null;
    return bag.reduce((sum, line, i) => sum + prices[i] * line.qty, 0);
  }

  function orderMessage(bag, products, currency) {
    const lines = bag.map((line) => {
      const { name } = products.find((p) => p.id === line.id);
      return `- ${line.qty} x ${name}${line.color ? ` (${line.color})` : ''}`;
    });
    const sum = total(bag, products);
    const ending = sum === null
      ? 'Please tell me the price and delivery.'
      : `Total: ${formatPrice(sum, currency)}. Please tell me about delivery.`;
    return ['Hello Tredi Grace, I would like to order:', ...lines, ending].join('\n');
  }

  const api = { complete, uniqueIds, add, setQty, count, clean, total, formatPrice, orderMessage, MAX_QTY };
  if (typeof module !== 'undefined') module.exports = api;
  else root.TrediBag = api;
})(typeof window === 'undefined' ? globalThis : window);
