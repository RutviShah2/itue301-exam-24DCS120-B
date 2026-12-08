// charge = Rs.50 + Rs.20 x weightKg ; x1.5 for express ; rounded to nearest rupee
// Example: 2 kg express = (50 + 40) * 1.5 = 135
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}

function generateTrackingId() {
  const rand = Math.floor(100 + Math.random() * 900); // 3 random digits
  return `SP${Date.now()}${rand}`;
}

module.exports = { calculateCharge, generateTrackingId };
