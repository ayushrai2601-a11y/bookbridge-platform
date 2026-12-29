const express = require('express');
const { body } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/', categoryController.getCategories);

router.post(
  '/',
  protect,
  authorize('admin', 'librarian'),
  [body('name').trim().notEmpty().withMessage('Category name is required.'), validate],
  categoryController.createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin', 'librarian'),
  categoryController.updateCategory
);

router.delete('/:id', protect, authorize('admin', 'librarian'), categoryController.deleteCategory);

module.exports = router;
