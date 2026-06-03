const passport = require('passport');
const ApiResponse = require('../utils/apiResponse');

const protect = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      const message = info?.message || 'Unauthorized - Please login';
      return ApiResponse.error(res, 401, message);
    }
    req.user = user;
    next();
  })(req, res, next);
};

const adminOnly = (req, res, next) => {
  if (!req.user?.isAdmin) {
    return ApiResponse.error(res, 403, 'Access denied - Admin only');
  }
  next();
};

const optionalAuth = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (user) req.user = user;
    next();
  })(req, res, next);
};

module.exports = { protect, adminOnly, optionalAuth };
