import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

let mockedMixtapes = [];
let mockedError = false;

mock.module(new URL('../src/model/mixtapeModel.js', import.meta.url).href, {
  namedExports: {
    getAllPublishedMixtapes: async () => {
      if (mockedError) {
        throw new Error('Database query failed');
      }

      return mockedMixtapes;
    },
  },
});

const { getSitemap } = await import('../src/controller/sitemapController.js');

const createResponse = () => ({
  statusCode: 200,
  contentType: null,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  type(value) {
    this.contentType = value;
    return this;
  },
  send(body) {
    this.body = body;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

describe('sitemapController - getSitemap', () => {
  it('returns all static public pages', async () => {
    mockedMixtapes = [];
    mockedError = false;

    const res = createResponse();

    await getSitemap({}, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.contentType, 'application/xml');

    for (const path of [
      '/',
      '/grille',
      '/comment_ecouter',
      '/newsletter',
      '/contact',
      '/historique',
      '/presentation',
      '/mixtapes',
    ]) {
      assert.ok(res.body.includes(`https://radiofaceb.org${path}`));
    }
  });

  it('includes published mixtapes with their id and slug', async () => {
    mockedMixtapes = [
      { id: 12, slug: 'sleepy-night' },
      { id: 15, slug: 'deep-house-session' },
    ];
    mockedError = false;

    const res = createResponse();

    await getSitemap({}, res);

    assert.ok(
      res.body.includes('https://radiofaceb.org/mixtapes/12/sleepy-night')
    );
    assert.ok(
      res.body.includes('https://radiofaceb.org/mixtapes/15/deep-house-session')
    );
  });

  it('URL-encodes special characters in slugs', async () => {
    mockedMixtapes = [{ id: 20, slug: 'rock&roll' }];
    mockedError = false;

    const res = createResponse();

    await getSitemap({}, res);

    assert.ok(
      res.body.includes('https://radiofaceb.org/mixtapes/20/rock%26roll')
    );
  });

  it('returns a valid sitemap when no mixtape is published', async () => {
    mockedMixtapes = [];
    mockedError = false;

    const res = createResponse();

    await getSitemap({}, res);

    assert.equal(res.statusCode, 200);
    assert.ok(res.body.includes('<urlset'));
    assert.ok(res.body.includes('</urlset>'));
  });

  it('returns 500 when the database query fails', async (t) => {
    t.mock.method(console, 'error', () => {});

    mockedError = true;

    const res = createResponse();

    await getSitemap({}, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur génération sitemap',
    });

    mockedError = false;
  });
});
