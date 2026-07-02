const express = require('express');
const router = express.Router();
const {
  fileReport,
  getReport,
  respondToReport,
  resolveReport
} = require('../controllers/damageController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

router.post('/', authenticate, validate(schemas.damageReport), fileReport);
router.get('/:id', authenticate, getReport);
router.put('/:id/respond', authenticate, respondToReport);
router.put('/:id/resolve', authenticate, authorizeAdmin, resolveReport);

module.exports = router;
