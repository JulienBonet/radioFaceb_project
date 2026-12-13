import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

import { adminAuthMiddleware } from '../src/middleware/adminAuthMiddleware.js';

process.env.JWT_SECRET = 'test-secret';

const createResponse = () => {
  const res = {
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
  };

  return res;
};

const createToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

describe('adminAuthMiddleware', () => {
  it('rejects requests without an authorization header', () => {
    const req = { headers: {} };
    const res = createResponse();
    let nextCalled = false;

    adminAuthMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { message: 'No token' });
    assert.equal(nextCalled, false);
  });

  it('rejects invalid tokens', () => {
    const req = { headers: { authorization: 'Bearer invalid-token' } };
    const res = createResponse();
    let nextCalled = false;

    adminAuthMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { message: 'Invalid token' });
    assert.equal(nextCalled, false);
  });

  it('rejects valid tokens without admin privileges', () => {
    const token = createToken({ is_admin: false });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    adminAuthMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 403);
    assert.deepEqual(res.body, { message: 'Forbidden' });
    assert.equal(nextCalled, false);
  });

  it('accepts valid admin tokens and attaches the decoded user', () => {
    const token = createToken({ is_admin: true, id: 1 });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    adminAuthMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.is_admin, true);
    assert.equal(req.user.id, 1);
  });

  it('rejects a valid token sent with a different authorization scheme', () => {
    const token = createToken({ is_admin: true });
    const req = { headers: { authorization: `Basic ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    adminAuthMiddleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });
});
