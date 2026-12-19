import { PrismaClient } from '@prisma/client';
import config from '../config/index.js';

function getPrismaUrl() {
  const url = new URL(config.db.url);
  if (config.db.ssl && !url.searchParams.has('sslmode')) {
    url.searchParams.set('sslmode', 'require');
  }
  return url.toString();
}

const db = new PrismaClient({
  datasources: {
    db: {
      url: getPrismaUrl(),
    },
  },
});

export default db;
