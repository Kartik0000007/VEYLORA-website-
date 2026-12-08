const express = require('express');
const router = express.Router();
const newsletterController = require('../controllers/newsletterController');
const { authenticateToken } = require('../middleware/auth');
const rbacMiddleware = require('../middleware/rbac.middleware');
const { csrfProtection } = require('../middleware/csrf');
const { handleValidationErrors } = require('../middleware/validate');

// Public subscribe
router.post(
  '/',
  newsletterController.validations.subscribe,
  handleValidationErrors,
  newsletterController.subscribe
);

// Admin
router.get('/', authenticateToken, rbacMiddleware(['admin']), newsletterController.list);
router.delete('/:id', authenticateToken, rbacMiddleware(['admin']), csrfProtection, newsletterController.remove);

module.exports = router;
