const request = require('supertest');
const mongoose = require('mongoose');
const app = require('./server'); // Update path as needed
const User = require('./models/User');
const Transaction = require('./models/Transaction');

describe('API Endpoints', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/expense-test');
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear test database
    await User.deleteMany({});
    await Transaction.deleteMany({});
  });

  describe('User Routes', () => {
    const testUser = {
      name: 'Test User',
      email: 'test@test.com',
      password: 'password123'
    };

    test('POST /api/users/register - should register new user', async () => {
      const res = await request(app)
        .post('/api/users/register')
        .send(testUser);
      
      expect(res.status).toBe(200);
      expect(res.text).toBe('User Registered Successfully');
      
      const user = await User.findOne({ email: testUser.email });
      expect(user).toBeTruthy();
      expect(user.name).toBe(testUser.name);
    });

    test('POST /api/users/login - should login user', async () => {
      // First register the user
      await request(app)
        .post('/api/users/register')
        .send(testUser);

      const res = await request(app)
        .post('/api/users/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      expect(res.status).toBe(200);
      expect(res.body.email).toBe(testUser.email);
    });
  });

  describe('Transaction Routes', () => {
    let testUser;
    let authUser;

    beforeEach(async () => {
      // Create test user
      testUser = await User.create({
        name: 'Test User',
        email: 'test@test.com',
        password: 'password123'
      });
      authUser = { _id: testUser._id };
    });

    test('POST /api/transactions/add-transaction - should add transaction', async () => {
      const transaction = {
        amount: 100,
        type: 'income',
        category: 'salary',
        reference: 'Monthly salary',
        description: 'January salary',
        date: new Date(),
        userid: authUser._id
      };

      const res = await request(app)
        .post('/api/transactions/add-transaction')
        .send(transaction);

      expect(res.status).toBe(200);
      expect(res.text).toBe('Transaction Added Successfully');

      const savedTransaction = await Transaction.findOne({ userid: authUser._id });
      expect(savedTransaction.amount).toBe(transaction.amount);
    });

    test('POST /api/transactions/get-all-transactions - should get user transactions', async () => {
      // Add test transaction
      await Transaction.create({
        amount: 100,
        type: 'income',
        category: 'salary',
        reference: 'Test',
        description: 'Test transaction',
        date: new Date(),
        userid: authUser._id
      });

      const res = await request(app)
        .post('/api/transactions/get-all-transactions')
        .send({
          userid: authUser._id,
          frequency: '7',
          type: 'all'
        });

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBeTruthy();
      expect(res.body.length).toBe(1);
    });
  });
});
