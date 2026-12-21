import nodemailer from 'nodemailer';

export function parseMailConfig(env = process.env) {
  const host = env.SMTP_HOST?.trim();
  const port = Number(env.SMTP_PORT);
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS?.trim();
  const from = env.MAIL_FROM?.trim();
  const problems = [];

  if (!host) problems.push('SMTP_HOST is required');
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    problems.push('SMTP_PORT must be a valid port');
  }
  if (!user) problems.push('SMTP_USER is required');
  if (!pass) problems.push('SMTP_PASS is required');
  if (!from) problems.push('MAIL_FROM is required');

  if (problems.length > 0) {
    const error = new Error(
      `Invalid SMTP configuration:\n- ${problems.join('\n- ')}`,
    );
    error.problems = problems;
    throw error;
  }

  return Object.freeze({
    host,
    port,
    secure: port === 465,
    auth: Object.freeze({ user, pass }),
    from,
  });
}

export function createMailService(env = process.env) {
  const config = parseMailConfig(env);
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
  });

  return Object.freeze({
    async verify() {
      return transporter.verify();
    },
    async send({ to, subject, text, html }) {
      if (
        typeof to !== 'string' ||
        typeof subject !== 'string' ||
        (typeof text !== 'string' && typeof html !== 'string')
      ) {
        throw new TypeError('Mail recipient, subject and body are required');
      }
      return transporter.sendMail({
        from: config.from,
        to,
        subject,
        text,
        html,
      });
    },
  });
}
