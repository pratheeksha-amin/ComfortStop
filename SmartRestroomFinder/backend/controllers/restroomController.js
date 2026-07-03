const Restroom = require('../models/Restroom');

// GET /api/restrooms?lat=&lng=&radius=
const getRestrooms = async (req, res) => {
  try {
    const { lat, lng, radius = 5000, wheelchair, babyCare, gender, isPaid, hasSoap } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'lat and lng are required query parameters' });
    }

    const query = {
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(radius), // radius in meters (1000 = 1km, 5000 = 5km)
        },
      },
    };

    if (wheelchair === 'true') query['accessibility.wheelchair'] = true;
    if (babyCare === 'true') query['accessibility.babyCare'] = true;
    if (gender) query['accessibility.gender'] = gender;
    if (isPaid === 'false') query['filters.isPaid'] = false;
    if (hasSoap === 'true') query['filters.hasSoap'] = true;

    const restrooms = await Restroom.find(query).limit(50);
    res.json({ success: true, count: restrooms.length, data: restrooms });
  } catch (error) {
    console.error('getRestrooms error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/restrooms
const addRestroom = async (req, res) => {
  try {
    const { name, lat, lng, address, type, accessibility, filters, notes } = req.body;

    if (!name || !lat || !lng) {
      return res.status(400).json({ message: 'name, lat, and lng are required' });
    }

    const restroom = await Restroom.create({
      name,
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)],
        address,
      },
      type,
      accessibility,
      filters,
      notes,
      addedBy: req.user ? req.user._id : undefined, // track who added
    });

    res.status(201).json({ success: true, data: restroom });
  } catch (error) {
    console.error('addRestroom error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/restrooms/:id
const getRestroomById = async (req, res) => {
  try {
    const restroom = await Restroom.findById(req.params.id);
    if (!restroom) return res.status(404).json({ message: 'Restroom not found' });
    res.json({ success: true, data: restroom });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PATCH /api/restrooms/:id/hygiene-needed
const markHygieneNeeded = async (req, res) => {
  try {
    const restroom = await Restroom.findByIdAndUpdate(
      req.params.id,
      { hygieneKitNeeded: req.body.needed, 'filters.hasSoap': !req.body.needed },
      { new: true }
    );
    if (!restroom) return res.status(404).json({ message: 'Restroom not found' });
    res.json({ success: true, data: restroom });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PATCH /api/restrooms/:id (edit restroom info)
const updateRestroom = async (req, res) => {
  try {
    const restroom = await Restroom.findById(req.params.id);
    if (!restroom) return res.status(404).json({ message: 'Restroom not found' });

    // Only the user who added can edit
    if (!req.user || restroom.addedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to edit this restroom' });
    }

    Object.assign(restroom, req.body); // merge updates
    await restroom.save();

    res.json({ success: true, data: restroom });
  } catch (error) {
    console.error('updateRestroom error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getRestrooms, addRestroom, getRestroomById, markHygieneNeeded, updateRestroom };
