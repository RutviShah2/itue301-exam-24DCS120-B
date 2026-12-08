const NodeCache = require('node-cache');

// One shared in-memory cache. Hub list lives under a single key so invalidation is one del().
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const HUBS_KEY = 'hubs:all';

module.exports = { cache, HUBS_KEY };
