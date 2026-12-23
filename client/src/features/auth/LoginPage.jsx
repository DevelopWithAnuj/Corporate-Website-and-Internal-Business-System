import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail } from 'lucide-react';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import FormField from '../../components/FormField.jsx';
import Input from '../../components/Input.jsx';
import solarHomeImage from '../../assets/solar-home-vecteezy.png';
import { useAuth } from './AuthContext.jsx';

export default function LoginPage() {
  const { login, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && profile) {
    return (
      <Navigate
        replace
        to={profile.role === 'customer' ? '/account' : '/app'}
      />
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedInProfile = await login(email.trim(), password);
      navigate(
        location.state?.from ||
          (signedInProfile.role === 'customer' ? '/account' : '/app'),
        { replace: true },
      );
    } catch (caught) {
      setError(caught.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative isolate flex min-h-screen items-center overflow-hidden bg-primary-900 px-4 py-10 sm:px-8 lg:px-12">
      <img
        alt="3D rendering of a modern home with rooftop solar panels and a rooftop garden"
        className="absolute inset-0 h-full w-full object-cover object-center"
        decoding="async"
        fetchPriority="high"
        src={solarHomeImage}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-primary-900/75 via-primary-900/55 to-slate-950/85"
      />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(24rem,28rem)] lg:gap-16">
        <section className="max-w-2xl text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/85">
            URJAVYA POWER PRIVATE LIMITED
          </p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
            Powering a brighter, cleaner future.
          </h2>
          <p className="mt-4 max-w-lg text-sm text-white/85 sm:text-base">
            Sustainable energy solutions for homes and businesses.
          </p>
          <p className="mt-5 text-xs text-white/80">
            Illustration:{' '}
            <a
              className="underline underline-offset-2 hover:text-white"
              href="https://www.vecteezy.com/free-png/solar-panels"
            >
              Solar Panels PNGs by Vecteezy
            </a>
          </p>
        </section>
        <section className="flex items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border border-white/40 bg-white/70 p-6 shadow-2xl ring-1 ring-white/25 backdrop-blur-2xl sm:p-8">
            <h1 className="text-3xl font-semibold text-primary-900">
              Account login
            </h1>
            {error && (
              <Alert className="mt-5" status="error">
                {error}
              </Alert>
            )}
            <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
              <FormField id="login-email" label="Email">
                <Input
                  autoComplete="email"
                  leadingIcon={
                    <Mail aria-hidden="true" size={18} strokeWidth={1.8} />
                  }
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </FormField>
              <FormField id="login-password" label="Password">
                <Input
                  autoComplete="current-password"
                  leadingIcon={
                    <LockKeyhole
                      aria-hidden="true"
                      size={18}
                      strokeWidth={1.8}
                    />
                  }
                  required
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </FormField>
              <Button
                loading={submitting}
                loadingLabel="Signing in"
                type="submit"
              >
                Sign in
              </Button>
              <a
                className="text-center text-sm font-medium text-primary-700 underline-offset-4 hover:underline"
                href="/forgot-password"
              >
                Forgot password?
              </a>
              <p className="text-center text-sm text-neutral-600">
                New customer?{' '}
                <a
                  className="font-medium text-primary-700 underline-offset-4 hover:underline"
                  href="/signup"
                >
                  Create an account
                </a>
              </p>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
