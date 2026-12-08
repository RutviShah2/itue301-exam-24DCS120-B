const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulated SMS gateway: takes 2 seconds
async function sendSms({ trackingId, destinationCity, email }) {
  await delay(2000);
  return `SMS sent for ${trackingId} -> ${destinationCity} (customer: ${email})`;
}

parcelEvents.on('parcel-booked', async (payload) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} tracking=${payload.trackingId}`);
    const result = await sendSms(payload);
    console.log(`[NOTIFY] done  ${new Date().toISOString()} ${result}`);
  } catch (err) {
    // Never crash the server because of a notification failure
    console.error('[NOTIFY] failed:', err.message);
  }
});

module.exports = parcelEvents;
