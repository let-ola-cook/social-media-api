const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../../src/server');   // ← Updated path

// User personal data
const testUser = {
  first_name: "Adebukola",
  last_name: "Olaniyan",
  username: "demi",
  email: "demi@gmail.com",
  password: "123456"
};

let authToken = '';
let postId = '';

describe('Social Media API - Integration Tests', () => {

  // ====================== AUTH TESTS ======================
  describe('Authentication Endpoints', () => {

    it('should register user Adebukola (demi)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.username).toBe('demi');
      expect(res.body.data.token).toBeDefined();
    });

    it('should login as demi', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();

      authToken = res.body.data.token;   // Save token for later tests
    });

    it('should reject login with wrong password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: "wrongpassword"
        });

      expect(res.statusCode).toBe(401);
    });
  });

  // ====================== POST TESTS ======================
  describe('Post Management', () => {

    it('should create a new post as demi', async () => {
      const res = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: "My First Post by Adebukola",
          content: "This is my first post on this social media API built with Node.js and MongoDB.",
          tags: ["nodejs", "mongodb", "express"]
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.state).toBe('draft');
      postId = res.body.data._id;
    });

    it('should publish the post', async () => {
      const res = await request(app)
        .patch(`/api/v1/posts/${postId}/publish`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.state).toBe('published');
    });

    it('should get all published posts (with pagination)', async () => {
      const res = await request(app)
        .get('/api/v1/posts?page=1&limit=10');

      expect(res.statusCode).toBe(200);
      expect(res.body.pagination).toBeDefined();
    });

    it('should get my own posts (demi)', async () => {
      const res = await request(app)
        .get('/api/v1/posts/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  // ====================== SOCIAL TESTS ======================
  describe('Follow & Like System', () => {

    it('should like my own post', async () => {
      const res = await request(app)
        .post(`/api/v1/social/like/${postId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
    });

    it('should prevent liking the same post twice', async () => {
      const res = await request(app)
        .post(`/api/v1/social/like/${postId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(400); // Should fail due to duplicate like
    });
  });

  // Clean up after tests
  afterAll(async () => {
    await mongoose.connection.close();
  });
});