const { body, validationResult } = require('express-validator');
const { query } = require('../models/db');
const wrapController = require('../utils/wrapController');

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const validations = {
  create: [
    body('name').isString().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters'),
    body('slug')
      .isString()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Slug must be 2-120 characters')
      .custom((value) => SLUG_PATTERN.test(value))
      .withMessage('Slug must be lowercase letters, numbers and single hyphens'),
    body('description').optional({ values: 'null' }).isLength({ max: 1000 }).withMessage('Description must not exceed 1000 characters'),
    body('image_url').optional({ values: 'null' }).isURL().withMessage('Image URL must be valid'),
    body('sort_order').optional({ values: 'null' }).isInt({ min: 0, max: 100000 }).withMessage('Sort order must be a non-negative integer'),
    body('is_active').optional({ values: 'null' }).isBoolean().toBoolean().withMessage('is_active must be a boolean'),
  ],
  update: [
    body('name').optional().isString().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters'),
    body('slug')
      .optional()
      .isString()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Slug must be 2-120 characters')
      .custom((value) => SLUG_PATTERN.test(value))
      .withMessage('Slug must be lowercase letters, numbers and single hyphens'),
    body('description').optional({ values: 'null' }).isLength({ max: 1000 }).withMessage('Description must not exceed 1000 characters'),
    body('image_url').optional({ values: 'null' }).isURL().withMessage('Image URL must be valid'),
    body('sort_order').optional({ values: 'null' }).isInt({ min: 0, max: 100000 }).withMessage('Sort order must be a non-negative integer'),
    body('is_active').optional({ values: 'null' }).isBoolean().toBoolean().withMessage('is_active must be a boolean'),
    body('product_ids').optional({ values: 'null' }).isArray().withMessage('product_ids must be an array'),
  ],
};

async function loadCollectionProducts(collectionIds) {
  if (!collectionIds.length) return new Map();
  const result = await query(
    `SELECT cp.collection_id, p.*
     FROM collection_products cp
     JOIN products p ON p.id = cp.product_id
     WHERE cp.collection_id = ANY($1::int[])
     ORDER BY cp.sort_order ASC, p.sort_order ASC`,
    [collectionIds]
  );
  const map = new Map();
  result.rows.forEach((row) => {
    const { collection_id, ...product } = row;
    if (!map.has(collection_id)) map.set(collection_id, []);
    map.get(collection_id).push(product);
  });
  return map;
}

const collectionController = {
  // GET /api/collections — public (active only), admin may pass ?active=false
  async getAll(req, res) {
    const { active } = req.query;
    const isAdmin = Boolean(req.user && req.user.id);

    let sql = 'SELECT * FROM collections';
    if (!isAdmin || active !== 'false') sql += ' WHERE is_active = TRUE';
    sql += ' ORDER BY sort_order ASC, name ASC';

    const result = await query(sql);
    const productsByCollection = await loadCollectionProducts(result.rows.map((c) => c.id));
    res.json(
      result.rows.map((c) => ({
        ...c,
        products: productsByCollection.get(c.id) || [],
      }))
    );
  },

  // GET /api/collections/:slug — public (active only)
  async getBySlug(req, res) {
    const { slug } = req.params;
    const isAdmin = Boolean(req.user && req.user.id);

    let sql = 'SELECT * FROM collections WHERE slug = $1';
    if (!isAdmin) sql += ' AND is_active = TRUE';

    const result = await query(sql, [slug]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Collection not found' });
    }
    const collection = result.rows[0];
    const productsByCollection = await loadCollectionProducts([collection.id]);
    res.json({ ...collection, products: productsByCollection.get(collection.id) || [] });
  },

  // GET /api/collections/admin/:id
  async getById(req, res) {
    const { id } = req.params;
    const result = await query('SELECT * FROM collections WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Collection not found' });
    }
    const collection = result.rows[0];
    const productsByCollection = await loadCollectionProducts([collection.id]);
    res.json({ ...collection, products: productsByCollection.get(collection.id) || [] });
  },

  // POST /api/collections
  async create(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }
    const { name, slug, description, image_url, is_active, sort_order } = req.body;
    try {
      const result = await query(
        `INSERT INTO collections (name, slug, description, image_url, is_active, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [name, slug, description || null, image_url || null, is_active !== false, sort_order || 0]
      );
      res.status(201).json({ ...result.rows[0], products: [] });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'Collection slug already exists' });
      }
      throw err;
    }
  },

  // PUT /api/collections/:id
  async update(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }
    const { id } = req.params;

    // Present keys are written (including explicit nulls); omitted keys are
    // left untouched, so the admin can clear description/image fields.
    const COLUMNS = {
      name: 'name',
      slug: 'slug',
      description: 'description',
      image_url: 'image_url',
      is_active: 'is_active',
      sort_order: 'sort_order',
    };
    const assignments = [];
    const values = [];

    Object.entries(COLUMNS).forEach(([key, column]) => {
      if (!Object.prototype.hasOwnProperty.call(req.body, key)) return;
      const value = req.body[key];
      if (value === undefined) return;
      values.push(value);
      assignments.push(`${column} = $${values.length}`);
    });

    assignments.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    try {
      const result = await query(
        `UPDATE collections
         SET ${assignments.join(', ')}
         WHERE id = $${values.length} RETURNING *`,
        values
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Collection not found' });
      }
      res.json(result.rows[0]);
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'Collection slug already exists' });
      }
      throw err;
    }
  },

  // PUT /api/collections/:id/products — replace the ordered product set
  async setProducts(req, res) {
    const { id } = req.params;
    const { product_ids } = req.body;

    if (!Array.isArray(product_ids)) {
      return res.status(400).json({ error: 'product_ids must be an array' });
    }

    const exists = await query('SELECT id FROM collections WHERE id = $1', [id]);
    if (exists.rows.length === 0) {
      return res.status(404).json({ error: 'Collection not found' });
    }

    const ids = [...new Set(product_ids.map((v) => parseInt(v, 10)).filter((v) => Number.isInteger(v) && v > 0))];

    await query('DELETE FROM collection_products WHERE collection_id = $1', [id]);
    if (ids.length) {
      const values = ids.map((productId, index) => `($1, $${index + 2}, ${index})`).join(', ');
      await query(
        `INSERT INTO collection_products (collection_id, product_id, sort_order) VALUES ${values}`,
        [id, ...ids]
      );
    }

    const productsByCollection = await loadCollectionProducts([Number(id)]);
    res.json({ message: 'Collection products updated', products: productsByCollection.get(Number(id)) || [] });
  },

  // DELETE /api/collections/:id
  async delete(req, res) {
    const { id } = req.params;
    const result = await query('DELETE FROM collections WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Collection not found' });
    }
    res.json({ message: 'Collection deleted', deleted: result.rows[0] });
  },
};

collectionController.validations = validations;

module.exports = wrapController(collectionController);
