const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Order matters: logger -> body parser -> routers -> 404 -> error handler
app.use(requestLogger);
app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => res.json({ success: true, message: 'SwiftParcel API is up' }));
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
