import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

// Simuler les dépendances avant de charger le contrôleur
let mockedExistingTitle = [];
let mockedExistingSlug = [];

mock.module(new URL('../db/db.js', import.meta.url).href, {
  defaultExport: {
    query: async (sql) => {
      if (sql.includes('WHERE title =')) {
        return [mockedExistingTitle];
      }

      if (sql.includes('WHERE slug =')) {
        return [mockedExistingSlug];
      }

      return [[]];
    },
  },
});

let mockedCover = null;
let mockedPlayer = null;
let updateMixtapeCalls = 0;
let mockedUpdateAffectedRows = 1;
let mockedUpdateError = false;
let mockedUpdateDuplicateError = false;
let mockedDeleteAffectedRows = 1;
let mockedDeleteError = false;
let mockedRemoveOperations = [];
let mockedCloudinaryError = false;
let mockedUpdateOperations = [];
let mockedUpdateData = null;
let mockedCreateData = null;
let mockedCreateError = false;
let mockedCreateDbError = false;
let mockedGetAllError = false;
let mockedGetAllPublishedError = false;
let mockedMixtapeById = null;
let mockedGetByIdError = false;

mock.module(new URL('../src/model/mixtapeModel.js', import.meta.url).href, {
  namedExports: {
    getAllMixtapes: async () => {
      if (mockedGetAllError) {
        throw new Error('Database query failed');
      }

      return [];
    },

    getAllPublishedMixtapes: async () => {
      if (mockedGetAllPublishedError) {
        throw new Error('Database query failed');
      }

      return [];
    },

    getMixtapeById: async () => {
      if (mockedGetByIdError) {
        throw new Error('Database query failed');
      }

      return mockedMixtapeById;
    },

    getMixtapeCoverById: async () => mockedCover,

    getMixtapePlayerById: async () => mockedPlayer,

    updateMixtape: async (id, data) => {
      mockedUpdateOperations.push('sql');
      mockedUpdateData = data;
      updateMixtapeCalls++;

      if (mockedUpdateDuplicateError) {
        throw Object.assign(new Error('Duplicate entry'), {
          code: 'ER_DUP_ENTRY',
        });
      }

      if (mockedUpdateError) {
        throw new Error('Database update failed');
      }

      return mockedUpdateAffectedRows;
    },

    createMixtape: async (data) => {
      mockedCreateData = data;

      if (mockedCreateError) {
        throw Object.assign(new Error('Duplicate entry'), {
          code: 'ER_DUP_ENTRY',
        });
      }

      if (mockedCreateDbError) {
        throw new Error('Database create failed');
      }

      return 1;
    },

    deleteMixtape: async () => {
      mockedRemoveOperations.push('sql');

      if (mockedDeleteError) {
        throw new Error('Database delete failed');
      }

      return mockedDeleteAffectedRows;
    },
  },
});

mock.module(new URL('../src/utils/cloudinary.js', import.meta.url).href, {
  namedExports: {
    deleteFromCloudinary: async () => {
      mockedRemoveOperations.push('cloudinary');
      mockedUpdateOperations.push('cloudinary');

      if (mockedCloudinaryError) {
        throw new Error('Cloudinary deletion failed');
      }
    },
  },
});

// Import dynamique après l'installation des mocks
const { getAll, getAllPublished, getById, create, update, remove } =
  await import('../src/controller/mixtapeController.js');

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

describe('mixtapeController - getAll', () => {
  it('returns all mixtapes', async () => {
    mockedGetAllError = false;

    const res = createResponse();

    await getAll({}, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, []);
  });

  it('returns 500 when the database query fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedGetAllError = true;

    const res = createResponse();

    await getAll({}, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      message: 'Erreur récupération mixtapes',
    });

    mockedGetAllError = false;
  });
});

describe('mixtapeController - getAllPublished', () => {
  it('returns all published mixtapes', async () => {
    mockedGetAllPublishedError = false;

    const res = createResponse();

    await getAllPublished({}, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, []);
  });

  it('returns 500 when the database query fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedGetAllPublishedError = true;

    const res = createResponse();

    await getAllPublished({}, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      message: 'Erreur récupération mixtapes publiées',
    });

    mockedGetAllPublishedError = false;
  });
});

describe('mixtapeController - getById', () => {
  it('returns 404 when the mixtape does not exist', async () => {
    mockedMixtapeById = null;

    const req = { params: { id: '999' } };
    const res = createResponse();

    await getById(req, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, {
      message: 'Mixtape not found',
    });
  });

  it('returns 403 when an unpublished mixtape is requested by a non-admin', async () => {
    mockedMixtapeById = { id: 1, is_published: false };

    const req = { params: { id: '1' } };
    const res = createResponse();

    await getById(req, res);

    assert.equal(res.statusCode, 403);
    assert.deepEqual(res.body, {
      message: 'Forbidden',
    });
  });

  it('returns a published mixtape', async () => {
    mockedMixtapeById = { id: 1, is_published: true };

    const req = { params: { id: '1' } };
    const res = createResponse();

    await getById(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, mockedMixtapeById);
  });

  it('allows an admin to access an unpublished mixtape', async () => {
    mockedMixtapeById = { id: 1, is_published: false };

    const req = {
      params: { id: '1' },
      user: { is_admin: true },
    };
    const res = createResponse();

    await getById(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, mockedMixtapeById);
  });

  it('returns 500 when the database query fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedGetByIdError = true;

    const req = { params: { id: '1' } };
    const res = createResponse();

    await getById(req, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      message: 'Erreur récupération mixtape',
    });

    mockedGetByIdError = false;
  });
});

