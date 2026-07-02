const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  createBooking,
  getBookingById,
  getUserBookings,
  approveBooking,
  rejectBooking,
  returnEquipment,
  checkIn,
  checkOut,
  cancelBooking
} = require('../controllers/bookingController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');
const { bookingLimiter } = require('../middleware/rateLimiter');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image files allowed'));
    cb(null, true);
  }
});

router.post('/', authenticate, bookingLimiter, validate(schemas.createBooking), createBooking);
router.get('/user/:userId', authenticate, getUserBookings);
router.get('/:id', authenticate, getBookingById);
router.put('/:id/approve', authenticate, approveBooking);
router.put('/:id/reject', authenticate, rejectBooking);
router.put('/:id/return', authenticate, returnEquipment);
router.post('/:id/check-in', authenticate, upload.array('photos', 5), checkIn);
router.post('/:id/check-out', authenticate, upload.array('photos', 5), checkOut);
router.delete('/:id', authenticate, cancelBooking);

module.exports = router;
