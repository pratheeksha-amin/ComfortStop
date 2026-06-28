const express = require('express');
const router = express.Router();
const { getRestrooms, addRestroom, getRestroomById, markHygieneNeeded } = require('../controllers/restroomController');
const { optionalAuth } = require('../middleware/auth');

router.get('/', getRestrooms);
router.post('/', optionalAuth, addRestroom);
router.get('/:id', getRestroomById);
router.patch('/:id/hygiene-needed', optionalAuth, markHygieneNeeded);

module.exports = router;
