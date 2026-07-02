const express = require('express');
const router = express.Router();
const {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  getByCategory,
  searchEquipment,
  getAvailable
} = require('../controllers/equipmentController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

router.get('/', getAllEquipment);
router.get('/available', getAvailable);
router.get('/search', searchEquipment);
router.get('/category/:category', getByCategory);
router.get('/:id', getEquipmentById);
router.post('/', authenticate, validate(schemas.createEquipment), createEquipment);
router.put('/:id', authenticate, validate(schemas.updateEquipment), updateEquipment);
router.delete('/:id', authenticate, deleteEquipment);

module.exports = router;
