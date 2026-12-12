
const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../src/middleware/auth.middleware');

const app = express();

app.get('/protected', authMiddleware, (req, res) => {
  res.status(200).json({
    message: 'Access granted',
    user: req.user
  });
});

describe('JWT Authentication Middleware', () => {
  it('should allow access with a valid token', async () => {
    const token = jwt.sign(
      { id: 1, email: 'test@example.com' },
      process.env.JWT_SECRET || 'development_secret'
    );

    const response = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.user.id).toBe(1);
  });

  it('should reject requests without a token', async () => {
    const response = await request(app).get('/protected');

    expect(response.statusCode).toBe(401);
  });

  it('should reject an invalid token', async () => {
    const response = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer invalid-token');

    expect(response.statusCode).toBe(401);
  });
});
