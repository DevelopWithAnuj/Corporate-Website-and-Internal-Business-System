import { createSupabaseClients } from '../../config/supabase.js';

export function createSupabaseAuth(env = process.env) {
  const clients = createSupabaseClients(env);

  return Object.freeze({
    async signIn(email, password) {
      const { data, error } = await clients.publishable.auth.signInWithPassword(
        {
          email,
          password,
        },
      );
      if (error) return { user: undefined, error };
      return { user: data.user, error: undefined };
    },
  });
}
