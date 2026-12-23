import { useState } from 'react';
import Alert from '../components/Alert.jsx';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import Checkbox from '../components/Checkbox.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import FormField from '../components/FormField.jsx';
import Input from '../components/Input.jsx';
import Modal from '../components/Modal.jsx';
import Pagination from '../components/Pagination.jsx';
import Select from '../components/Select.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Spinner from '../components/Spinner.jsx';
import StatusPill from '../components/StatusPill.jsx';
import Table from '../components/Table.jsx';
import Textarea from '../components/Textarea.jsx';
import Toast from '../components/Toast.jsx';

export default function ComponentShowcase() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [page, setPage] = useState(1);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 p-6 sm:p-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary-700">
          Development only · sample content
        </p>
        <h1 className="mt-2 text-4xl font-semibold text-primary-900">
          Base component showcase
        </h1>
      </header>

      <section
        aria-labelledby="buttons-heading"
        className="flex flex-col gap-4"
      >
        <h2 id="buttons-heading" className="text-2xl font-semibold">
          Buttons
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
          <Button loading>Loading</Button>
        </div>
      </section>

      <section aria-labelledby="forms-heading" className="flex flex-col gap-4">
        <h2 id="forms-heading" className="text-2xl font-semibold">
          Form controls
        </h2>
        <div className="grid gap-5 rounded-card border border-neutral-200 bg-white p-5 md:grid-cols-2">
          <FormField
            id="sample-name"
            label="Sample name"
            hint="This content is for component testing only."
            error="Enter a value to continue."
          >
            <Input placeholder="Enter a sample name" />
          </FormField>
          <FormField id="sample-choice" label="Sample choice">
            <Select defaultValue="">
              <option value="">Choose an option</option>
              <option value="option-a">Option A</option>
              <option value="option-b">Option B</option>
            </Select>
          </FormField>
          <FormField id="sample-message" label="Sample message">
            <Textarea placeholder="Enter a sample message" />
          </FormField>
          <Checkbox>Accept this sample checkbox</Checkbox>
        </div>
      </section>

      <section
        aria-labelledby="surfaces-heading"
        className="flex flex-col gap-4"
      >
        <h2 id="surfaces-heading" className="text-2xl font-semibold">
          Surfaces and statuses
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="text-lg font-semibold">Sample card</h3>
            <p className="mt-2 text-neutral-600">
              Cards group related content without implying an action.
            </p>
          </Card>
          <div className="flex flex-wrap items-center gap-3 rounded-card border border-neutral-200 bg-white p-5">
            <Badge>Neutral badge</Badge>
            <Badge variant="success">Success badge</Badge>
            <StatusPill status="Sample status" variant="info" />
          </div>
          <Alert status="success">Sample success message.</Alert>
          <Alert status="error">Sample error message.</Alert>
          <Toast>Sample dismissible notification.</Toast>
        </div>
      </section>

      <section aria-labelledby="states-heading" className="flex flex-col gap-4">
        <h2 id="states-heading" className="text-2xl font-semibold">
          Loading, empty, and error states
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-card border border-neutral-200 bg-white p-5">
            <Spinner label="Loading sample" />
            <div className="mt-4">
              <Skeleton />
            </div>
          </div>
          <EmptyState
            title="No sample items"
            description="This empty state is shown in development only."
          />
          <ErrorState
            title="Sample error"
            description="This error state is shown in development only."
          />
        </div>
      </section>

      <section aria-labelledby="table-heading" className="flex flex-col gap-4">
        <h2 id="table-heading" className="text-2xl font-semibold">
          Table and pagination
        </h2>
        <Table caption="Sample data table">
          <thead className="bg-primary-100">
            <tr>
              <th className="p-3" scope="col">
                Sample column
              </th>
              <th className="p-3" scope="col">
                Sample state
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-t border-neutral-200 p-3">Example row</td>
              <td className="border-t border-neutral-200 p-3">Draft</td>
            </tr>
          </tbody>
        </Table>
        <Pagination currentPage={page} totalPages={3} onPageChange={setPage} />
      </section>

      <section aria-labelledby="dialog-heading" className="flex flex-col gap-4">
        <h2 id="dialog-heading" className="text-2xl font-semibold">
          Modal
        </h2>
        <div>
          <Button onClick={() => setDialogOpen(true)}>
            Open sample dialog
          </Button>
          <Modal
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Sample dialog"
          >
            <p className="text-neutral-600">
              Press Escape or use the close button to dismiss this dialog.
            </p>
          </Modal>
        </div>
      </section>
    </main>
  );
}
