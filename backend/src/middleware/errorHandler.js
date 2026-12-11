const { AppError } = require('../utils/errors');

function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, details: err.details }
    });
  }
  // Prisma unique constraint
  if (err.code === 'P2002') {
    return res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'A record with this value already exists.' } });
  }
  // Prisma not found
  if (err.code === 'P2025') {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Record not found.' } });
  }
  if (process.env.NODE_ENV !== 'production') console.error(err);
  return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' } });
}

module.exports = { errorHandler };