describe('mixtapeController - create', () => {
  it('sanitizes presentation and tracklist before creating the database record', async () => {
    mockedCreateData = null;
    mockedExistingTitle = [];
    mockedExistingSlug = [];

    const req = {
      body: {
        title: 'Test mixtape',
        embed_ref: 'artist/valid-mix',
        platform: 'mixcloud',
        genre_id: 1,
        presentation:
          '<p onclick="alert(1)">Safe text</p><script>alert(1)</script>',
        tracklist: '<a href="javascript:alert(1)">Track</a>',
      },
    };

    const res = createResponse();

    await create(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { id: 1 });
    assert.equal(mockedCreateData.presentation, '<p>Safe text</p>');
    assert.equal(
      mockedCreateData.tracklist,
      '<a target="_blank" rel="noopener noreferrer">Track</a>'
    );
  });

  it('returns 409 when the database rejects a duplicate title or slug', async () => {
    mockedExistingTitle = [];
    mockedExistingSlug = [];
    mockedCreateError = true;

    const req = {
      body: {
        title: 'Concurrent mixtape',
        embed_ref: 'artist/valid-mix',
        platform: 'mixcloud',
        genre_id: 1,
      },
    };

    const res = createResponse();

    await create(req, res);

    assert.equal(res.statusCode, 409);
    assert.deepEqual(res.body, {
      error: 'Title or slug already exists',
    });

    mockedCreateError = false;
  });

  it('returns 400 when the input data is invalid', async () => {
    mockedCreateData = null;

    const req = {
      body: {
        title: 'A',
        embed_ref: 'invalid-format',
        platform: 'mixcloud',
        genre_id: 1,
      },
    };

    const res = createResponse();

    await create(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(mockedCreateData, null);
  });

  it('returns 400 when the title already exists', async () => {
    mockedExistingTitle = [{ id: 1 }];
    mockedExistingSlug = [];

    const req = {
      body: {
        title: 'Existing mixtape',
        embed_ref: 'artist/valid-mix',
        platform: 'mixcloud',
        genre_id: 1,
      },
    };

    const res = createResponse();

    await create(req, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { error: 'Title already exists' });

    mockedExistingTitle = [];
  });

  it('returns 400 when the generated slug already exists', async () => {
    mockedExistingTitle = [];
    mockedExistingSlug = [{ id: 2 }];

    const req = {
      body: {
        title: 'Existing mixtape',
        embed_ref: 'artist/valid-mix',
        platform: 'mixcloud',
        genre_id: 1,
      },
    };

    const res = createResponse();

    await create(req, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { error: 'Slug already exists' });

    mockedExistingSlug = [];
  });

  it('returns 500 when the database creation fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedExistingTitle = [];
    mockedExistingSlug = [];
    mockedCreateError = false;
    mockedCreateDbError = true;

    const req = {
      body: {
        title: 'Database error mixtape',
        embed_ref: 'artist/valid-mix',
        platform: 'mixcloud',
        genre_id: 1,
      },
    };

    const res = createResponse();

    await create(req, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { error: 'Erreur création mixtape' });

    mockedCreateDbError = false;
  });
});

