import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { sanitizeMixtapeHtml } from '../src/utils/sanitizeHtml.js';

describe('sanitizeMixtapeHtml', () => {
  it('preserves supported Tiptap formatting', () => {
    const input =
      '<h2>Title</h2><p><strong>Bold</strong> <em>Italic</em></p>' +
      '<ul><li>Item</li></ul><blockquote>Quote</blockquote>';

    assert.equal(sanitizeMixtapeHtml(input), input);
  });

  it('removes scripts and event handler attributes', () => {
    const input =
      '<p onclick="alert(1)">Text</p>' + '<script>alert("xss")</script>';

    assert.equal(sanitizeMixtapeHtml(input), '<p>Text</p>');
  });

  it('removes javascript URLs from links', () => {
    const input = '<a href="javascript:alert(1)">Click</a>';

    assert.equal(
      sanitizeMixtapeHtml(input),
      '<a target="_blank" rel="noopener noreferrer">Click</a>'
    );
  });

  it('removes unsupported elements', () => {
    const input =
      '<p>Before</p><iframe src="https://example.com"></iframe>' +
      '<img src="https://example.com/image.png"><p>After</p>';

    assert.equal(sanitizeMixtapeHtml(input), '<p>Before</p><p>After</p>');
  });

  it('adds safe attributes to allowed links', () => {
    const input = '<a href="https://example.com">Example</a>';

    assert.equal(
      sanitizeMixtapeHtml(input),
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Example</a>'
    );
  });

  it('preserves null and undefined values', () => {
    assert.equal(sanitizeMixtapeHtml(null), null);
    assert.equal(sanitizeMixtapeHtml(undefined), undefined);
  });
});
