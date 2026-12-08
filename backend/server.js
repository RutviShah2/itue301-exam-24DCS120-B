require('dotenv').config();
const connectDB = require('./config/db');
require('./listeners/notificationListener'); // register the event listener once at start-up
const app = require('./app');

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Create backend/.env from .env.example');
  process.exit(1);
}

connectDB()
  .then(() => app.listen(PORT, () => console.log(`[SERVER] SwiftParcel API on http://localhost:${PORT}/api/v1`)))
  .catch((err) => {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  });

// A stray rejection must not take the API down
process.on('unhandledRejection', (reason) => console.error('[UNHANDLED]', reason));
