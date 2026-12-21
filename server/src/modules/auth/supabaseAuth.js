import { createSupabaseClients } from '../../config/supabase.js';

export function createSupabaseAuth(env = process.env) {
  const clients = createSupabaseClients(env);
  const updateUserById = async (id, attributes) => {
    const { data, error } = await clients.secret.auth.admin.updateUserById(
      id,
      attributes,
    );
    if (error) throw error;
    if (!data.user) throw new Error('Supabase did not return the updated user');
    return data.user;
  };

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
    async createUser({ email, password, emailConfirmed = true }) {
      const { data, error } = await clients.secret.auth.admin.createUser({
        email,
        password,
        email_confirm: emailConfirmed,
      });
      if (error) throw error;
      if (!data.user)
        throw new Error('Supabase did not return the created user');
      return data.user;
    },
    async deleteUser(id) {
      const { error } = await clients.secret.auth.admin.deleteUser(id);
      if (error) throw error;
    },
    updateUserById,
    async banUser(id) {
      await updateUserById(id, { ban_duration: '876000h' });
    },
    async unbanUser(id) {
      await updateUserById(id, { ban_duration: 'none' });
    },
    async generateRecoveryLink({ email, redirectTo }) {
      const { data, error } = await clients.secret.auth.admin.generateLink({
        type: 'recovery',
        email,
        options: { redirectTo },
      });
      if (error) throw error;
      const actionLink = data.properties?.action_link;
      if (typeof actionLink !== 'string') {
        throw new Error('Supabase did not return a recovery link');
      }
      return actionLink;
    },
    async sendPasswordRecovery({ email, redirectTo }) {
      const { error } = await clients.publishable.auth.resetPasswordForEmail(
        email,
        { redirectTo },
      );
      if (error) throw error;
    },
    async getUser(accessToken) {
      const { data, error } =
        await clients.publishable.auth.getUser(accessToken);
      if (error) throw error;
      if (!data.user)
        throw new Error('Supabase did not return the recovery user');
      return data.user;
    },
  });
}
