import { Link } from 'react-router-dom';
import Card from '../../components/Card.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export default function CustomerAccountPage() {
  const { profile } = useAuth();

  return (
    <>
      <h1 className="text-3xl font-semibold text-primary-900">
        Welcome, {profile?.fullName || 'customer'}
      </h1>
      <p className="mt-2 text-neutral-600">
        Your personal URJAVYA POWER account.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-neutral-600">Account email</p>
          <p className="mt-2 break-all text-lg font-semibold text-primary-900">
            {profile?.email}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-neutral-600">Solar project tracking</p>
          <Link
            className="mt-2 inline-flex font-semibold text-primary-700 underline underline-offset-4"
            to="/account/projects"
          >
            View project progress
          </Link>
        </Card>
      </div>
    </>
  );
}
