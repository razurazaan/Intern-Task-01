/**
 * Global Express error handler.
 * Must be registered LAST in server.js (after all routes).
 * Catches any error passed via next(err) or thrown in async routes.
 */
module.exports = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.originalUrl} →`, err.message);

  // Mongoose duplicate key (e.g. duplicate userId)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ message: `Duplicate value for ${field}.` });
  }

  // Mongoose validation error (schema-level)
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => ({
      field:   e.path,
      message: e.message,
    }));
    return res.status(422).json({ message: 'Validation failed', errors });
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format.' });
  }

  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal server error.' });
};