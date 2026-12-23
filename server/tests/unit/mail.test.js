import assert from 'node:assert/strict';
import test from 'node:test';
import { parseMailConfig } from '../../src/services/mail.js';

test('parseMailConfig accepts Mailtrap-style SMTP settings', () => {
  const config = parseMailConfig({
    SMTP_HOST: 'sandbox.smtp.mailtrap.io',
    SMTP_PORT: '587',
    SMTP_USER: 'smtp-user',
    SMTP_PASS: 'smtp-pass',
    MAIL_FROM: 'URJAVYA POWER <no-reply@example.com>',
  });

  assert.equal(config.host, 'sandbox.smtp.mailtrap.io');
  assert.equal(config.port, 587);
  assert.equal(config.secure, false);
  assert.equal(config.auth.user, 'smtp-user');
  assert.equal(config.auth.pass, 'smtp-pass');
});

test('parseMailConfig fails closed for incomplete SMTP settings', () => {
  assert.throws(
    () =>
      parseMailConfig({
        SMTP_HOST: '',
        SMTP_PORT: '',
        SMTP_USER: '',
        SMTP_PASS: '',
        MAIL_FROM: '',
      }),
    /Invalid SMTP configuration/,
  );
});
