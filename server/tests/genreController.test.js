import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

let mockedGenres = [];
let mockedGenre = null;
let mockedExistingGenre = [];
let mockedQueryError = false;
let mockedModelError = false;
let mockedCreatedData = null;
let mockedUpdatedData = null;
let mockedUpdatedId = null;
let mockedDeletedId = null;

mock.module(new URL('../db/db.js', import.meta.url).href, {
  defaultExport: {
    query: async () => {
      if (mockedQueryError) {
        throw new Error('Database query failed');
      }

      return [mockedExistingGenre];
    },
  },
});

mock.module(new URL('../src/model/genreModel.js', import.meta.url).href, {
  namedExports: {
    getAllGenres: async () => {
      if (mockedModelError) throw new Error('Database read failed');
      return mockedGenres;
    },
    getGenreById: async () => {
      if (mockedModelError) throw new Error('Database read failed');
      return mockedGenre;
    },
    createGenre: async (data) => {
      if (mockedModelError) throw new Error('Database create failed');
      mockedCreatedData = data;
      return 1;
    },
    updateGenre: async (id, data) => {
      if (mockedModelError) throw new Error('Database update failed');
      mockedUpdatedId = id;
      mockedUpdatedData = data;
    },
    deleteGenre: async (id) => {
      if (mockedModelError) throw new Error('Database delete failed');
      mockedDeletedId = id;
    },
  },
});

const { getAll, getById, create, update, remove } =
  await import('../src/controller/genreController.js');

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

const validGenre = {
  name: 'Techno',
  color: '#123ABC',
};

describe('genreController - getAll', () => {
  it('returns all genres', async () => {
    mockedGenres = [{ id: 1, ...validGenre }];
    mockedModelError = false;

    const res = createResponse();

    await getAll({}, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, mockedGenres);
  });

  it('returns 500 when the database read fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedModelError = true;

    const res = createResponse();

    await getAll({}, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur récupération genres',
    });

    mockedModelError = false;
  });
});

describe('genreController - getById', () => {
  it('returns the requested genre', async () => {
    mockedGenre = { id: 1, ...validGenre };
    mockedModelError = false;

    const res = createResponse();

    await getById({ params: { id: '1' } }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, mockedGenre);
  });

  it('returns 500 when the database read fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedModelError = true;

    const res = createResponse();

    await getById({ params: { id: '1' } }, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur récupération genre',
    });

    mockedModelError = false;
  });
});

describe('genreController - create', () => {
  it('creates a genre with valid data', async () => {
    mockedExistingGenre = [];
    mockedQueryError = false;
    mockedModelError = false;
    mockedCreatedData = null;

    const res = createResponse();

    await create({ body: validGenre }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { id: 1 });
    assert.deepEqual(mockedCreatedData, validGenre);
  });

  it('rejects invalid genre data', async () => {
    const res = createResponse();

    await create({ body: { name: 'T', color: 'red' } }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, 'Validation error');
  });

  it('rejects an existing genre name', async () => {
    mockedExistingGenre = [{ id: 1 }];

    const res = createResponse();

    await create({ body: validGenre }, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
      error: 'Genre already exists',
    });

    mockedExistingGenre = [];
  });

  it('returns 500 when the database query fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedQueryError = true;

    const res = createResponse();

    await create({ body: validGenre }, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur création genre',
    });

    mockedQueryError = false;
  });
});

describe('genreController - update', () => {
  it('updates a genre with valid partial data', async () => {
    mockedExistingGenre = [];
    mockedQueryError = false;
    mockedModelError = false;
    mockedUpdatedData = null;
    mockedUpdatedId = null;

    const res = createResponse();

    await update({ params: { id: '1' }, body: { name: 'House' } }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: true });
    assert.equal(mockedUpdatedId, '1');
    assert.deepEqual(mockedUpdatedData, { name: 'House' });
  });

  it('rejects an empty update payload', async () => {
    mockedUpdatedData = null;
    mockedUpdatedId = null;

    const res = createResponse();

    await update({ params: { id: '1' }, body: {} }, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
      error: 'Validation error',
      details: {
        formErrors: ['At least one field must be provided'],
        fieldErrors: {},
      },
    });
    assert.equal(mockedUpdatedData, null);
    assert.equal(mockedUpdatedId, null);
  });

  it('rejects invalid update data', async () => {
    const res = createResponse();

    await update({ params: { id: '1' }, body: { color: 'blue' } }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, 'Validation error');
  });

  it('rejects a name already used by another genre', async () => {
    mockedExistingGenre = [{ id: 2 }];

    const res = createResponse();

    await update({ params: { id: '1' }, body: { name: 'House' } }, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
      error: 'Genre already exists',
    });

    mockedExistingGenre = [];
  });

  it('returns 500 when the database query fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedQueryError = true;

    const res = createResponse();

    await update({ params: { id: '1' }, body: { name: 'House' } }, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur update genre',
    });

    mockedQueryError = false;
  });
});

describe('genreController - remove', () => {
  it('deletes the requested genre', async () => {
    mockedModelError = false;
    mockedDeletedId = null;

    const res = createResponse();

    await remove({ params: { id: '1' } }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: true });
    assert.equal(mockedDeletedId, '1');
  });

  it('returns 500 when the database delete fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedModelError = true;

    const res = createResponse();

    await remove({ params: { id: '1' } }, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur suppression genre',
    });

    mockedModelError = false;
  });
});
