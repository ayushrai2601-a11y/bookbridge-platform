const express = require('express');
const { body } = require('express-validator');
const bookController = require('../controllers/bookController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/', bookController.getBooks);
router.get('/recommendations', optionalAuth, bookController.getRecommendations);
router.get('/:id', bookController.getBookById);

router.post(
  '/',
  protect,
  authorize('admin', 'librarian'),
  upload.single('coverImageFile'),
  [
    body('title').trim().notEmpty().withMessage('Book title is required.'),
    body('author').trim().notEmpty().withMessage('Author name is required.'),
    body('category').notEmpty().withMessage('Category is required.'),
    validate,
  ],
  bookController.createBook
);

router.put(
  '/:id',
  protect,
  authorize('admin', 'librarian'),
  upload.single('coverImageFile'),
  bookController.updateBook
);

router.delete('/:id', protect, authorize('admin', 'librarian'), bookController.deleteBook);

router.post(
  '/:id/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    validate,
  ],
  bookController.addReview
);

module.exports = router;
