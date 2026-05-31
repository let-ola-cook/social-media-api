const express = require('express');
const {
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  likePost,
  unlikePost
} = require('../controllers/social.controller');

// FIX: Change 'auth' to 'protect' to match your actual middleware file export!
const { protect } = require('../middlewares/auth.middleware');

const router = express.Router();

// ====================== FOLLOW ROUTES ======================
router.post('/follow/:userId', protect, followUser);
router.delete('/follow/:userId', protect, unfollowUser);
router.get('/following', protect, getFollowing);
router.get('/followers', protect, getFollowers);

// ====================== LIKE ROUTES ======================
router.post('/like/:postId', protect, likePost);
router.delete('/like/:postId', protect, unlikePost);

module.exports = router;