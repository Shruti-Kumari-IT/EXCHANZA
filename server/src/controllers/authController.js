const User = require('../models/User');
const { generateToken, generateRefreshToken, generateOTP } = require('../utils/generateToken');
const ApiResponse = require('../utils/apiResponse');
const { createNotification } = require('../services/notificationService');
const { sendWelcomeEmail, sendLoginEmail, sendForgotPasswordEmail } = require('../utils/mailer');

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return ApiResponse.error(res, 400, 'Name, email and password are required');
    }
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) return ApiResponse.error(res, 400, 'Email already registered');

    const otp = generateOTP();
    const user = await User.create({
      name,
      email,
      password,
      emailVerificationOTP: otp,
      emailVerificationExpires: Date.now() + 10 * 60 * 1000,
    });

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    const userData = user.toObject();
    delete userData.password;

    // Send welcome email (non-blocking)
    sendWelcomeEmail({ to: user.email, name: user.name }).catch(err =>
      console.error('[Mailer] Welcome email error:', err.message)
    );

    return ApiResponse.success(res, 201, 'Registration successful! Please verify your email.', {
      token,
      refreshToken,
      user: userData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return ApiResponse.error(res, 400, 'Email and password are required');

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) return ApiResponse.error(res, 401, 'Invalid credentials');
    if (user.isBanned) return ApiResponse.error(res, 403, `Account banned: ${user.banReason}`);
    if (user.authProvider === 'google') return ApiResponse.error(res, 400, 'Please login with Google');

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return ApiResponse.error(res, 401, 'Invalid credentials');

    user.lastActive = new Date();
    await user.save();

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    const userData = user.toObject();
    delete userData.password;

    // Send login notification email (non-blocking)
    sendLoginEmail({ to: user.email, name: user.name }).catch(err =>
      console.error('[Mailer] Login email error:', err.message)
    );

    return ApiResponse.success(res, 200, 'Login successful', { token, refreshToken, user: userData });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('badges', 'name icon color rarity')
      .lean();
    return ApiResponse.success(res, 200, 'User fetched', user);
  } catch (error) {
    next(error);
  }
};

// @desc    Verify email OTP
// @route   POST /api/auth/verify-email
exports.verifyEmail = async (req, res, next) => {
  try {
    const { otp } = req.body;
    const user = await User.findById(req.user._id).select('+emailVerificationOTP +emailVerificationExpires');
    if (!user) return ApiResponse.error(res, 404, 'User not found');
    if (user.isEmailVerified) return ApiResponse.error(res, 400, 'Email already verified');
    if (user.emailVerificationOTP !== otp) return ApiResponse.error(res, 400, 'Invalid OTP');
    if (user.emailVerificationExpires < Date.now()) return ApiResponse.error(res, 400, 'OTP expired');

    user.isEmailVerified = true;
    user.emailVerificationOTP = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return ApiResponse.success(res, 200, 'Email verified successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return ApiResponse.error(res, 404, 'No account found with this email');

    const otp = generateOTP();
    user.passwordResetOTP = otp;
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    // Try to send OTP email — if email not configured, expose OTP in response instead
    let emailSent = false;
    try {
      await sendForgotPasswordEmail({ to: user.email, name: user.name, otp });
      emailSent = true;
    } catch (err) {
      console.error('[Mailer] Forgot-password email error:', err.message);
    }

    return ApiResponse.success(res, 200,
      emailSent ? 'Password reset OTP sent to your email' : 'OTP generated (email not configured)',
      {
        // Only expose OTP in response when email could not be sent
        ...(!emailSent && { otp }),
      }
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordResetOTP +passwordResetExpires');
    if (!user) return ApiResponse.error(res, 404, 'User not found');
    if (user.passwordResetOTP !== otp) return ApiResponse.error(res, 400, 'Invalid OTP');
    if (user.passwordResetExpires < Date.now()) return ApiResponse.error(res, 400, 'OTP expired');

    user.password = newPassword;
    user.passwordResetOTP = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    const token = generateToken(user._id);
    return ApiResponse.success(res, 200, 'Password reset successful', { token });
  } catch (error) {
    next(error);
  }
};

// @desc    Google OAuth callback
// @route   GET /api/auth/google/callback
exports.googleCallback = async (req, res) => {
  const token = generateToken(req.user._id);
  const refreshToken = generateRefreshToken(req.user._id);
  res.redirect(`${process.env.CLIENT_URL}/auth/google/success?token=${token}&refreshToken=${refreshToken}`);
};

// @desc    Refresh token
// @route   POST /api/auth/refresh-token
exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return ApiResponse.error(res, 400, 'Refresh token required');
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return ApiResponse.error(res, 401, 'User not found');
    const newToken = generateToken(user._id);
    return ApiResponse.success(res, 200, 'Token refreshed', { token: newToken });
  } catch (error) {
    return ApiResponse.error(res, 401, 'Invalid or expired refresh token');
  }
};
