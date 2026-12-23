import { useMemo, useState } from 'react';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import FormField from '../../components/FormField.jsx';
import Input from '../../components/Input.jsx';
import { apiClient } from '../../services/apiClient.js';

export default function ResetPasswordPage() {
  const accessToken = useMemo(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    return (
      hash.get('access_token') ||
      new URLSearchParams(window.location.search).get('token')
    );
  }, []);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/auth/reset-password', {
        accessToken,
        password,
      });
      setSuccess(true);
    } catch (caught) {
      setError(caught.message || 'This reset link is invalid or has expired.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!accessToken) {
    return (
      <main className="mx-auto max-w-md p-6">
        <Alert status="error">
          This reset link is invalid or incomplete. Request a new reset link.
        </Alert>
      </main>
    );
  }

  if (success) {
    return (
      <main className="mx-auto max-w-md p-6">
        <Alert status="success">
          Password updated. All existing sessions have been revoked.
        </Alert>
        <a
          className="mt-5 inline-flex text-primary-700 underline"
          href="/login"
        >
          Sign in again
        </a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <section className="rounded-card border border-neutral-200 bg-white p-6">
        <h1 className="text-2xl font-semibold text-primary-900">
          Reset password
        </h1>
        {error && (
          <Alert className="mt-5" status="error">
            {error}
          </Alert>
        )}
        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <FormField id="reset-password" label="New password">
            <Input
              autoComplete="new-password"
              minLength={12}
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </FormField>
          <FormField id="reset-confirm" label="Confirm password">
            <Input
              autoComplete="new-password"
              minLength={12}
              required
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </FormField>
          <Button loading={submitting} type="submit">
            Update password
          </Button>
        </form>
      </section>
    </main>
  );
}
