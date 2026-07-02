const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getTrustScore,
  getHistory
} = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

router.get('/:userId', getProfile);
router.put('/:userId', authenticate, validate(schemas.updateProfile), updateProfile);
router.get('/:userId/trust-score', getTrustScore);
router.get('/:userId/history', authenticate, getHistory);

module.exports = router;
