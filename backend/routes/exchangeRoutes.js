const express = require('express');
const { body } = require('express-validator');
const exchangeController = require('../controllers/exchangeController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/listings', exchangeController.getListings);
router.post(
  '/listings',
  protect,
  upload.single('coverImageFile'),
  [
    body('offeredBookTitle').trim().notEmpty().withMessage('Book title is required.'),
    body('offeredBookAuthor').trim().notEmpty().withMessage('Author name is required.'),
    validate,
  ],
  exchangeController.createListing
);
router.delete('/listings/:id', protect, exchangeController.deleteListing);

router.post(
  '/requests',
  protect,
  [
    body('listingId').notEmpty().withMessage('Listing ID is required.'),
    body('requesterBookTitle').trim().notEmpty().withMessage('Your offered book title is required.'),
    validate,
  ],
  exchangeController.sendExchangeRequest
);
router.get('/my', protect, exchangeController.getMyExchanges);
router.get('/all', protect, authorize('admin', 'librarian'), exchangeController.getAllExchanges);
router.put('/requests/:id/respond', protect, exchangeController.respondExchangeRequest);

module.exports = router;
