const HygieneKit = require('../models/HygieneKit');

// GET /api/hygienekits?lat=&lng=&radius=
const getHygieneKits = async (req, res) => {
  try {
    const { lat, lng, radius = 2000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'lat and lng are required' });
    }

    const kits = await HygieneKit.find({
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(radius),
        },
      },
    }).limit(20);

    res.json({ success: true, count: kits.length, data: kits });
  } catch (error) {
    console.error('getHygieneKits error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/hygienekits
const addHygieneKit = async (req, res) => {
  try {
    const { name, lat, lng, address, type, itemsAvailable, openingHours, contact } = req.body;

    if (!name || !lat || !lng || !type) {
      return res.status(400).json({ message: 'name, lat, lng, and type are required' });
    }

    const kit = await HygieneKit.create({
      name,
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)],
        address,
      },
      type,
      itemsAvailable,
      openingHours,
      contact,
      addedBy: req.user ? req.user._id : undefined,
    });

    res.status(201).json({ success: true, data: kit });
  } catch (error) {
    console.error('addHygieneKit error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/hygienekits/:id
const getHygieneKitById = async (req, res) => {
  try {
    const kit = await HygieneKit.findById(req.params.id);
    if (!kit) return res.status(404).json({ message: 'Hygiene kit source not found' });
    res.json({ success: true, data: kit });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getHygieneKits, addHygieneKit, getHygieneKitById };
