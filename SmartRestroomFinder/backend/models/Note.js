const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema(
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
    userName: { type: String, default: 'Traveler' },
    note: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      maxlength: 1000,
    },
    isHelpful: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Note', NoteSchema);
