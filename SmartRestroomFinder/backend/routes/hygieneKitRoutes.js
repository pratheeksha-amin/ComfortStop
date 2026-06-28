const express = require('express');
const router = express.Router();
const { getHygieneKits, addHygieneKit, getHygieneKitById } = require('../controllers/hygieneKitController');
const { optionalAuth } = require('../middleware/auth');

router.get('/', getHygieneKits);
router.post('/', optionalAuth, addHygieneKit);
router.get('/:id', getHygieneKitById);

module.exports = router;
