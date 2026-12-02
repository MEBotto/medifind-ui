import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      return nextResolve(new URL('../src/' + specifier.slice(2) + '.ts', import.meta.url).href, context);
    }
    if (context.parentURL?.endsWith('.ts') && specifier.startsWith('./') && !specifier.endsWith('.ts')) {
      return nextResolve(specifier + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
});

const { default: reducer, addItem, setQuantity, removeItem, selectCartTotalCents } = await import('../src/features/cart/cartSlice.ts');
const { setSession, clearSession } = await import('../src/features/auth/authSlice.ts');
const { selectCheckoutRequests, selectCheckoutPreview } = await import('../src/features/cart/checkoutSelectors.ts');
const { priceToCents } = await import('../src/features/cart/priceToCents.ts');
const { filterOrders } = await import('../src/features/orders/filterOrders.ts');

const session = id => setSession({ user: { id, username: id, email: id + '@example.com', role: null }, token: 'test' });
const item = { listingId: 'l1', productId: 'p1', pharmacyId: 'f1', name: 'Product', pharmacyName: 'Pharmacy', unitPriceCents: 101, quantity: 2 };
const initial = () => reducer(undefined, session('u1'));

test('cart accepts anonymous additions and rejects invalid quantities or prices', () => {
  assert.equal(reducer(undefined, addItem(item)).items.length, 1);
  for (const invalid of [{ quantity: 0 }, { quantity: 1.5 }, { quantity: 1000 }, { unitPriceCents: -1 }, { unitPriceCents: Number.MAX_SAFE_INTEGER }]) {
    assert.equal(reducer(initial(), addItem({ ...item, ...invalid })).items.length, 0);
  }
});

test('cart merges listings, changes quantities and removes items', () => {
  let cart = reducer(initial(), addItem(item));
  cart = reducer(cart, addItem(item));
  assert.equal(cart.items[0].quantity, 4);
  cart = reducer(cart, setQuantity({ listingId: 'l1', quantity: 3 }));
  assert.equal(selectCartTotalCents({ cart }), 303);
  cart = reducer(cart, removeItem('l1'));
  assert.equal(cart.items.length, 0);
});

test('customer carts are isolated by account and logout restores only guest items', () => {
  const customer = id => setSession({ user: { id, username: id, email: id + '@example.com', role: 'CUSTOMER' }, token: 'test' });
  const guest = reducer(undefined, addItem(item));
  const active = reducer(guest, customer('u1'));
  assert.equal(active.ownerId, 'u1');
  assert.deepEqual(active.items, []);
  assert.equal(active.guestItems.length, 1);

  // A local pending transfer belongs to this account, not another customer.
  const ownItem = { ...item, listingId: 'private-u1' };
  const cart = { ...active, items: [ownItem] };
  assert.deepEqual(reducer(cart, customer('u1')).items, [ownItem]);
  const switched = reducer(cart, customer('u2'));
  assert.equal(switched.ownerId, 'u2');
  assert.deepEqual(switched.items, []);
  assert.deepEqual(switched.parkedCarts.u1.items, [ownItem]);
  assert.deepEqual(reducer(switched, customer('u1')).items, [ownItem]);
  const loggedOut = reducer(cart, clearSession());
  assert.equal(loggedOut.ownerId, null);
  assert.deepEqual(loggedOut.items, guest.items);
  assert.deepEqual(loggedOut.parkedCarts.u1.items, [ownItem]);
});

test('checkout groups pharmacies and excludes client prices from requests', () => {
  let cart = reducer(initial(), addItem(item));
  cart = reducer(cart, addItem({ ...item, listingId: 'l2', pharmacyId: 'f2', quantity: 1 }));
  assert.deepEqual(selectCheckoutRequests({ cart }), [
    { pharmacyId: 'f1', items: [{ listingId: 'l1', quantity: 2 }] },
    { pharmacyId: 'f2', items: [{ listingId: 'l2', quantity: 1 }] },
  ]);
  const preview = selectCheckoutPreview({ cart });
  assert.equal(preview.estimatedTotalCents, 303);
  assert.equal(preview.pharmacyCount, 2);
  assert.equal(preview.canSubmit, false);
  assert.equal(selectCheckoutPreview({ cart: initial() }).empty, true);
});

test('decimal prices convert exactly and invalid inputs are rejected', () => {
  assert.equal(priceToCents('0.29'), 29);
  assert.equal(priceToCents('12.3'), 1230);
  assert.equal(priceToCents('0'), 0);
  for (const value of [null, '-1', '1.234', '1e3', '', '999999999999999999']) {
    assert.equal(priceToCents(value), null);
  }
});

test('order filters search, filter and sort without mutating input', () => {
  const orders = [
    { id: 'ABC', number: 10, date: '2026-01-01', state: 'pending' },
    { id: 'DEF', number: 20, date: '2026-01-02', state: 'ready' },
  ];
  assert.deepEqual(filterOrders(orders, '', 'all').map(o => o.id), ['DEF', 'ABC']);
  assert.deepEqual(filterOrders(orders, '', 'all', 'oldest').map(o => o.id), ['ABC', 'DEF']);
  assert.deepEqual(filterOrders(orders, ' abc ', 'pending'), [orders[0]]);
  assert.deepEqual(filterOrders(orders, '20', 'ready'), [orders[1]]);
  assert.deepEqual(filterOrders(orders, '', 'cancelled'), []);
  assert.equal(orders[0].id, 'ABC');
});

const { returnPath } = await import('../src/features/auth/returnPath.ts');
test('guest cart survives login and initial anonymous session restoration', () => {
  const guest = reducer(undefined, addItem(item));
  assert.equal(reducer(guest, clearSession()).items.length, 1);
  const login = setSession({ user: { id: 'u1', username: 'u1', email: 'u1@example.com', role: 'CUSTOMER' }, token: 'test' });
  const loggedIn = reducer(guest, login);
  assert.equal(loggedIn.ownerId, 'u1');
  assert.equal(loggedIn.items.length, 0);
  assert.equal(loggedIn.guestItems.length, 1);
});
test('return path only accepts dashboard destinations', () => {
  assert.equal(returnPath({ from: '/dashboard/checkout?x=1' }), '/dashboard/checkout?x=1');
  for (const from of ['//evil.example', 'https://evil.example', '/login', '/dashboard/\\evil']) assert.equal(returnPath({ from }), '/dashboard');
});

const { imageRect } = await import('../src/features/media/cropGeometry.ts');
const { privateMediaEndpoint } = await import('../src/features/media/mediaPaths.ts');
test('media crop covers the avatar and preserves product aspect ratio', () => {
  assert.deepEqual(imageRect(1000, 500, 512, 512, 'cover', 1, 0, 0), { width: 1024, height: 512, x: -256, y: 0 });
  assert.deepEqual(imageRect(1000, 500, 800, 800, 'contain', 1, 0, 0), { width: 800, height: 400, x: 0, y: 200 });
  assert.equal(imageRect(1000, 500, 512, 512, 'cover', 1, 1, 0).x, 0);
  assert.equal(imageRect(1000, 500, 512, 512, 'cover', 1, -1, 0).x, -512);
});
test('private media only accepts the authenticated API path, never external destinations', () => {
  const id = '123e4567-e89b-42d3-a456-426614174000';
  assert.equal(privateMediaEndpoint('/api/media/' + id), '/media/' + id);
  for (const path of ['https://evil.example/api/media/' + id, '/api/media/public/' + id, '/api/media/' + id + '?x=1', '//evil.example', '/api/media/../auth/me', null]) {
    assert.equal(privateMediaEndpoint(path), null);
  }
});
