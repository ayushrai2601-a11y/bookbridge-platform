const express = require('express');
const { body } = require('express-validator');
const donationController = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  upload.single('coverImageFile'),
  [
    body('title').trim().notEmpty().withMessage('Book title is required.'),
    body('author').trim().notEmpty().withMessage('Author name is required.'),
    body('category').notEmpty().withMessage('Category is required.'),
    validate,
  ],
  donationController.createDonation
);

router.get('/my', protect, donationController.getMyDonations);
router.get('/', protect, authorize('admin', 'librarian'), donationController.getAllDonations);
router.put('/:id/review', protect, authorize('admin', 'librarian'), donationController.reviewDonation);

module.exports = router;
