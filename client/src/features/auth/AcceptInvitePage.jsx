import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import FormField from '../../components/FormField.jsx';
import Input from '../../components/Input.jsx';
import { apiClient } from '../../services/apiClient.js';

export default function AcceptInvitePage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiClient.post('/auth/accept-invite', { token, password });
      setSuccess(true);
    } catch (caught) {
      setError(caught.message || 'This invitation is invalid or has expired.');
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <main className="mx-auto max-w-md p-6">
        <Alert status="success">
          Your account is ready. You can now sign in.
        </Alert>
        <a
          className="mt-5 inline-flex text-primary-700 underline"
          href="/login"
        >
          Go to login
        </a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <section className="rounded-card border border-neutral-200 bg-white p-6">
        <h1 className="text-2xl font-semibold text-primary-900">
          Accept your invitation
        </h1>
        {error && (
          <Alert className="mt-5" status="error">
            {error}
          </Alert>
        )}
        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <FormField id="invite-password" label="Create a password">
            <Input
              autoComplete="new-password"
              minLength={12}
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </FormField>
          <Button loading={submitting} type="submit">
            Activate account
          </Button>
        </form>
      </section>
    </main>
  );
}
