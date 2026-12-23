import { useCallback, useEffect, useState } from 'react';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import FormField from '../../components/FormField.jsx';
import Input from '../../components/Input.jsx';
import Select from '../../components/Select.jsx';
import Textarea from '../../components/Textarea.jsx';
import { apiClient } from '../../services/apiClient.js';

const STATUS_OPTIONS = [
  ['enquiry_received', 'Enquiry received'],
  ['site_survey_scheduled', 'Site survey scheduled'],
  ['site_survey_completed', 'Site survey completed'],
  ['proposal_sent', 'Proposal sent'],
  ['approved', 'Approved'],
  ['installation_scheduled', 'Installation scheduled'],
  ['installation_in_progress', 'Installation in progress'],
  ['testing', 'Testing'],
  ['completed', 'Completed'],
  ['on_hold', 'On hold'],
];

export default function CustomerProjectManagementPage() {
  const [projects, setProjects] = useState([]);
  const [customerEmail, setCustomerEmail] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = useCallback(async () => {
    const data = await apiClient.get('/customer-projects/projects');
    setProjects(data.projects);
  }, []);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/customer-projects/projects')
      .then((data) => {
        if (active) setProjects(data.projects);
      })
      .catch((caught) => {
        if (active) setError(caught.message || 'Unable to load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiClient.post('/customer-projects/projects', {
        customerEmail: customerEmail.trim(),
        title: title.trim(),
      });
      setCustomerEmail('');
      setTitle('');
      await loadProjects();
    } catch (caught) {
      setError(caught.message || 'Unable to create the project.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusUpdate(event, projectId) {
    event.preventDefault();
    setError('');
    const formData = new FormData(event.currentTarget);
    try {
      await apiClient.patch(`/customer-projects/projects/${projectId}/status`, {
        status: formData.get('status'),
        message: formData.get('message'),
      });
      await loadProjects();
    } catch (caught) {
      setError(caught.message || 'Unable to update project progress.');
    }
  }

  return (
    <>
      <h1 className="text-3xl font-semibold text-primary-900">
        Customer projects
      </h1>
      <p className="mt-2 text-neutral-600">
        Create and update solar project progress visible to each customer.
      </p>
      {error && (
        <Alert className="mt-6" status="error">
          {error}
        </Alert>
      )}
      <Card className="mt-6">
        <h2 className="text-xl font-semibold text-primary-900">
          Add a customer project
        </h2>
        <form
          className="mt-5 grid gap-4 md:grid-cols-2"
          onSubmit={handleCreate}
        >
          <FormField
            id="project-customer-email"
            label="Verified customer email"
          >
            <Input
              autoComplete="email"
              required
              type="email"
              value={customerEmail}
              onChange={(event) => setCustomerEmail(event.target.value)}
            />
          </FormField>
          <FormField id="project-title" label="Project name">
            <Input
              maxLength={160}
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </FormField>
          <div className="md:col-span-2">
            <Button
              loading={submitting}
              loadingLabel="Creating project"
              type="submit"
            >
              Create project
            </Button>
          </div>
        </form>
      </Card>
      <section aria-labelledby="project-list-heading" className="mt-8">
        <h2
          className="text-xl font-semibold text-primary-900"
          id="project-list-heading"
        >
          Project progress
        </h2>
        {loading ? (
          <p className="mt-4 text-neutral-600">Loading projects…</p>
        ) : projects.length === 0 && !error ? (
          <div className="mt-4">
            <EmptyState
              title="No customer projects"
              description="Create a project above to start sharing progress with a verified customer."
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {projects.map((project) => (
              <Card key={project.id}>
                <h3 className="text-lg font-semibold text-primary-900">
                  {project.title}
                </h3>
                <p className="mt-1 text-sm text-neutral-600">
                  {project.customer.fullName} · {project.customer.email}
                </p>
                <form
                  className="mt-5 flex flex-col gap-4"
                  onSubmit={(event) => handleStatusUpdate(event, project.id)}
                >
                  <FormField
                    id={`project-status-${project.id}`}
                    label="Current status"
                  >
                    <Select
                      defaultValue={project.status}
                      name="status"
                      required
                    >
                      {STATUS_OPTIONS.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField
                    id={`project-update-${project.id}`}
                    label="Customer update"
                    hint="Optional note shown in the customer's project timeline."
                  >
                    <Textarea maxLength={1000} name="message" rows={3} />
                  </FormField>
                  <Button type="submit" variant="secondary">
                    Save progress update
                  </Button>
                </form>
              </Card>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
