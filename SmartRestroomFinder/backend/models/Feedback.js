const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema(
  {
    restroomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restroom',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    userName: { type: String, default: 'Anonymous' },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: { type: String, trim: true, maxlength: 500 },
    tags: {
      type: [String],
      enum: ['Clean', 'Dirty', 'Well-stocked', 'No soap', 'No tissue', 'Accessible', 'Safe', 'Crowded'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', FeedbackSchema);
