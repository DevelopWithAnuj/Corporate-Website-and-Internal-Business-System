import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import FormField from '../../components/FormField.jsx';
import Input from '../../components/Input.jsx';
import { useAuth } from './AuthContext.jsx';

export default function LoginPage() {
  const { login, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && profile) return <Navigate replace to="/app" />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || '/app', { replace: true });
    } catch (caught) {
      setError(caught.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-10">
      <section className="w-full rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-semibold text-primary-900">Staff login</h1>
        {error && (
          <Alert className="mt-5" status="error">
            {error}
          </Alert>
        )}
        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <FormField id="login-email" label="Email">
            <Input
              autoComplete="email"
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </FormField>
          <FormField id="login-password" label="Password">
            <Input
              autoComplete="current-password"
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </FormField>
          <Button loading={submitting} loadingLabel="Signing in" type="submit">
            Sign in
          </Button>
          <a
            className="text-center text-sm font-medium text-primary-700 underline-offset-4 hover:underline"
            href="/forgot-password"
          >
            Forgot password?
          </a>
        </form>
      </section>
    </main>
  );
}
