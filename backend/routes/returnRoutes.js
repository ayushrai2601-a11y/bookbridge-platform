const express = require('express');
const { body } = require('express-validator');
const returnController = require('../controllers/returnController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  [body('borrowRequestId').notEmpty().withMessage('Borrow request ID is required.'), validate],
  returnController.requestReturn
);

router.get('/my', protect, returnController.getMyReturns);
router.get('/', protect, authorize('admin', 'librarian'), returnController.getAllReturns);
router.put('/:id/verify', protect, authorize('admin', 'librarian'), returnController.verifyReturn);

module.exports = router;
