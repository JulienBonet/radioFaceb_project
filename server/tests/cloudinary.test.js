import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

let mockedDestroyCalls = [];

mock.module('cloudinary', {
  namedExports: {
    v2: {
      config: () => {},
      uploader: {
        destroy: async (publicId) => {
          mockedDestroyCalls.push(publicId);
        },
      },
    },
  },
});

const { deleteFromCloudinary } = await import('../src/utils/cloudinary.js');

describe('cloudinary - deleteFromCloudinary', () => {
  it('does not delete the default mixtape cover', async () => {
    mockedDestroyCalls = [];

    await deleteFromCloudinary({
      filename: 'default-mixtape.jpg',
    });

    assert.deepEqual(mockedDestroyCalls, []);
  });

  it('deletes a custom mixtape cover from Cloudinary', async () => {
    mockedDestroyCalls = [];

    await deleteFromCloudinary({
      filename: 'cover-test.jpg',
    });

    assert.deepEqual(mockedDestroyCalls, ['radio/mixtapes/cover-test']);
  });
});
