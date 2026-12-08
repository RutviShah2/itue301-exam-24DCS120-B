const mongoose = require('mongoose');

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationCity: { type: String, required: [true, 'Destination city is required'], trim: true },
    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot exceed 30 kg'],
    },
    serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
    charge: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true }
);

// Fast "my parcels, newest first"
parcelSchema.index({ customerId: 1, createdAt: -1 });

const Parcel = mongoose.model('Parcel', parcelSchema);
module.exports = Parcel;
module.exports.STATUS_FLOW = STATUS_FLOW;
