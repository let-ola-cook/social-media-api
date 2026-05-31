const Post = require('../models/Post');
const User = require('../models/User'); // Required to check if users exist
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * =========================================================================
 * FOLLOW LOGIC
 * =========================================================================
 */

// @desc    Follow a user
// @route   POST /api/v1/social/follow/:userId
// @access  Private
const followUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const currentUserId = req.user.id; // Adjusted to match req.user.id from middleware

  // Requirement: "Users should not be able to follow themselves"
  if (userId === currentUserId) {
    throw new ApiError(400, "You cannot follow yourself");
  }

  const targetUser = await User.findById(userId);
  if (!targetUser) {
    throw new ApiError(404, "User you are trying to follow does not exist");
  }

  const currentUser = await User.findById(currentUserId);

  // Requirement: "Users should not be able to follow the same user more than once"
  if (currentUser.following.includes(userId)) {
    throw new ApiError(400, "You are already following this user");
  }

  // Atomically update both users' records
  await User.findByIdAndUpdate(currentUserId, { $push: { following: userId } });
  await User.findByIdAndUpdate(userId, { $push: { followers: currentUserId } });

  res.json({
    success: true,
    message: "User followed successfully"
  });
});

// @desc    Unfollow a user
// @route   DELETE /api/v1/social/follow/:userId
// @access  Private
const unfollowUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const currentUserId = req.user.id;

  const currentUser = await User.findById(currentUserId);

  if (!currentUser.following.includes(userId)) {
    throw new ApiError(400, "You are not following this user");
  }

  // Atomically pull records out of arrays
  await User.findByIdAndUpdate(currentUserId, { $pull: { following: userId } });
  await User.findByIdAndUpdate(userId, { $pull: { followers: currentUserId } });

  res.json({
    success: true,
    message: "User unfollowed successfully"
  });
});

// @desc    Get a list of users they follow
// @route   GET /api/v1/social/following
// @access  Private
const getFollowing = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('following', 'first_name last_name username email');
  
  res.json({
    success: true,
    count: user.following.length,
    data: user.following
  });
});

// @desc    Get a list of users following them
// @route   GET /api/v1/social/followers
// @access  Private
const getFollowers = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('followers', 'first_name last_name username email');
  
  res.json({
    success: true,
    count: user.followers.length,
    data: user.followers
  });
});

/**
 * =========================================================================
 * LIKE LOGIC (Direct Schema Virtual-Friendly Array Management)
 * =========================================================================
 */

// @desc    Like a post
// @route   POST /api/v1/social/like/:postId
// @access  Private
const likePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const currentUserId = req.user.id;

  const post = await Post.findById(postId);
  if (!post) throw new ApiError(404, "Post not found");

  // Requirement: "A user should not be able to like the same post more than once"
  if (post.likes.includes(currentUserId)) {
    throw new ApiError(400, "You have already liked this post");
  }

  // Add user to the likes array
  await Post.findByIdAndUpdate(postId, { $push: { likes: currentUserId } });

  res.json({
    success: true,
    message: "Post liked successfully"
  });
});

// @desc    Unlike a post
// @route   DELETE /api/v1/social/like/:postId
// @access  Private
const unlikePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const currentUserId = req.user.id;

  const post = await Post.findById(postId);
  if (!post) throw new ApiError(404, "Post not found");

  if (!post.likes.includes(currentUserId)) {
    throw new ApiError(400, "You have not liked this post yet");
  }

  // Remove user from the likes array
  await Post.findByIdAndUpdate(postId, { $pull: { likes: currentUserId } });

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