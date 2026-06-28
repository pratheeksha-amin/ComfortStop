const express = require('express');
const router = express.Router();
const { addFeedback, getFeedback, addNote, getNotes } = require('../controllers/feedbackController');
const { optionalAuth } = require('../middleware/auth');

router.post('/', optionalAuth, addFeedback);
router.get('/:restroomId', getFeedback);

module.exports = router;
