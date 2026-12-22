const test = require('node:test');
const assert = require('node:assert/strict');
const Bag = require('../bag.js');

const products = [
  { id: 'a', name: 'Speaker', price: 1500, colors: [] },
  { id: 'b', name: 'Earphone', price: null, colors: ['Black', 'White'] }
];

test('adding the same product twice raises its quantity without changing the old bag', () => {
  const one = Bag.add([], 'a');
  const two = Bag.add(one, 'a');
  assert.equal(one[0].qty, 1);
  assert.deepEqual(two, [{ id: 'a', color: '', qty: 2 }]);
});
test('keeps colours of one product as separate lines', () => {
  assert.equal(Bag.add(Bag.add([], 'b', 'Black'), 'b', 'White').length, 2);
});
test('removes a line at quantity zero and caps large quantities', () => {
  const bag = Bag.add([], 'a');
  assert.deepEqual(Bag.setQty(bag, 'a', '', 0), []);
  assert.equal(Bag.setQty(bag, 'a', '', 999)[0].qty, Bag.MAX_QTY);
});
test('counts every item', () => {
  assert.equal(Bag.count([{ qty: 2 }, { qty: 3 }]), 5);
});
test('total is known only when every product has a price', () => {
  assert.equal(Bag.total([{ id: 'a', color: '', qty: 2 }], products), 3000);
  assert.equal(Bag.total([{ id: 'a', color: '', qty: 1 }, { id: 'b', color: 'Black', qty: 1 }], products), null);
  assert.equal(Bag.total([], products), null);
});
test('cleaning a saved bag drops broken lines, unknown products and wrong colours', () => {
  const saved = [null, { id: 'x', color: '', qty: 1 }, { id: 'a', color: '', qty: -1 },
    { id: 'b', color: 'Pink', qty: 1 }, { id: 'a', color: '', qty: 2 }];
  assert.deepEqual(Bag.clean(saved, products), [{ id: 'a', color: '', qty: 2 }]);
  assert.deepEqual(Bag.clean('oops', products), []);
});
test('order message lists items, colour, and total when known', () => {
  const asks = Bag.orderMessage([{ id: 'b', color: 'White', qty: 2 }], products, 'Birr');
  assert.match(asks, /- 2 x Earphone \(White\)/);
  assert.match(asks, /tell me the price/);
  assert.match(Bag.orderMessage([{ id: 'a', color: '', qty: 2 }], products, 'Birr'), /Total: 3,000 Birr/);
});
test('completes a product with missing parts and reads prices typed as text', () => {
  const product = Bag.complete({ id: 'c', name: 'Lamp', price: '1,500' });
  assert.deepEqual(product, { id: 'c', name: 'Lamp', type: '', details: [], colors: [], price: 1500 });
  assert.equal(Bag.complete({ price: null }).price, null);
});
test('gives a copied product its own id', () => {
  const ids = Bag.uniqueIds([{ id: 'a' }, { id: 'a' }, { id: 'b' }]).map((p) => p.id);
  assert.deepEqual(ids, ['a', 'a-copy-1', 'b']);
});
