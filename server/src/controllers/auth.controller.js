import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendEmail, emailVerifyTemplate, passwordResetTemplate } from '../utils/email.js';

// ── Token Helpers ──────────────────────────────────────────
const signAccessToken = (id, role) =>
  jwt.sign({ _id: id, role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
  });

const signRefreshToken = (id) =>
  jwt.sign({ _id: id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
  });

const setCookieAndRespond = (res, user, statusCode = 200) => {
  const accessToken  = signAccessToken(user._id, user.role);
  const refreshToken = signRefreshToken(user._id);

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge:   7 * 24 * 60 * 60 * 1000, // 7d
  });

  // Store hashed refresh token
  user.refreshTokens.push(crypto.createHash('sha256').update(refreshToken).digest('hex'));
  user.save({ validateBeforeSave: false });

  const { passwordHash, refreshTokens, googleId, ...safeUser } = user.toObject();
  return res.status(statusCode).json(
    new ApiResponse(statusCode, { user: safeUser, accessToken }, 'Authentication successful')
  );
};

// ── Register ───────────────────────────────────────────────
export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password } = req.body;

  if (!fullName || !email || !password) {
    throw new ApiError(400, 'All fields are required');
  }
  if (password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email already registered');

  const user = new User({ fullName, email, passwordHash: password });
  const verifyToken = user.generateEmailVerifyToken();
  await user.save();

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;
  await sendEmail({
    to:      email,
    subject: 'Verify your Wardrobe Circle account',
    html:    emailVerifyTemplate(fullName, verifyUrl),
  });

  return res.status(201).json(
    new ApiResponse(201, null, 'Registration successful. Please verify your email.')
  );
});

// ── Login ──────────────────────────────────────────────────
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email }).select('+passwordHash +refreshTokens');
  if (!user || !user.passwordHash) throw new ApiError(401, 'Invalid credentials');
  if (!user.isActive) throw new ApiError(403, 'Account deactivated');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid credentials');

  return setCookieAndRespond(res, user);
});

// ── Refresh Token ──────────────────────────────────────────
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, 'Refresh token not provided');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    _id: decoded._id,
    refreshTokens: hashedToken,
  }).select('+refreshTokens');

  if (!user) throw new ApiError(401, 'Refresh token reuse detected — please login again');

  // Rotate: remove old, add new
  user.refreshTokens = user.refreshTokens.filter((t) => t !== hashedToken);

  return setCookieAndRespond(res, user);
});

// ── Logout ─────────────────────────────────────────────────
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (token) {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { refreshTokens: hashedToken },
    });
    res.clearCookie('refreshToken');
  }

  return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

// ── Verify Email ───────────────────────────────────────────
export const verifyEmail = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    emailVerifyToken:  hashedToken,
    emailVerifyExpiry: { $gt: Date.now() },
  }).select('+emailVerifyToken +emailVerifyExpiry');

  if (!user) throw new ApiError(400, 'Invalid or expired verification link');

  user.isVerified       = true;
  user.emailVerifyToken = undefined;
  user.emailVerifyExpiry = undefined;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(new ApiResponse(200, null, 'Email verified successfully'));
});

// ── Forgot Password ────────────────────────────────────────
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  // Always return 200 to prevent email enumeration
  if (!user) {
    return res.status(200).json(new ApiResponse(200, null, 'If that email exists, a reset link has been sent'));
  }

  const resetToken = user.generatePasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  await sendEmail({
    to:      user.email,
    subject: 'Reset your Wardrobe Circle password',
    html:    passwordResetTemplate(user.fullName, resetUrl),
  });

  return res.status(200).json(new ApiResponse(200, null, 'If that email exists, a reset link has been sent'));
});

// ── Reset Password ─────────────────────────────────────────
export const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    passwordResetToken:  hashedToken,
    passwordResetExpiry: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpiry +refreshTokens');

  if (!user) throw new ApiError(400, 'Invalid or expired reset link');

  user.passwordHash        = password;
  user.passwordResetToken  = undefined;
  user.passwordResetExpiry = undefined;
  user.refreshTokens       = []; // Invalidate all sessions
  await user.save();

  return res.status(200).json(new ApiResponse(200, null, 'Password reset successfully. Please login.'));
});

// ── Google OAuth (handled by Passport — this is the callback) ─
export const googleCallback = asyncHandler(async (req, res) => {
  // req.user is set by passport.authenticate('google')
  return setCookieAndRespond(res, req.user);
});
