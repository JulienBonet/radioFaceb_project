import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';

let sendMailCalls = [];
let mockedSendMailError = false;

mock.module(new URL('../src/utils/mailer.js', import.meta.url).href, {
  defaultExport: {
    sendMail: async (options) => {
      sendMailCalls.push(options);

      if (mockedSendMailError) {
        throw new Error('SMTP error');
      }

      return { messageId: 'test-message-id' };
    },
  },
});

mock.module('express-rate-limit', {
  defaultExport: () => (req, res, next) => next(),
});

const contactRoute = (await import('../src/routes/contactRoute.js')).default;

const createTestServer = async () => {
  const app = express();

  app.use(express.json());
  app.use('/contact', contactRoute);

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const { port } = server.address();

  return {
    server,
    url: `http://127.0.0.1:${port}/contact`,
  };
};

const closeServer = (server) =>
  new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

const postContact = (url, body) =>
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

describe('contactRoute - POST /contact', () => {
  it('rejects honeypot submissions', async () => {
    sendMailCalls = [];

    const { server, url } = await createTestServer();

    try {
      const response = await postContact(url, {
        name: 'Test',
        email: 'test@example.com',
        message: 'Hello',
        website: 'https://spam.example',
      });

      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        error: 'Spam détecté',
      });
      assert.equal(sendMailCalls.length, 0);
    } finally {
      await closeServer(server);
    }
  });

  it('rejects missing required fields', async () => {
    sendMailCalls = [];

    const { server, url } = await createTestServer();

    try {
      const response = await postContact(url, {
        name: 'Test',
        email: 'test@example.com',
      });

      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        error: 'Tous les champs sont requis',
      });
      assert.equal(sendMailCalls.length, 0);
    } finally {
      await closeServer(server);
    }
  });

  it('rejects invalid email addresses', async () => {
    sendMailCalls = [];

    const { server, url } = await createTestServer();

    try {
      const response = await postContact(url, {
        name: 'Test',
        email: 'invalid-email',
        message: 'Hello',
      });

      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        error: 'Email invalide',
      });
      assert.equal(sendMailCalls.length, 0);
    } finally {
      await closeServer(server);
    }
  });

  it('rejects messages longer than 5000 characters', async () => {
    sendMailCalls = [];

    const { server, url } = await createTestServer();

    try {
      const response = await postContact(url, {
        name: 'Test',
        email: 'test@example.com',
        message: 'a'.repeat(5001),
      });

      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        error: 'Message trop long',
      });
      assert.equal(sendMailCalls.length, 0);
    } finally {
      await closeServer(server);
    }
  });

  it('sends an email with trimmed contact details', async () => {
    sendMailCalls = [];
    mockedSendMailError = false;
    process.env.MAIL_USER = 'contact@example.com';

    const { server, url } = await createTestServer();

    try {
      const response = await postContact(url, {
        name: '  Test User  ',
        email: '  test@example.com  ',
        message: '  Hello Radio Face B  ',
      });

      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), {
        success: true,
      });
      assert.equal(sendMailCalls.length, 1);
      assert.equal(sendMailCalls[0].from, 'contact@example.com');
      assert.equal(sendMailCalls[0].to, 'contact@example.com');
      assert.equal(sendMailCalls[0].subject, 'Contact RadioFaceB - Test User');
      assert.equal(sendMailCalls[0].replyTo, 'test@example.com');
      assert.match(sendMailCalls[0].text, /Hello Radio Face B/);
    } finally {
      await closeServer(server);
    }
  });

  it('returns 500 when sending the email fails', async (t) => {
    t.mock.method(console, 'error', () => {});

    sendMailCalls = [];
    mockedSendMailError = true;

    const { server, url } = await createTestServer();

    try {
      const response = await postContact(url, {
        name: 'Test',
        email: 'test@example.com',
        message: 'Hello',
      });

      assert.equal(response.status, 500);
      assert.deepEqual(await response.json(), {
        error: 'Erreur serveur',
      });
      assert.equal(sendMailCalls.length, 1);
    } finally {
      mockedSendMailError = false;
      await closeServer(server);
    }
  });
});
