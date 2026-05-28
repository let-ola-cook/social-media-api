const Post = require('../models/Post');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Create a new post (defaults to draft)
 */
const createPost = asyncHandler(async (req, res) => {
  const { title, content, tags } = req.body;

  const post = await Post.create({
    title,
    content,
    author: req.user._id,
    tags: tags || [],
    state: 'draft'
  });

  res.status(201).json({
    success: true,
    message: "Post created successfully",
    data: post
  });
});

/**
 * Update post (only owner can edit)
 */
const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, author: req.user._id });

  if (!post) throw new ApiError(404, "Post not found or you don't have permission");

  Object.assign(post, req.body);
  await post.save();

  res.json({
    success: true,
    message: "Post updated successfully",
    data: post
  });
});

/**
 * Publish a post (change state to published)
 */
const publishPost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, author: req.user._id });

  if (!post) throw new ApiError(404, "Post not found or you don't have permission");

  post.state = 'published';
  await post.save();

  res.json({
    success: true,
    message: "Post published successfully",
    data: post
  });
});

/**
 * Delete post (only owner)
 */
const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findOneAndDelete({ _id: req.params.id, author: req.user._id });

  if (!post) throw new ApiError(404, "Post not found or you don't have permission");

  res.json({
    success: true,
    message: "Post deleted successfully"
  });
});

/**
 * Get all published posts (Public + Optional Auth)
 * Supports: Pagination, Search, Filter, Sort
 */
const getPublishedPosts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, tag, sort = '-createdAt' } = req.query;

  const query = { state: 'published' };

  // Search logic
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } }
    ];
  }

  // Filter by tag
  if (tag) {
    query.tags = tag;
  }

  // Pagination
  const skip = (page - 1) * limit;

  const posts = await Post.find(query)
    .populate('author', 'first_name last_name username')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

  const total = await Post.countDocuments(query);

  res.json({
    success: true,
    data: posts,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit)
    }
  });
});

/**
 * Get single post (Public)
 */
const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate('author', 'first_name last_name username');

  if (!post) throw new ApiError(404, "Post not found");

  res.json({
    success: true,
    data: post
  });
});

/**
 * Get my own posts (with filter by state)
 */
const getMyPosts = asyncHandler(async (req, res) => {
  const { state, page = 1, limit = 20 } = req.query;

  const query = { author: req.user._id };
  if (state) query.state = state;

  const skip = (page - 1) * limit;

  const posts = await Post.find(query)
    .sort('-createdAt')
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Post.countDocuments(query);

  res.json({
    success: true,
    data: posts,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit)
    }
  });
});

module.exports = {
  createPost,
  updatePost,
  publishPost,
  deletePost,
  getPublishedPosts,
  getPostById,
  getMyPosts
};