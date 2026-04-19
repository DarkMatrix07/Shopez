export function notFoundHandler(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}

export function errorHandler(error, _req, res, _next) {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    res.status(401).json({
      message: 'Authentication token is invalid or expired',
    });
    return;
  }

  if (error.code === 11000) {
    res.status(409).json({
      message: 'An account with this email already exists',
    });
    return;
  }

  if (error.name === 'ValidationError') {
    res.status(400).json({
      message: Object.values(error.errors)
        .map((item) => item.message)
        .join(', '),
    });
    return;
  }

  if (error.name === 'CastError') {
    res.status(400).json({
      message: 'Invalid resource identifier',
    });
    return;
  }

  res.status(statusCode).json({
    message: error.message || 'Server error',
  });
}
