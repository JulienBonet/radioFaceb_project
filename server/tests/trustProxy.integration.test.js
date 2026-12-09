import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';

import parseTrustProxy from '../src/utils/parseTrustProxy.js';

const getClientIp = async (trustProxy) => {
  const app = express();

  app.set('trust proxy', parseTrustProxy(trustProxy));

  app.get('/ip', (req, res) => {
    res.json({
      ip: req.ip,
      ips: req.ips,
    });
  });

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  try {
    const { port } = server.address();

    const response = await fetch(`http://127.0.0.1:${port}/ip`, {
      headers: {
        'X-Forwarded-For': '198.51.100.10',
      },
    });

    assert.equal(response.status, 200);

    return response.json();
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
};

describe('Express trust proxy integration', () => {
  it('ignores X-Forwarded-For when trust proxy is false', async () => {
    const result = await getClientIp('false');

    assert.equal(result.ip, '127.0.0.1');
    assert.deepEqual(result.ips, []);
  });

  it('uses X-Forwarded-For when trusting one proxy', async () => {
    const result = await getClientIp('1');

    assert.equal(result.ip, '198.51.100.10');
    assert.deepEqual(result.ips, ['198.51.100.10']);
  });
});
