import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { TokenBlacklist } from '../models/TokenBlacklist.model.js';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';

export function extractToken(req) {
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function protect(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }

    const isBlacklisted = await TokenBlacklist.exists({ token });
    if (isBlacklisted) {
      return next(new AppError('Session has expired or been logged out. Please log in again.', 401));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) {
      return next(new AppError('User belonging to this token no longer exists.', 401));
    }

    req.user = user;
    req.token = token;
    req.tokenExp = decoded.exp;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Session expired. Please log in again.', 401));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid authentication token.', 401));
    }
    return next(err);
  }
}
