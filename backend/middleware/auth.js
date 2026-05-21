import jwt from 'jsonwebtoken';
import { JWT_SECRET, ROLE_PERMISSIONS } from '../config.js';
import { db } from '../db.js';

// Authentication Middleware: Verify JWT and attach user profile to request
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({
      error: 'Access Token Required',
      message: 'You must be logged in to access this resource.'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        error: 'Invalid or Expired Token',
        message: 'Your session has expired or is invalid. Please log in again.'
      });
    }

    // Double check user still exists in database
    const user = db.users.getById(decoded.id);
    if (!user) {
      return res.status(404).json({
        error: 'User Not Found',
        message: 'The user account associated with this token no longer exists.'
      });
    }

    // Attach user context to request
    req.user = user;
    next();
  });
};

// RBAC Middleware: Check if the authenticated user has a specific permission
export const checkPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication Required',
        message: 'User authentication is required to check permissions.'
      });
    }

    const { role, name } = req.user;
    const permissions = ROLE_PERMISSIONS[role] || [];

    if (!permissions.includes(permission)) {
      return res.status(403).json({
        error: 'Forbidden Access',
        message: `Access Denied: User "${name}" with role "${role}" does not have the required "${permission}" permission.`,
        requiredPermission: permission,
        userRole: role
      });
    }

    // User is authorized, proceed
    next();
  };
};
