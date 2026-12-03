import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterOrders } from '../src/features/orders/filterOrders.ts';
import { canCancelOrder, getOrderEstimate, formatOrderMoney } from '../src/features/orders/orderPresentation.ts';

const sample = { id: 'a', number: 101, date: '2026-12-01T12:00:00Z', state: 'pending', totalPrice: '100', voidedAt: null, voidReason: null, pharmacy: { id: 'p', name: 'Farmacia Córdoba', address: 'Av. Colón', logoUrl: null, coverUrl: null } };

test('page filters match pharmacy names, addresses, number and state', () => {
  const orders = [sample, { ...sample, id: 'b', number: 102, state: 'ready', date: '2026-12-02T12:00:00Z' }];
  assert.deepEqual(filterOrders(orders, 'cordoba', 'all').map(o => o.id), ['b', 'a']);
  assert.deepEqual(filterOrders(orders, 'colon', 'pending').map(o => o.id), ['a']);
  assert.deepEqual(filterOrders(orders, '#102', 'all').map(o => o.id), ['b']);
  assert.deepEqual(filterOrders(orders, '', 'all', 'oldest').map(o => o.id), ['a', 'b']);
  assert.equal(orders[0].id, 'a');
});
test('unknown prices never become a known total or zero by coercion', () => {
  assert.equal(formatOrderMoney(null), null);
  assert.equal(formatOrderMoney(''), null);
  assert.equal(formatOrderMoney('NaN'), null);
  assert.equal(getOrderEstimate({ ...sample, estimatedTotal: null }).amount, 'A confirmar');
  const partial = getOrderEstimate({ ...sample, hasUnknownPrice: true, estimatedKnownSubtotal: '0', estimatedTotal: null });
  assert.equal(partial.label, 'Subtotal conocido');
  assert.match(partial.note, /pendiente/);
  assert.notEqual(formatOrderMoney(0), null);
});
test('only pending pharmacy reservations can be cancelled', () => {
  assert.equal(canCancelOrder(sample), true);
  assert.equal(canCancelOrder({ ...sample, pharmacy: null }), false);
  for (const state of ['preparing','ready','delivered','cancelled']) assert.equal(canCancelOrder({ ...sample, state }), false);
});
