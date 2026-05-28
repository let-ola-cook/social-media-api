const express = require('express');
const {
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  likePost,
  unlikePost
} = require('../controllers/social.controller');

const { auth } = require('../middlewares/auth.middleware');

const router = express.Router();

// ====================== FOLLOW ROUTES ======================
router.post('/follow/:userId', auth, followUser);
router.delete('/follow/:userId', auth, unfollowUser);
router.get('/following', auth, getFollowing);
router.get('/followers', auth, getFollowers);

// ====================== LIKE ROUTES ======================
router.post('/like/:postId', auth, likePost);
router.delete('/like/:postId', auth, unlikePost);

module.exports = router;