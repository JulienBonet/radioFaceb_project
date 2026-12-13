import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

import { authOptionalMiddleware } from '../src/middleware/authOptionalMiddleware.js';

process.env.JWT_SECRET = 'test-secret';

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

const createToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

describe('authOptionalMiddleware', () => {
  it('allows requests without an authorization header', () => {
    const req = { headers: {} };
    const res = createResponse();
    let nextCalled = false;

    authOptionalMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user, undefined);
  });

  it('accepts valid Bearer tokens and attaches the decoded user', () => {
    const token = createToken({ id: 1, is_admin: false });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    authOptionalMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.id, 1);
    assert.equal(req.user.is_admin, false);
  });

  it('rejects invalid tokens', () => {
    const req = { headers: { authorization: 'Bearer invalid-token' } };
    const res = createResponse();
    let nextCalled = false;

    authOptionalMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { message: 'Invalid token' });
    assert.equal(nextCalled, false);
  });

  it('rejects tokens sent with a different authorization scheme', () => {
    const token = createToken({ id: 1 });
    const req = { headers: { authorization: `Basic ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    authOptionalMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { message: 'Invalid token' });
    assert.equal(nextCalled, false);
  });

  it('rejects Bearer headers without a token', () => {
    const req = { headers: { authorization: 'Bearer' } };
    const res = createResponse();
    let nextCalled = false;

    authOptionalMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { message: 'Invalid token' });
    assert.equal(nextCalled, false);
  });
});
