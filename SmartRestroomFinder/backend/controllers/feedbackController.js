const Feedback = require('../models/Feedback');
const Note = require('../models/Note');
const Restroom = require('../models/Restroom');

// POST /api/feedback
const addFeedback = async (req, res) => {
  try {
    const { restroomId, rating, comment, tags, userName } = req.body;

    if (!restroomId || !rating) {
      return res.status(400).json({ message: 'restroomId and rating are required' });
    }

    const feedback = await Feedback.create({
      restroomId,
      rating,
      comment,
      tags,
      userName: userName || (req.user ? req.user.name : 'Anonymous'),
      userId: req.user ? req.user._id : undefined,
    });

    // Update restroom average rating
    const allFeedback = await Feedback.find({ restroomId });
    const avgRating = allFeedback.reduce((sum, f) => sum + f.rating, 0) / allFeedback.length;

    await Restroom.findByIdAndUpdate(restroomId, {
      'cleanliness.averageRating': Math.round(avgRating * 10) / 10,
      'cleanliness.totalRatings': allFeedback.length,
    });

    res.status(201).json({ success: true, data: feedback });
  } catch (error) {
    console.error('addFeedback error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/feedback/:restroomId
const getFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ restroomId: req.params.restroomId }).sort({ createdAt: -1 });
    res.json({ success: true, count: feedback.length, data: feedback });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/notes
const addNote = async (req, res) => {
  try {
    const { restroomId, note, userName } = req.body;

    if (!restroomId || !note) {
      return res.status(400).json({ message: 'restroomId and note are required' });
    }

    const newNote = await Note.create({
      restroomId,
      note,
      userName: userName || (req.user ? req.user.name : 'Traveler'),
      userId: req.user ? req.user._id : undefined,
    });

    res.status(201).json({ success: true, data: newNote });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/notes/:restroomId
const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ restroomId: req.params.restroomId }).sort({ createdAt: -1 });
    res.json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { addFeedback, getFeedback, addNote, getNotes };
