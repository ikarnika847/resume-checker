import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { TokenBlacklist } from '../models/TokenBlacklist.model.js';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';

function signToken(userId) {
  return jwt.sign({ userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

function getCookieOptions() {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, targetRole, experienceLevel } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const user = await User.create({
      name,
      email,
      password,
      targetRole,
      experienceLevel,
    });

    const token = signToken(user._id.toString());
    res.cookie('token', token, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const token = signToken(user._id.toString());
    res.cookie('token', token, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: { user: user.toJSON() },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    if (req.token) {
      const expiresAt = req.tokenExp
        ? new Date(req.tokenExp * 1000)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await TokenBlacklist.updateOne(
        { token: req.token },
        { $setOnInsert: { token: req.token, expiresAt } },
        { upsert: true }
      );
    }

    res.clearCookie('token', {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully and token invalidated.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: { user: req.user },
  });
}
