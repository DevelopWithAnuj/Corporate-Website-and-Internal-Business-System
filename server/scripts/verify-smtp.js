import 'dotenv/config';
import { createMailService } from '../src/services/mail.js';

try {
  const mail = createMailService();
  await mail.verify();
  console.log('SMTP verification passed');
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
