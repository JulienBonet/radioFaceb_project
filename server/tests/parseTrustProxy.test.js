import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import parseTrustProxy from '../src/utils/parseTrustProxy.js';

describe('parseTrustProxy', () => {
  it('returns false for empty values', () => {
    assert.equal(parseTrustProxy(undefined), false);
    assert.equal(parseTrustProxy(''), false);
    assert.equal(parseTrustProxy('   '), false);
  });

  it('converts false and rejects true', () => {
    assert.equal(parseTrustProxy('false'), false);
    assert.equal(parseTrustProxy('FALSE'), false);

    assert.throws(() => parseTrustProxy('true'), /not allowed/);
    assert.throws(() => parseTrustProxy('TRUE'), /not allowed/);
  });

  it('converts numeric strings into numbers', () => {
    assert.equal(parseTrustProxy('0'), 0);
    assert.equal(parseTrustProxy('1'), 1);
    assert.equal(parseTrustProxy('2'), 2);
    assert.equal(parseTrustProxy(' 3 '), 3);
  });

  it('preserves IP addresses and Express keywords', () => {
    assert.equal(parseTrustProxy('172.23.0.5'), '172.23.0.5');
    assert.equal(parseTrustProxy('172.23.0.0/24'), '172.23.0.0/24');
    assert.equal(parseTrustProxy('loopback'), 'loopback');
    assert.equal(parseTrustProxy('uniquelocal'), 'uniquelocal');
  });

  it('rejects unsafe integers', () => {
    assert.throws(
      () => parseTrustProxy('999999999999999999999'),
      /safe integer/
    );
  });
});
