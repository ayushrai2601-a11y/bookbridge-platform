const express = require('express');
const { body } = require('express-validator');
const statsController = require('../controllers/statsController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/public', statsController.getPublicStats);
router.get('/dashboard', protect, statsController.getUserDashboard);
router.post(
  '/contact',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('message').trim().notEmpty().withMessage('Message is required.'),
    validate,
  ],
  statsController.submitContact
);

module.exports = router;
