const Post = require('../models/Post');
const ApiError = require('../utils/ApiError');

// 1. Create Post (Starts as draft)
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, tags } = req.body;

    const post = await Post.create({
      title,
      content,
      tags: tags || [],
      author: req.user.id // Linked to logged-in user
    });

    res.status(201).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
};

// 2. Get All Published Posts (Public, Paginated, Searchable, Sortable)
exports.getAllPosts = async (req, res, next) => {
  try {
    const { state, author, title, tags, sort, page = 1, limit = 20 } = req.query;
    
    // Base query: Public users can only see published posts
    let queryObj = { state: 'published' };

    // Filtering & Searching
    if (state && req.user) queryObj.state = state; // Logged-in users can filter by state
    if (author) queryObj.author = author;
    if (title) queryObj.title = { $regex: title, $options: 'i' };
    if (tags) queryObj.tags = { $in: tags.split(',') };

    // Building the Search Execution
    let query = Post.find(queryObj).populate('author', 'username first_name last_name');

    // Sorting options (like_count, comment_count, timestamp)
    if (sort) {
      const sortBy = sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt'); // Default: Newest first
    }

    // Pagination math
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    query = query.skip(skip).limit(limitNum);
    const posts = await query;

    res.status(200).json({
      success: true,
      page: pageNum,
      count: posts.length,
      data: posts
    });
  } catch (err) {
    next(err);
  }
};

// 3. Get Single Post
exports.getSinglePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username first_name last_name');
    
    if (!post) throw new ApiError(404, 'Post not found');
    
    // Privacy protection check
    if (post.state === 'draft' && (!req.user || req.user.id !== post.author._id.toString())) {
      throw new ApiError(403, 'Unauthorized to view this draft');
    }

    res.status(200).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
};

// 4. Update / Edit / Publish Post
exports.updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);
    if (!post) throw new ApiError(404, 'Post not found');

    // Ensure only the owner can modify it
    if (post.author.toString() !== req.user.id) {
      throw new ApiError(403, 'You are not the owner of this post');
    }

    post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
};

// 5. Delete Post
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) throw new ApiError(404, 'Post not found');

    if (post.author.toString() !== req.user.id) {
      throw new ApiError(403, 'You are not the owner of this post');
    }

    await post.deleteOne();
    res.status(200).json({ success: true, message: 'Post removed successfully' });
  } catch (err) {
    next(err);
  }
};