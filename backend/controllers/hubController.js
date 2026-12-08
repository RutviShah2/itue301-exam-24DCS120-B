const Hub = require('../models/Hub');
const { cache, HUBS_KEY } = require('../config/cache');

// GET /api/v1/hubs  - cached 60s, X-Cache: HIT | MISS
exports.listHubs = async (req, res, next) => {
  try {
    const cached = cache.get(HUBS_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, count: cached.length, data: cached });
    }
    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    cache.set(HUBS_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, count: hubs.length, data: hubs });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/v1/hubs/:id (agent) - toggle isOperational + invalidate cache
exports.toggleHub = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(HUBS_KEY); // next GET /hubs is a MISS and shows the update
    res.status(200).json({ success: true, data: hub });
  } catch (err) {
    next(err);
  }
};
