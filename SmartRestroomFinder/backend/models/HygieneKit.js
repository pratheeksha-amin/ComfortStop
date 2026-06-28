const mongoose = require('mongoose');

const HygieneKitSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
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
      enum: ['Pharmacy', 'Vending Machine', 'Convenience Store', 'Supermarket', 'Medical Shop', 'Other'],
      required: true,
    },
    itemsAvailable: {
      soap: { type: Boolean, default: false },
      tissue: { type: Boolean, default: false },
      sanitizer: { type: Boolean, default: false },
      wetWipes: { type: Boolean, default: false },
      menstrualProducts: { type: Boolean, default: false },
      toothbrush: { type: Boolean, default: false },
      other: { type: String },
    },
    openingHours: { type: String, default: 'Unknown' },
    contact: { type: String },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

HygieneKitSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('HygieneKit', HygieneKitSchema);
