import multer from 'multer';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    errors: [],
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof multer.MulterError) {
    let message = err.message;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = `File too large. Max size is ${env.maxFileMb} MB per image.`;
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Maximum 5 images allowed.';
    }
    return res.status(400).json({
      success: false,
      message,
      errors: [{ field: 'goodsPhotos', message }],
    });
  }

  const statusCode = err.statusCode || 500;
  const response = {
    success: false,
    message:
      statusCode >= 500 && env.isProd
        ? 'Internal server error'
        : err.message || 'Request failed',
    errors: err.errors || [],
  };

  if (!env.isProd && statusCode >= 500) {
    console.error(err);
  }

  return res.status(statusCode).json(response);
}
