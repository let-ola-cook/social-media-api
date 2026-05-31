const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

/**
 * User Model
 * Stores user information with hashed password
 */
const userSchema = new mongoose.Schema({
    first_name: {
        type: String,
        required: true,
        trim: true
    },
    last_name: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    }
}, {
    timestamps: true
});
// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return; // Simply return to skip, don't call next()
    }
    
    // The hashing itself can throw errors, Mongoose catches them automatically in async functions
    this.password = await bcrypt.hash(this.password, 10);
});


// Method to compare password during login
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);