import { test } from 'node:test';
import { equal, ok } from 'node:assert';
import assert from 'node:assert/strict';
import { calculateTotal, formatPrice, applyDiscount } from '../src/pricing.js';

test('calculateTotal with VIP customer', () => {
  const items = [
    { price: 10, qty: 2 },
    { price: 15, qty: 1 }
  ];
  
  const total = calculateTotal(items, 'VIP');
  assert.ok(Math.abs(total-34.02)<0.001); // 20 + 15 - 10% discount + 8% tax
});

test('calculateTotal with regular customer', () => {
  const items = [
    { price: 10, qty: 2 },
    { price: 15, qty: 1 }
  ];
  
  const total = calculateTotal(items, 'regular');
  assert.ok(Math.abs(total-37.8)<0.001); // 20 + 15 + 8% tax
});

test('calculateTotal with wholesale customer', () => {
  const items = [
    { price: 10, qty: 2 },
    { price: 15, qty: 1 }
  ];
  
  const total = calculateTotal(items, 'wholesale');
  assert.ok(Math.abs(total-30.24)<0.001); // 20 + 15 - 20% discount + 8% tax
});

test('formatPrice formats correctly', () => {
  const formatted = formatPrice(12.34);
  equal(formatted, 'USD 12.34');
});

test('applyDiscount applies valid discount', () => {
  const result = applyDiscount(100, 10);
  equal(result, 90);
});

test('applyDiscount handles invalid percent', () => {
  const result = applyDiscount(100, 150); // Invalid percent
  equal(result, 100); // Should return original amount
});