const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collectionController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const rbacMiddleware = require('../middleware/rbac.middleware');
const { csrfProtection } = require('../middleware/csrf');
const { handleValidationErrors } = require('../middleware/validate');

// Public routes
router.get('/', optionalAuth, collectionController.getAll);
router.get('/:slug', optionalAuth, collectionController.getBySlug);

// Admin routes (protected). /admin/:id must precede /:slug.
router.get('/admin/:id', authenticateToken, rbacMiddleware(['admin']), collectionController.getById);

router.post(
  '/',
  authenticateToken,
  rbacMiddleware(['admin']),
  csrfProtection,
  collectionController.validations.create,
  handleValidationErrors,
  collectionController.create
);

router.put(
  '/:id',
  authenticateToken,
  rbacMiddleware(['admin']),
  csrfProtection,
  collectionController.validations.update,
  handleValidationErrors,
  collectionController.update
);

router.put(
  '/:id/products',
  authenticateToken,
  rbacMiddleware(['admin']),
  csrfProtection,
  collectionController.setProducts
);

router.delete('/:id', authenticateToken, rbacMiddleware(['admin']), csrfProtection, collectionController.delete);

module.exports = router;
