const express = require('express');
const router = express.Router();
const { submitRating, getUserRatings, getEquipmentRatings } = require('../controllers/ratingController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

router.post('/', authenticate, validate(schemas.submitRating), submitRating);
router.get('/user/:userId', getUserRatings);
router.get('/equipment/:id', getEquipmentRatings);

module.exports = router;
