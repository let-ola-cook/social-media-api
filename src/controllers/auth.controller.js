const User = require('../models/User');
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Register a new user
 */
const register = asyncHandler(async (req, res) => {
  const { first_name, last_name, username, email, password } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ 
    $or: [{ email }, { username }] 
  });

  if (existingUser) {
    throw new ApiError(400, 'User with this email or username already exists');
  }

  const user = await User.create({
    first_name,
    last_name,
    username,
    email,
    password
  });

  const token = jwt.sign(
    { id: user._id }, 
    process.env.JWT_SECRET || 'test-secret', 
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      user: {
        id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        email: user.email
      },
      token
    }
  });
});

/**
 * Login user
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = jwt.sign(
    { id: user._id }, 
    process.env.JWT_SECRET || 'test-secret', 
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );

  res.json({
    success: true,
    message: "Login successful",
    data: {
      user: {
        id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        email: user.email
      },
      token
    }
  });
});

module.exports = { register, login };