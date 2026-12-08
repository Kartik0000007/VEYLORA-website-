import test from 'node:test';
import assert from 'node:assert/strict';

import {
  availabilityLabel,
  cn,
  discountPercent,
  formatPrice,
  numericPrice,
  slugify,
  truncate,
} from '../src/utils.ts';
import {
  isValidAmazonInUrl,
  isValidEmail,
  isValidSlug,
  validateProductInput,
} from '../src/validation.ts';

test('slugify normalises titles into URL-safe slugs', () => {
  assert.equal(slugify('The Art of Everyday Style!'), 'the-art-of-everyday-style');
  assert.equal(slugify('  Mulberry Silk — Slip Dress  '), 'mulberry-silk-slip-dress');
  assert.equal(slugify('Café Noir'), 'cafe-noir');
});

test('formatPrice renders INR without decimals', () => {
  assert.equal(formatPrice('1299.00'), '₹1,299');
  assert.equal(formatPrice(null), '—');
});

test('numericPrice parses pg DECIMAL strings', () => {
  assert.equal(numericPrice('2499.50'), 2499.5);
  assert.equal(numericPrice(null), null);
  assert.equal(numericPrice('not-a-number'), null);
});

test('discountPercent only reports a real discount', () => {
  assert.equal(discountPercent({ price: 800, original_price: 1000 }), 20);
  assert.equal(discountPercent({ price: 1000, original_price: 1000 }), 0);
  assert.equal(discountPercent({ price: 1200, original_price: 1000 }), 0);
});

test('amazon.in validation rejects other hosts and non-URLs', () => {
  assert.equal(isValidAmazonInUrl('https://www.amazon.in/dp/B000000000'), true);
  assert.equal(isValidAmazonInUrl('https://amazon.in/dp/B000000000'), true);
  assert.equal(isValidAmazonInUrl('https://www.amazon.com/dp/B000000000'), false);
  assert.equal(isValidAmazonInUrl('not a url'), false);
});

test('email + slug validation', () => {
  assert.equal(isValidEmail('curator@veylora.in'), true);
  assert.equal(isValidEmail('curator@'), false);
  assert.equal(isValidSlug('quiet-luxury'), true);
  assert.equal(isValidSlug('Quiet Luxury'), false);
});

test('validateProductInput flags missing required fields', () => {
  const errors = validateProductInput({ name: 'x', price: -1 });
  assert.ok(errors.name);
  assert.ok(errors.price);
  assert.ok(errors.image_url);
  assert.ok(errors.affiliate_url);
});

test('validateProductInput accepts a valid payload', () => {
  const errors = validateProductInput({
    name: 'Wool Trench',
    price: 4999,
    image_url: 'https://m.media-amazon.com/images/I/example.jpg',
    affiliate_url: 'https://www.amazon.in/dp/B000000000',
    category_id: 3,
  });
  assert.deepEqual(errors, {});
});

test('small UI helpers behave predictably', () => {
  assert.equal(cn('a', false, null, 'b'), 'a b');
  assert.equal(truncate('abcdefghij', 5), 'abcd…');
  assert.equal(availabilityLabel('pre_order'), 'Pre-order');
  assert.equal(availabilityLabel(undefined), 'Available');
});
