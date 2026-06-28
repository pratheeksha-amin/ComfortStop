const mongoose = require('mongoose');

const RestroomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Restroom name is required'],
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
      address: { type: String, trim: true },
    },
    type: {
      type: String,
      enum: ['Public', 'Mall', 'Restaurant', 'Gas Station', 'Hotel', 'Hospital', 'Airport', 'Other'],
      default: 'Public',
    },
    accessibility: {
      wheelchair: { type: Boolean, default: false },
      babyCare: { type: Boolean, default: false },
      gender: {
        type: String,
        enum: ['Male', 'Female', 'Unisex', 'All'],
        default: 'All',
      },
    },
    filters: {
      isPaid: { type: Boolean, default: false },
      price: { type: Number, default: 0 },
      isOpen24Hours: { type: Boolean, default: false },
      requiresKey: { type: Boolean, default: false },
      hasSoap: { type: Boolean, default: true },
      hasTissue: { type: Boolean, default: true },
      hasHandDryer: { type: Boolean, default: false },
    },
    cleanliness: {
      averageRating: { type: Number, default: 0, min: 0, max: 5 },
      totalRatings: { type: Number, default: 0 },
    },
    notes: { type: String, trim: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isVerified: { type: Boolean, default: false },
    hygieneKitNeeded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

RestroomSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Restroom', RestroomSchema);
