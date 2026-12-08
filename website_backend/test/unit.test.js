const test = require('node:test');
const assert = require('node:assert');
const { validationResult } = require('express-validator');

const authController = require('../src/controllers/authController');
const categoryController = require('../src/controllers/categoryController');
const collectionController = require('../src/controllers/collectionController');
const productController = require('../src/controllers/productController');
const { csrfProtection } = require('../src/middleware/csrf');
const { optionalAuth } = require('../src/middleware/auth');
const productsRouter = require('../src/routes/products');
const { normalise } = require('../../scripts/publish-frontend');

async function runChains(chains, body) {
  const req = { body, cookies: {}, headers: {} };
  for (const chain of chains) {
    await new Promise((resolve, reject) => {
      chain(req, {}, (err) => (err ? reject(err) : resolve()));
    });
  }
  return validationResult(req);
}

function mockResponse() {
  return {
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('login validation rejects a short username and password', async () => {
  const result = await runChains(authController.validations.login, {
    username: 'ab',
    password: 'x',
  });
  assert.equal(result.isEmpty(), false);
});

test('login validation accepts a normal payload', async () => {
  const result = await runChains(authController.validations.login, {
    username: 'admin',
    password: 'CorrectHorse1!',
  });
  assert.equal(result.isEmpty(), true);
});

test('product validation rejects a non-Amazon affiliate URL', async () => {
  const result = await runChains(productController.validations.create, {
    name: 'Test product',
    price: 100,
    image_url: 'https://example.com/image.jpg',
    affiliate_url: 'https://example.com/product',
  });
  assert.equal(result.isEmpty(), false);
});

test('product validation accepts a valid Amazon.in payload', async () => {
  const result = await runChains(productController.validations.create, {
    name: 'Test product',
    price: 100,
    image_url: 'https://example.com/image.jpg',
    affiliate_url: 'https://www.amazon.in/dp/B000000000',
  });
  assert.equal(result.isEmpty(), true);
});

test('CSRF rejects a mutation without a matching token', () => {
  let nextCalled = false;
  const res = mockResponse();
  csrfProtection({ method: 'POST', cookies: {}, headers: {} }, res, () => {
    nextCalled = true;
  });
  assert.equal(res.statusCode, 403);
  assert.equal(nextCalled, false);
});

test('CSRF accepts a mutation with matching cookie and header', () => {
  let nextCalled = false;
  csrfProtection(
    { method: 'POST', cookies: { 'XSRF-TOKEN': 'abc' }, headers: { 'x-xsrf-token': 'abc' } },
    mockResponse(),
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, true);
});

test('CSRF ignores safe methods', () => {
  let nextCalled = false;
  csrfProtection({ method: 'GET', cookies: {}, headers: {} }, mockResponse(), () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
});

test('optionalAuth treats a request without a session as anonymous', async () => {
  let nextCalled = false;
  const req = { cookies: {}, headers: {} };
  await optionalAuth(req, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(req.user, undefined);
});

test('PUT /aesthetic is declared before PUT /:id', () => {
  const routes = productsRouter.stack.filter((layer) => layer.route);
  const aestheticIndex = routes.findIndex(
    (layer) => layer.route.path === '/aesthetic' && layer.route.methods.put
  );
  const idIndex = routes.findIndex(
    (layer) => layer.route.path === '/:id' && layer.route.methods.put
  );
  assert.notEqual(aestheticIndex, -1);
  assert.notEqual(idIndex, -1);
  assert.ok(aestheticIndex < idIndex);
});

test('products router declares DELETE /:id exactly once', () => {
  const routes = productsRouter.stack.filter((layer) => layer.route);
  const deletes = routes.filter(
    (layer) => layer.route.path === '/:id' && layer.route.methods.delete
  );
  assert.equal(deletes.length, 1);
});

test('publish step normalises legacy relative asset paths', () => {
  const input =
    '<script src="../scripts/load-data.js"></script><link href="../assets/css/x.css"><script src="../scripts/y.js"></script>';
  const output = normalise(input);
  assert.equal(output.includes('../scripts/'), false);
  assert.equal(output.includes('../assets/'), false);
  assert.equal(output.includes('src="scripts/load-data.js"'), true);
  assert.equal(output.includes('href="assets/css/x.css"'), true);
});

test('product update validation accepts clearing a category', async () => {
  const result = await runChains(productController.validations.update, { category_id: null });
  assert.equal(result.isEmpty(), true);
});

test('product update validation rejects an invalid category or empty slug', async () => {
  const badCategory = await runChains(productController.validations.update, { category_id: 0 });
  assert.equal(badCategory.isEmpty(), false);
  const badSlug = await runChains(productController.validations.update, { slug: '' });
  assert.equal(badSlug.isEmpty(), false);
});

test('category and collection updates accept nullable fields but reject a null slug', async () => {
  const categoryClear = await runChains(categoryController.validations.update, {
    description: null,
    image_url: null,
    seo_title: null,
  });
  assert.equal(categoryClear.isEmpty(), true);
  const categoryBadSlug = await runChains(categoryController.validations.update, { slug: null });
  assert.equal(categoryBadSlug.isEmpty(), false);

  const collectionClear = await runChains(collectionController.validations.update, {
    description: null,
    image_url: null,
  });
  assert.equal(collectionClear.isEmpty(), true);
  const collectionBadSlug = await runChains(collectionController.validations.update, { slug: null });
  assert.equal(collectionBadSlug.isEmpty(), false);
});
