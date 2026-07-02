const express = require('express');
const router = express.Router();
const {
  getQueue,
  joinQueue,
  leaveQueue,
  getPosition
} = require('../controllers/queueController');
const { authenticate } = require('../middleware/auth');

router.get('/:equipmentId', getQueue);
router.post('/:equipmentId/join', authenticate, joinQueue);
router.delete('/:equipmentId/leave', authenticate, leaveQueue);
router.get('/:equipmentId/position', authenticate, getPosition);

module.exports = router;
