const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

const parcelEvents = new ParcelEvents();
// An 'error' event with no listener would throw and crash the process - always handle it.
parcelEvents.on('error', (err) => console.error('[EVENT ERROR]', err.message));

module.exports = parcelEvents; // single shared instance
