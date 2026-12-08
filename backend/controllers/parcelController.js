const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge, generateTrackingId } = require('../utils/charge');

const FLOW = Parcel.STATUS_FLOW; // ['booked','in-transit','out-for-delivery','delivered']

// POST /api/v1/parcels
exports.createParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    const hub = await Hub.findById(originHubId); // invalid id -> CastError -> 400
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }
    const customer = await Customer.findById(req.user.id).select('email');
    if (!customer) return res.status(401).json({ success: false, message: 'Account no longer exists' });

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity,
      weightKg,
      serviceType,
      charge: calculateCharge(weightKg, serviceType), // server-side; client "charge" is ignored
    });

    res.status(201).json({ success: true, message: 'Parcel booked', data: parcel });

    // Fire-and-forget: the response above is already sent, notification runs in background
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer.email,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/parcels/my
exports.myParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.status(200).json({ success: true, count: parcels.length, data: parcels });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/parcels  (agent/admin) - all parcels for the agent panel
exports.allParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find().sort({ createdAt: -1 }).limit(100).populate('originHubId', 'name city');
    res.status(200).json({ success: true, count: parcels.length, data: parcels });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/parcels/:id/cancel  (owner only, only while 'booked')
exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (String(parcel.customerId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: `Cannot cancel a parcel that is ${parcel.status}` });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/parcels/:id/status  (agent) - forward only, one step at a time
exports.advanceStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    const current = FLOW.indexOf(parcel.status);
    if (current === -1) {
      return res.status(400).json({ success: false, message: `Parcel is ${parcel.status}; status cannot change` });
    }
    // Default: next step. If the client names a status, it must be exactly current + 1.
    const requested = req.body && req.body.status ? req.body.status : FLOW[current + 1];
    if (!requested || FLOW.indexOf(requested) !== current + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid move: ${parcel.status} -> ${requested || 'none'}. Allowed next: ${FLOW[current + 1] || 'none (final)'}`,
      });
    }
    parcel.status = requested;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};
