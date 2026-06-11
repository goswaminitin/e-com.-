/* =============================================
   NovaMart — Global Error Handler Middleware
   
   Catches all errors and returns formatted
   JSON responses. Handles Mongoose-specific
   errors (duplicate keys, validation, cast).
   ============================================= */

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  console.error(`❌ [${req.method}] ${req.originalUrl} → ${message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // ---- Mongoose: Bad ObjectId (CastError) ----
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // ---- Mongoose: Duplicate Key ----
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value for '${field}'. This ${field} already exists.`;
  }

  // ---- Mongoose: Validation Error ----
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join('. ');
  }

  // ---- JWT: Invalid Token ----
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
  }

  // ---- JWT: Expired Token ----
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired. Please log in again.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
