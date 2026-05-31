const express = require('express');
const router = express.Router();
const { createPost, getAllPosts, getSinglePost, updatePost, deletePost } = require('../controllers/post.controller');
const { protect, optionalProtect } = require('../middlewares/auth.middleware');

// Public or Optionally Protected paths
router.get('/', optionalProtect, getAllPosts);
router.get('/:id', optionalProtect, getSinglePost);

// Strictly Protected paths
router.post('/', protect, createPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

module.exports = router;