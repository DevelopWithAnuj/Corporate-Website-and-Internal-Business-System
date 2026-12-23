import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import FormField from '../../components/FormField.jsx';
import Input from '../../components/Input.jsx';
import { useAuth } from './AuthContext.jsx';

export default function CustomerSignupPage() {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        email: email.trim(),
        fullName: fullName.trim(),
        password,
      });
      setSubmitted(true);
    } catch (caught) {
      setError(caught.message || 'Unable to submit your registration.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-10">
      <section className="w-full max-w-md rounded-card border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        {submitted ? (
          <>
            <h1 className="text-2xl font-semibold text-primary-900">
              Check your email
            </h1>
            <p className="mt-4 text-neutral-600">
              If this email can be registered, we have sent a verification link.
              Verify your email before signing in.
            </p>
            <Link
              className="mt-6 inline-flex min-h-11 items-center font-medium text-primary-700 underline underline-offset-4"
              to="/login"
            >
              Back to login
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-primary-900">
              Create your customer account
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Sign up to access your account and solar project updates.
            </p>
            {error && (
              <Alert className="mt-5" status="error">
                {error}
              </Alert>
            )}
            <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
              <FormField id="signup-name" label="Full name">
                <Input
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                />
              </FormField>
              <FormField id="signup-email" label="Email">
                <Input
                  autoComplete="email"
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </FormField>
              <FormField
                id="signup-password"
                label="Password"
                hint="Use at least 12 characters."
              >
                <Input
                  autoComplete="new-password"
                  minLength={12}
                  required
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </FormField>
              <FormField id="signup-confirm-password" label="Confirm password">
                <Input
                  autoComplete="new-password"
                  minLength={12}
                  required
                  type="password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                />
              </FormField>
              <Button
                loading={submitting}
                loadingLabel="Creating account"
                type="submit"
              >
                Create account
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-neutral-600">
              Already registered?{' '}
              <Link
                className="font-medium text-primary-700 underline"
                to="/login"
              >
                Sign in
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
