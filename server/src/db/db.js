import knex from 'knex';
import config from '../config/index.js';

const db = knex({
  client: 'pg',
  connection: {
    connectionString: config.db.url,
    ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
  },
});

export default db;
