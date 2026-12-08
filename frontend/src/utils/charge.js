// Same rule as the server: Rs.50 + Rs.20 x kg, x1.5 for express, rounded to nearest rupee
export function estimateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
}