describe('mixtapeController - update', () => {
  it('returns 404 when the mixtape does not exist', async () => {
    const req = {
      params: { id: '999' },
      body: { title: 'Updated title' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, {
      error: 'Mixtape not found',
    });
  });

  it('returns 404 when the player data does not exist', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedPlayer = null;
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { embed_ref: 'artist/valid-mix' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, {
      error: 'Mixtape not found',
    });
    assert.equal(updateMixtapeCalls, 0);
  });

  it('rejects an empty update without updating the database', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedPlayer = {
      platform: 'mixcloud',
      embed_ref: 'artist/valid-mix',
    };
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: {},
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(updateMixtapeCalls, 0);
  });

  it('rejects an invalid embed_ref without updating the database', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedPlayer = {
      platform: 'mixcloud',
      embed_ref: 'artist/valid-mix',
    };
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { embed_ref: 'invalid-format' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(updateMixtapeCalls, 0);
  });

  it('rejects an invalid platform change with the existing embed_ref', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedPlayer = {
      platform: 'hearthis',
      embed_ref: '12345',
    };
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { platform: 'mixcloud' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 400);
    assert.equal(updateMixtapeCalls, 0);
  });

  it('accepts a valid platform and embed_ref update together', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedPlayer = {
      platform: 'hearthis',
      embed_ref: '12345',
    };
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: {
        platform: 'mixcloud',
        embed_ref: 'artist/valid-mix',
      },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(updateMixtapeCalls, 1);
    assert.deepEqual(res.body, { success: true });
  });

  it('sanitizes presentation and tracklist before updating the database', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedPlayer = null;
    mockedUpdateData = null;
    mockedUpdateOperations = [];

    const req = {
      params: { id: '1' },
      body: {
        presentation:
          '<p onclick="alert(1)">Safe text</p><script>alert(1)</script>',
        tracklist: '<a href="javascript:alert(1)">Track</a>',
      },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(mockedUpdateData.presentation, '<p>Safe text</p>');
    assert.equal(
      mockedUpdateData.tracklist,
      '<a target="_blank" rel="noopener noreferrer">Track</a>'
    );
  });

  it('returns success when the update does not change any database values', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedUpdateAffectedRows = 0;
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { title: 'Existing title' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(updateMixtapeCalls, 1);
    assert.deepEqual(res.body, { success: true });
  });

  it('returns success when Cloudinary deletion fails after updating the cover', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedCover = { cover: 'old-cover.jpg' };
    mockedUpdateAffectedRows = 1;
    mockedCloudinaryError = true;
    mockedUpdateOperations = [];
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { cover: 'new-cover.jpg' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: true });
    assert.equal(updateMixtapeCalls, 1);
    assert.deepEqual(mockedUpdateOperations, ['sql', 'cloudinary']);

    mockedCloudinaryError = false;
  });

  it('rejects an update when the title already exists', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedExistingTitle = [{ id: 2 }];
    mockedExistingSlug = [];
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { title: 'Existing title' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 409);
    assert.deepEqual(res.body, {
      error: 'Title already exists',
    });
    assert.equal(updateMixtapeCalls, 0);

    mockedExistingTitle = [];
  });

  it('rejects an update when the generated slug already exists', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedExistingTitle = [];
    mockedExistingSlug = [{ id: 2 }];
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { title: 'Existing title' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 409);
    assert.deepEqual(res.body, {
      error: 'Slug already exists',
    });
    assert.equal(updateMixtapeCalls, 0);

    mockedExistingSlug = [];
  });

  it('returns 409 when the database rejects a duplicate title or slug', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedUpdateDuplicateError = true;
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { presentation: 'Updated presentation' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 409);
    assert.deepEqual(res.body, {
      error: 'Title or slug already exists',
    });
    assert.equal(updateMixtapeCalls, 1);

    mockedUpdateDuplicateError = false;
  });

  it('returns 500 when the database update fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedCover = { cover: 'cover.jpg' };
    mockedUpdateError = true;
    mockedUpdateOperations = [];
    updateMixtapeCalls = 0;

    const req = {
      params: { id: '1' },
      body: { presentation: 'Updated presentation' },
    };

    const res = createResponse();

    await update(req, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur update mixtape',
    });
    assert.equal(updateMixtapeCalls, 1);
    assert.deepEqual(mockedUpdateOperations, ['sql']);

    mockedUpdateError = false;
  });
});

describe('mixtapeController - remove', () => {
  it('returns 500 when the database delete fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedCover = { cover: 'cover.jpg' };
    mockedDeleteError = true;
    mockedRemoveOperations = [];

    const req = {
      params: { id: '1' },
    };

    const res = createResponse();

    await remove(req, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur suppression mixtape',
    });
    assert.deepEqual(mockedRemoveOperations, ['sql']);

    mockedDeleteError = false;
  });

  it('returns 404 when the mixtape does not exist', async () => {
    mockedCover = null;

    const req = {
      params: { id: '999' },
    };

    const res = createResponse();

    await remove(req, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, {
      error: 'Mixtape not found',
    });
  });

  it('returns 404 when the database deletes no rows', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedDeleteAffectedRows = 0;

    const req = {
      params: { id: '1' },
    };

    const res = createResponse();

    await remove(req, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, {
      error: 'Mixtape not found',
    });
  });

  it('deletes the database record before deleting the Cloudinary cover', async () => {
    mockedCover = { cover: 'cover.jpg' };
    mockedDeleteAffectedRows = 1;
    mockedRemoveOperations = [];

    const req = {
      params: { id: '1' },
    };

    const res = createResponse();

    await remove(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: true });
    assert.deepEqual(mockedRemoveOperations, ['sql', 'cloudinary']);
  });

  it('returns success when Cloudinary deletion fails', async (t) => {
    t.mock.method(console, 'error', () => {});
    mockedCover = { cover: 'cover.jpg' };
    mockedDeleteAffectedRows = 1;
    mockedCloudinaryError = true;
    mockedRemoveOperations = [];

    const req = {
      params: { id: '1' },
    };

    const res = createResponse();

    await remove(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: true });
    assert.deepEqual(mockedRemoveOperations, ['sql', 'cloudinary']);

    mockedCloudinaryError = false;
  });
});
