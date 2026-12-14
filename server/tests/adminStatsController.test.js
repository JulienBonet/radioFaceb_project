import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

let queryCalls = 0;
let mockedQueryError = false;

const mockedStats = [12, 8, 4, 6, 3];

mock.module(new URL('../db/db.js', import.meta.url).href, {
  defaultExport: {
    query: async () => {
      queryCalls++;

      if (mockedQueryError) {
        throw new Error('Database query failed');
      }

      return [[{ total: mockedStats[queryCalls - 1] }]];
    },
  },
});

const { getStats } = await import('../src/controller/adminStatsController.js');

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

describe('adminStatsController - getStats', () => {
  it('returns all dashboard statistics', async () => {
    queryCalls = 0;
    mockedQueryError = false;

    const res = createResponse();

    await getStats({}, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      mixtapes: 12,
      publishedMixtapes: 8,
      draftMixtapes: 4,
      genres: 6,
      users: 3,
    });
    assert.equal(queryCalls, 5);
  });

  it('returns 500 when a database query fails', async (t) => {
    t.mock.method(console, 'error', () => {});

    queryCalls = 0;
    mockedQueryError = true;

    const res = createResponse();

    await getStats({}, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Stats error',
    });
    assert.equal(queryCalls, 1);

    mockedQueryError = false;
  });
});
