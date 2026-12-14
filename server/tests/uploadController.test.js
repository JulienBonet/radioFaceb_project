import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

let mockedUploadResult = { filename: 'cover-test.webp' };
let mockedUploadBuffer = null;
let mockedUploadError = false;
let mockedUploadCalls = 0;

mock.module(new URL('../src/utils/cloudinary.js', import.meta.url).href, {
  namedExports: {
    uploadBufferToCloudinary: async ({ buffer }) => {
      mockedUploadCalls++;
      mockedUploadBuffer = buffer;

      if (mockedUploadError) {
        throw new Error('Cloudinary upload failed');
      }

      return mockedUploadResult;
    },
  },
});

const { uploadMixtapeCover } =
  await import('../src/controller/uploadController.js');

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

describe('uploadController - uploadMixtapeCover', () => {
  it('rejects a request without a file', async () => {
    mockedUploadCalls = 0;

    const res = createResponse();

    await uploadMixtapeCover({ file: undefined }, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
      error: 'Aucun fichier envoyé',
    });
    assert.equal(mockedUploadCalls, 0);
  });

  it('uploads the file buffer to Cloudinary', async () => {
    const buffer = Buffer.from('fake image content');

    mockedUploadError = false;
    mockedUploadResult = { filename: 'cover-test.webp' };
    mockedUploadBuffer = null;
    mockedUploadCalls = 0;

    const res = createResponse();

    await uploadMixtapeCover({ file: { buffer } }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      filename: 'cover-test.webp',
    });
    assert.equal(mockedUploadCalls, 1);
    assert.equal(mockedUploadBuffer, buffer);
  });

  it('returns 500 when Cloudinary upload fails', async (t) => {
    t.mock.method(console, 'error', () => {});

    mockedUploadError = true;
    mockedUploadCalls = 0;

    const res = createResponse();

    await uploadMixtapeCover(
      { file: { buffer: Buffer.from('fake image content') } },
      res
    );

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      error: 'Erreur upload image',
    });
    assert.equal(mockedUploadCalls, 1);

    mockedUploadError = false;
  });
});
