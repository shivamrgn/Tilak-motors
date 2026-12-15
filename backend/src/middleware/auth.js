import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token required',
      errors: [],
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (!['admin', 'staff'].includes(decoded.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        errors: [],
      });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
      errors: [],
    });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission for this action',
        errors: [],
      });
    }
    return next();
  };
}
