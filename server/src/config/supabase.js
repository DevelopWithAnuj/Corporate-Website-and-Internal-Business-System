import { createClient } from '@supabase/supabase-js';

export class SupabaseConfigError extends Error {
  constructor(problems) {
    super(`Invalid Supabase configuration:\n- ${problems.join('\n- ')}`);
    this.name = 'SupabaseConfigError';
    this.problems = problems;
  }
}

function requireKey(env, name, prefix, problems) {
  const value = env[name];
  if (!value || !value.trim()) {
    problems.push(`${name} is required`);
    return undefined;
  }
  if (!value.trim().startsWith(prefix)) {
    problems.push(`${name} must start with ${prefix}`);
    return undefined;
  }
  return value.trim();
}

export function parseSupabaseConfig(env = process.env) {
  const problems = [];
  const url = env.SUPABASE_URL;
  if (!url || !url.trim()) {
    problems.push('SUPABASE_URL is required');
  } else {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' || parsed.origin !== url.trim()) {
        problems.push('SUPABASE_URL must be an HTTPS URL without a path');
      }
    } catch {
      problems.push('SUPABASE_URL must be a valid HTTPS URL');
    }
  }

  const publishableKey = requireKey(
    env,
    'SUPABASE_PUBLISHABLE_KEY',
    'sb_publishable_',
    problems,
  );
  const secretKey = requireKey(
    env,
    'SUPABASE_SECRET_KEY',
    'sb_secret_',
    problems,
  );

  if (problems.length > 0) throw new SupabaseConfigError(problems);

  return Object.freeze({
    url: url.trim(),
    publishableKey,
    secretKey,
  });
}

export function createSupabaseClients(env = process.env) {
  const config = parseSupabaseConfig(env);
  const commonOptions = {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  };

  return Object.freeze({
    publishable: createClient(config.url, config.publishableKey, commonOptions),
    secret: createClient(config.url, config.secretKey, commonOptions),
  });
}
