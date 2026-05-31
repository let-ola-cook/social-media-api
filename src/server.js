require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/database');
const ApiError = require('./utils/ApiError');

// Import Routes
const authRoutes = require('./routes/auth.routes');
const postRoutes = require('./routes/post.routes');
const socialRoutes = require('./routes/social.routes');

const app = express();

// ====================== MIDDLEWARES ======================
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// ====================== ROUTES ======================
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/social', socialRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', time: new Date().toISOString() });
});

// ====================== GLOBAL ERROR HANDLER ======================
app.use((err, req, res, next) => {
  // Handle Custom API Errors
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: messages
    });
  }

  console.error(err);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

// Export app for testing
module.exports = app;
