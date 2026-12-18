import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SupabaseConfigError,
  parseSupabaseConfig,
} from '../../src/config/supabase.js';

const valid = {
  SUPABASE_URL: 'https://project-ref.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
  SUPABASE_SECRET_KEY: 'sb_secret_test',
};

test('accepts the new Supabase key types', () => {
  const config = parseSupabaseConfig(valid);
  assert.equal(config.url, valid.SUPABASE_URL);
  assert.equal(config.publishableKey, valid.SUPABASE_PUBLISHABLE_KEY);
  assert.equal(config.secretKey, valid.SUPABASE_SECRET_KEY);
  assert.throws(() => {
    config.url = 'https://other.example';
  }, TypeError);
});

test('reports every missing Supabase setting', () => {
  assert.throws(
    () => parseSupabaseConfig({}),
    (error) =>
      error instanceof SupabaseConfigError &&
      error.problems.length === 3 &&
      error.problems.every((problem) => /required/.test(problem)),
  );
});

test('rejects invalid URLs and legacy key prefixes', () => {
  assert.throws(
    () =>
      parseSupabaseConfig({
        ...valid,
        SUPABASE_URL: 'http://project-ref.supabase.co',
        SUPABASE_PUBLISHABLE_KEY: 'anon-test',
        SUPABASE_SECRET_KEY: 'service_role-test',
      }),
    (error) =>
      error instanceof SupabaseConfigError && error.problems.length === 3,
  );
});
