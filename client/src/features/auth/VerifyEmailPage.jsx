import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import { apiClient } from '../../services/apiClient.js';

export default function VerifyEmailPage() {
  const [token] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)).get('token') || '',
  );
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    }
  }, []);

  async function handleVerify() {
    setError('');
    setSubmitting(true);
    try {
      await apiClient.post('/auth/verify-email', { token });
      setVerified(true);
    } catch (caught) {
      setError(
        caught.message || 'This verification link is invalid or expired.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-10">
      <section className="w-full max-w-md rounded-card border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold text-primary-900">
          {verified ? 'Email verified' : 'Verify your email'}
        </h1>
        {verified ? (
          <>
            <Alert className="mt-5" status="success">
              Your customer account is active. You can now sign in.
            </Alert>
            <Link
              className="mt-5 inline-flex min-h-11 items-center font-medium text-primary-700 underline"
              to="/login"
            >
              Go to login
            </Link>
          </>
        ) : (
          <>
            {error && (
              <Alert className="mt-5" status="error">
                {error}
              </Alert>
            )}
            <p className="mt-3 text-neutral-600">
              Confirm your email address to activate your customer account.
            </p>
            <Button
              className="mt-6 w-full"
              disabled={!token}
              loading={submitting}
              loadingLabel="Verifying email"
              onClick={() => void handleVerify()}
            >
              Verify email
            </Button>
          </>
        )}
      </section>
    </main>
  );
}
