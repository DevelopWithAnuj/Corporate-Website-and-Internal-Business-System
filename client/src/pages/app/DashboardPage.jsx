import Card from '../../components/Card.jsx';

export default function DashboardPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold text-primary-900">
        Staff dashboard
      </h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <p className="text-sm text-neutral-600">Workspace</p>
          <p className="mt-2 text-xl font-semibold text-primary-900">Ready</p>
        </Card>
        <Card>
          <p className="text-sm text-neutral-600">Account status</p>
          <p className="mt-2 text-xl font-semibold text-success">Active</p>
        </Card>
      </div>
    </>
  );
}
