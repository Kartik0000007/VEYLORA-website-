const { body, validationResult } = require('express-validator');
const { query } = require('../models/db');
const wrapController = require('../utils/wrapController');

const validations = {
  subscribe: [
    body('email')
      .isString()
      .trim()
      .isEmail()
      .withMessage('A valid email address is required')
      .isLength({ max: 255 })
      .withMessage('Email is too long'),
    body('source').optional({ values: 'null' }).isLength({ max: 50 }),
  ],
};

const newsletterController = {
  // POST /api/newsletter — public subscribe
  async subscribe(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const email = String(req.body.email).trim().toLowerCase();
    const source = (req.body.source || 'website').slice(0, 50);

    await query(
      `INSERT INTO newsletter_subscribers (email, source, is_active)
       VALUES ($1, $2, TRUE)
       ON CONFLICT (email)
       DO UPDATE SET is_active = TRUE, source = EXCLUDED.source, updated_at = CURRENT_TIMESTAMP`,
      [email, source]
    );

    // Do not reveal whether the address already existed.
    res.status(201).json({ message: 'Subscribed' });
  },

  // GET /api/newsletter — admin list
  async list(req, res) {
    const result = await query(
      'SELECT id, email, source, is_active, created_at FROM newsletter_subscribers ORDER BY created_at DESC'
    );
    res.json(result.rows);
  },

  // DELETE /api/newsletter/:id — admin remove
  async remove(req, res) {
    const { id } = req.params;
    const result = await query('DELETE FROM newsletter_subscribers WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Subscriber not found' });
    }
    res.json({ message: 'Subscriber removed' });
  },
};

newsletterController.validations = validations;

module.exports = wrapController(newsletterController);
