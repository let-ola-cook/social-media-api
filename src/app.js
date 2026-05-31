const express = require('express');
const mongoose = require('mongoose');
const { register, login } = require('./controllers/auth.controller'); // Double check this path matches your project structure

const app = express();

// Middleware to parse JSON payloads from Thunder Client
app.use(express.json());

// Authentication Routes
app.post('/api/v1/auth/register', register);
app.post('/api/v1/auth/login', login);

// Global Error Handling Middleware 
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  console.error(err);
  
  res.status(statusCode).json({
    success: false,
    message
  });
});

module.exports = app;