const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

/**
 * 1. STRICT PROTECTION MIDDLEWARE
 * Used for routes that REQUIRE a user to be logged in (e.g., Creating a Post, Following)
 */
const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new ApiError(401, 'Not authorized to access this route');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_fallback_jwt_secret_key');
    
    // Attach decoded user data (id, email, etc.) to request
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return next(new ApiError(401, 'Invalid secure token'));
    }
    if (err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Your session has expired, please log in again'));
    }
    next(err);
  }
};

/**
 * 2. OPTIONAL PROTECTION MIDDLEWARE
 * Used for routes accessible by BOTH logged-in and guest users (e.g., Getting Posts)
 * If a vald token exists, it attaches the user to req.user. If no token exists, it cleanly passes through.
 */
const optionalProtect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // If there's no token at all, they are a guest user. Let them through safely.
    if (!token) {
      return next();
    }

    // If a token was provided, verify it properly
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_fallback_jwt_secret_key');
    
    // Attach the user so your controllers can filter or show drafts if needed
    req.user = decoded;
    next();
  } catch (err) {
    // If the token is broken or expired, reject the request instead of failing silently
    if (err.name === 'JsonWebTokenError') {
      return next(new ApiError(401, 'Provided authentication token is corrupted'));
    }
    if (err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Your session has expired, please log in again to view this content'));
    }
    next(err);
  }
};

module.exports = { 
  protect, 
  optionalProtect 
};