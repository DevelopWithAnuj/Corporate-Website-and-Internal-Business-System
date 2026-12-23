import { useEffect, useState } from 'react';
import Alert from '../../components/Alert.jsx';
import Card from '../../components/Card.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { apiClient } from '../../services/apiClient.js';

const STATUS_LABELS = {
  enquiry_received: 'Enquiry received',
  site_survey_scheduled: 'Site survey scheduled',
  site_survey_completed: 'Site survey completed',
  proposal_sent: 'Proposal sent',
  approved: 'Approved',
  installation_scheduled: 'Installation scheduled',
  installation_in_progress: 'Installation in progress',
  testing: 'Testing',
  completed: 'Completed',
  on_hold: 'On hold',
};

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
    new Date(value),
  );
}

export default function CustomerProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/customer-projects/me/projects')
      .then((data) => {
        if (active) setProjects(data.projects);
      })
      .catch((caught) => {
        if (active) setError(caught.message || 'Unable to load your projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1 className="text-3xl font-semibold text-primary-900">My projects</h1>
      <p className="mt-2 text-neutral-600">
        Follow updates shared by the URJAVYA POWER team.
      </p>
      {error && (
        <Alert className="mt-6" status="error">
          {error}
        </Alert>
      )}
      {loading ? (
        <p className="mt-6 text-neutral-600">Loading your projects…</p>
      ) : projects.length === 0 && !error ? (
        <div className="mt-6">
          <EmptyState
            title="No projects yet"
            description="When the team adds a solar project to your account, its progress and updates will appear here."
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {projects.map((project) => (
            <Card key={project.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-primary-900">
                    {project.title}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    Updated {formatDate(project.updatedAt)}
                  </p>
                </div>
                <span className="rounded-full bg-primary-100 px-3 py-1 text-sm font-semibold text-primary-900">
                  {STATUS_LABELS[project.status] || project.status}
                </span>
              </div>
              <ol className="mt-5 space-y-4 border-l-2 border-primary-100 pl-4">
                {project.updates.map((update) => (
                  <li className="relative" key={update.id}>
                    <span
                      aria-hidden="true"
                      className="absolute -left-[1.35rem] top-1.5 h-2 w-2 rounded-full bg-primary-700"
                    />
                    <p className="font-medium text-neutral-900">
                      {STATUS_LABELS[update.status] || update.status}
                    </p>
                    {update.message && (
                      <p className="mt-1 text-sm text-neutral-600">
                        {update.message}
                      </p>
                    )}
                    <time
                      className="mt-1 block text-xs text-neutral-600"
                      dateTime={update.createdAt}
                    >
                      {formatDate(update.createdAt)}
                    </time>
                  </li>
                ))}
              </ol>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
