const mongoose = require('mongoose');

/**
 * Post Model
 * Main content model with indexing for better performance
 */
const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tags: [{
        type: String,
        trim: true
    }],
    state: {
        type: String,
        enum: ['draft', 'published'],
        default: 'draft'
    },
    like_count: {
        type: Number,
        default: 0
    },
    comment_count: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Important Indexes for Performance
postSchema.index({ state: 1, createdAt: -1 });           // For fetching published posts
postSchema.index({ author: 1, state: 1 });               // For user's own posts
postSchema.index({ title: 'text', content: 'text', tags: 'text' }); // For search

module.exports = mongoose.model('Post', postSchema);