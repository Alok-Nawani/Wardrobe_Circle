import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * protect — verifies JWT and attaches req.user.
 * Expects: Authorization: Bearer <accessToken>
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw new ApiError(401, 'Access token required');
  }

  const token = authHeader.split(' ')[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Access token expired');
    }
    throw new ApiError(401, 'Invalid access token');
  }

  const user = await User.findById(decoded._id).select('-passwordHash -refreshTokens');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User not found or account deactivated');
  }

  req.user = user;
  next();
});

/**
 * authorize — restricts access to specific roles.
 * Must be used AFTER protect.
 * @param  {...string} roles
 */
export const authorize = (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, `Role '${req.user.role}' is not authorized for this resource`);
    }
    next();
  };

/**
 * optionalAuth — attaches req.user if token present, but doesn't require it.
 * Useful for public routes that have auth-conditional content.
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return next();

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded._id).select('-passwordHash -refreshTokens');
    if (user?.isActive) req.user = user;
  } catch {
    // silently ignore — optional auth
  }
  next();
});
