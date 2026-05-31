const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../server'); // This imports your Express app instance
const connectDB = require('../../config/database'); // Imports your smart local database setup

const testUser = {
  first_name: "Adebukola",
  last_name: "Olaniyan",
  username: "demi",
  email: "demi@gmail.com",
  password: "123456"
};

let authToken = '';

// Force Jest into a test environment state
process.env.NODE_ENV = 'test';

describe('Social Media API Tests', () => {

  // 1. Force Jest to fully connect to the database BEFORE running any tests
  beforeAll(async () => {
    await connectDB();
  }, 30000);

  // 2. Clear out the users collection after each test run so it doesn't fail on duplicate email keys
  afterEach(async () => {
    if (mongoose.connection.readyState === 1) {
      const collections = mongoose.connection.collections;
      for (const key in collections) {
        await collections[key].deleteMany({});
      }
    }
  });

  // 3. Clean up the database socket connection so Jest can shut down without hanging
  afterAll(async () => {
    await mongoose.disconnect();
  });

  it('should register user Adebukola', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(testUser);

    console.log('Register Status:', res.statusCode);
    console.log('Register Body:', res.body);

    expect(res.statusCode).toBe(201);
  }, 15000);

  it('should login user', async () => {
    // Because afterEach clears the DB, we quickly seed the user back in for the login test
    await request(app).post('/api/v1/auth/register').send(testUser);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password
      });

    console.log('Login Status:', res.statusCode);
    console.log('Login Body:', res.body);

    expect(res.statusCode).toBe(200);
    
    if (res.body && res.body.data) {
      authToken = res.body.data.token;
    }
  }, 15000);

});