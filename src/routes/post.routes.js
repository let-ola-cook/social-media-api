const express = require('express');
const { 
  createPost, 
  updatePost, 
  publishPost, 
  deletePost, 
  getPublishedPosts, 
  getPostById, 
  getMyPosts 
} = require('../controllers/post.controller');

const { auth, optionalAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

// ====================== AUTHENTICATED ROUTES ======================
router.post('/', auth, createPost);                    // Create post
router.put('/:id', auth, updatePost);                 // Update post
router.patch('/:id/publish', auth, publishPost);      // Publish post
router.delete('/:id', auth, deletePost);              // Delete post
router.get('/me', auth, getMyPosts);                  // Get my posts

// ====================== PUBLIC ROUTES ======================
router.get('/', optionalAuth, getPublishedPosts);     // Get all published posts
router.get('/:id', optionalAuth, getPostById);        // Get single post

module.exports = router;