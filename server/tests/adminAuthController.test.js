import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

let queryCalls = 0;
let compareCalls = 0;

let mockedUsers = [
  {
    id: 1,
    name: 'admin',
    is_admin: 1,
    password: 'hashed-password',
  },
];

let mockedQueryError = null;
let mockedCompareResult = true;
let mockedCompareError = null;

mock.module(new URL('../db/db.js', import.meta.url).href, {
  defaultExport: {
    query: async () => {
      queryCalls++;

      if (mockedQueryError) {
        throw mockedQueryError;
      }

      return [[...mockedUsers]];
    },
  },
});

mock.module('bcrypt', {
  defaultExport: {
    compare: async () => {
      compareCalls++;

      if (mockedCompareError) {
        throw mockedCompareError;
      }

      return mockedCompareResult;
    },
  },
});

process.env.JWT_SECRET = 'test-secret';

const { loginAdmin } = await import('../src/controller/adminAuthController.js');

const createResponse = () => ({
  statusCode: 200,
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

describe('adminAuthController - loginAdmin', () => {
  it('rejects an absent or empty request body', async () => {
    queryCalls = 0;
    compareCalls = 0;

    const emptyBodyRes = createResponse();

    await loginAdmin({ body: {} }, emptyBodyRes);

    assert.equal(emptyBodyRes.statusCode, 400);
    assert.equal(emptyBodyRes.body.error, 'Validation error');
    assert.equal(queryCalls, 0);
    assert.equal(compareCalls, 0);
  });

  it('rejects a request without a password', async () => {
    queryCalls = 0;
    compareCalls = 0;

    const res = createResponse();

    await loginAdmin({ body: { name: 'admin' } }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, 'Validation error');
    assert.equal(queryCalls, 0);
    assert.equal(compareCalls, 0);
  });

  it('authenticates with valid credentials', async () => {
    queryCalls = 0;
    compareCalls = 0;

    const res = createResponse();

    await loginAdmin(
      { body: { name: 'admin', password: 'valid-password' } },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.ok(res.body.token);
    assert.deepEqual(res.body.user, {
      id: 1,
      name: 'admin',
      is_admin: 1,
    });
    assert.equal(queryCalls, 1);
    assert.equal(compareCalls, 1);

    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    assert.equal(decoded.id, 1);
    assert.equal(decoded.is_admin, 1);
  });

  it('rejects an unknown admin', async () => {
    mockedUsers = [];
    queryCalls = 0;
    compareCalls = 0;

    const res = createResponse();

    await loginAdmin(
      { body: { name: 'unknown', password: 'valid-password' } },
      res
    );

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { error: 'Unauthorized' });
    assert.equal(queryCalls, 1);
    assert.equal(compareCalls, 0);

    mockedUsers = [
      {
        id: 1,
        name: 'admin',
        is_admin: 1,
        password: 'hashed-password',
      },
    ];
  });

  it('rejects an incorrect password', async () => {
    mockedCompareResult = false;
    queryCalls = 0;
    compareCalls = 0;

    const res = createResponse();

    await loginAdmin(
      { body: { name: 'admin', password: 'wrong-password' } },
      res
    );

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { error: 'Unauthorized' });
    assert.equal(queryCalls, 1);
    assert.equal(compareCalls, 1);

    mockedCompareResult = true;
  });

  it('returns 500 when password comparison fails', async (t) => {
    mockedCompareError = new Error('Bcrypt error');
    queryCalls = 0;
    compareCalls = 0;

    t.mock.method(console, 'error', () => {});

    const res = createResponse();

    await loginAdmin(
      { body: { name: 'admin', password: 'valid-password' } },
      res
    );

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { error: 'Internal server error' });
    assert.equal(queryCalls, 1);
    assert.equal(compareCalls, 1);

    mockedCompareError = null;
  });

  it('returns 500 when the database query fails', async (t) => {
    mockedQueryError = new Error('Database error');
    queryCalls = 0;

    t.mock.method(console, 'error', () => {});

    const res = createResponse();

    await loginAdmin(
      { body: { name: 'admin', password: 'valid-password' } },
      res
    );

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { error: 'Internal server error' });
    assert.equal(queryCalls, 1);

    mockedQueryError = null;
  });
});
