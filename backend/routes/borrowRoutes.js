const express = require('express');
const { body } = require('express-validator');
const borrowController = require('../controllers/borrowController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  [body('bookId').notEmpty().withMessage('Book ID is required.'), validate],
  borrowController.createBorrowRequest
);

router.get('/my', protect, borrowController.getMyBorrows);
router.get('/', protect, authorize('admin', 'librarian'), borrowController.getAllBorrows);
router.put('/:id/approve', protect, authorize('admin', 'librarian'), borrowController.approveBorrow);
router.put('/:id/reject', protect, authorize('admin', 'librarian'), borrowController.rejectBorrow);
router.put('/:id/cancel', protect, borrowController.cancelBorrow);
router.post('/:id/remind', protect, authorize('admin', 'librarian'), borrowController.sendOverdueReminder);

module.exports = router;
