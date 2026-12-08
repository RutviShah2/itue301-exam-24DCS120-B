const ALLOWED_SERVICES = ['standard', 'express'];

// Runs BEFORE any database call
module.exports = function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string') errors.push('originHubId is required');
  if (typeof destinationCity !== 'string' || destinationCity.trim() === '')
    errors.push('destinationCity must be a non-empty string');
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg))
    errors.push('weightKg must be a number');
  if (serviceType !== undefined && !ALLOWED_SERVICES.includes(serviceType))
    errors.push(`serviceType must be one of: ${ALLOWED_SERVICES.join(', ')}`);

  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }
  next();
};
