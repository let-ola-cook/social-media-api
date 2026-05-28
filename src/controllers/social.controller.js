const Follow = require('../models/Follow');
const Like = require('../models/Like');
const Post = require('../models/Post');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Follow a user
 */
const followUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (userId === req.user._id.toString()) {
    throw new ApiError(400, "You cannot follow yourself");
  }

  // Check if already following
  const existingFollow = await Follow.findOne({
    follower_id: req.user._id,
    following_id: userId
  });

  if (existingFollow) {
    throw new ApiError(400, "You are already following this user");
  }

  await Follow.create({
    follower_id: req.user._id,
    following_id: userId
  });

  res.json({
    success: true,
    message: "User followed successfully"
  });
});

/**
 * Unfollow a user
 */
const unfollowUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const result = await Follow.findOneAndDelete({
    follower_id: req.user._id,
    following_id: userId
  });

  if (!result) {
    throw new ApiError(400, "You are not following this user");
  }

  res.json({
    success: true,
    message: "User unfollowed successfully"
  });
});

/**
 * Get users I am following
 */
const getFollowing = asyncHandler(async (req, res) => {
  const following = await Follow.find({ follower_id: req.user._id })
    .populate('following_id', 'first_name last_name username')
    .sort('-createdAt');

  res.json({
    success: true,
    data: following.map(item => item.following_id)
  });
});

/**
 * Get users following me
 */
const getFollowers = asyncHandler(async (req, res) => {
  const followers = await Follow.find({ following_id: req.user._id })
    .populate('follower_id', 'first_name last_name username')
    .sort('-createdAt');

  res.json({
    success: true,
    data: followers.map(item => item.follower_id)
  });
});

/**
 * Like a post
 */
const likePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  // Check if post exists
  const post = await Post.findById(postId);
  if (!post) throw new ApiError(404, "Post not found");

  // Check if already liked
  const existingLike = await Like.findOne({
    user_id: req.user._id,
    post_id: postId
  });

  if (existingLike) {
    throw new ApiError(400, "You have already liked this post");
  }

  // Create like and increment count (Atomic operation)
  await Like.create({
    user_id: req.user._id,
    post_id: postId
  });

  await Post.findByIdAndUpdate(postId, { $inc: { like_count: 1 } });

  res.json({
    success: true,
    message: "Post liked successfully"
  });
});

/**
 * Unlike a post
 */
const unlikePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const like = await Like.findOneAndDelete({
    user_id: req.user._id,
    post_id: postId
  });

  if (!like) {
    throw new ApiError(400, "You have not liked this post");
  }

  // Decrement like count
  await Post.findByIdAndUpdate(postId, { $inc: { like_count: -1 } });

  res.json({
    success: true,
    message: "Post unliked successfully"
  });
});

module.exports = {
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  likePost,
  unlikePost
};