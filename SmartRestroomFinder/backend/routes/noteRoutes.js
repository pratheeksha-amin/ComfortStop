const express = require('express');
const router = express.Router();
const { addNote, getNotes } = require('../controllers/feedbackController');
const { optionalAuth } = require('../middleware/auth');

router.post('/', optionalAuth, addNote);
router.get('/:restroomId', getNotes);

module.exports = router;
