import { useState } from 'react';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import FormField from '../../components/FormField.jsx';
import Input from '../../components/Input.jsx';
import { apiClient } from '../../services/apiClient.js';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/auth/forgot-password', { email: email.trim() });
    } finally {
      setSubmitting(false);
      setSent(true);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-10">
      <section className="w-full rounded-card border border-neutral-200 bg-white p-6">
        <h1 className="text-3xl font-semibold text-primary-900">
          Forgot password
        </h1>
        {sent ? (
          <Alert className="mt-5" status="success">
            If an account matches that email, a password reset link has been
            sent.
          </Alert>
        ) : (
          <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
            <FormField id="forgot-email" label="Email">
              <Input
                autoComplete="email"
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </FormField>
            <Button loading={submitting} loadingLabel="Sending" type="submit">
              Send reset link
            </Button>
          </form>
        )}
        <a
          className="mt-5 inline-flex text-sm font-medium text-primary-700 underline-offset-4 hover:underline"
          href="/login"
        >
          Back to login
        </a>
      </section>
    </main>
  );
}
