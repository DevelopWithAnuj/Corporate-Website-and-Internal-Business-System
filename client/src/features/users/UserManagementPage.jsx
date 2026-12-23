import { useEffect, useState } from 'react';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import FormField from '../../components/FormField.jsx';
import Input from '../../components/Input.jsx';
import Modal from '../../components/Modal.jsx';
import Select from '../../components/Select.jsx';
import StatusPill from '../../components/StatusPill.jsx';
import Table from '../../components/Table.jsx';
import { apiClient } from '../../services/apiClient.js';

const roles = [
  'super_admin',
  'admin',
  'sales_manager',
  'sales_executive',
  'hr',
];

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({
    email: '',
    fullName: '',
    role: 'sales_executive',
  });

  async function loadUsers() {
    setLoading(true);
    setError('');
    try {
      const data = await apiClient.get('/users');
      setUsers(data.users);
    } catch (caught) {
      setError(caught.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  async function inviteUser(event) {
    event.preventDefault();
    setError('');
    try {
      await apiClient.post('/users', form);
      setInviteOpen(false);
      setForm({ email: '', fullName: '', role: 'sales_executive' });
      await loadUsers();
    } catch (caught) {
      setError(caught.message);
    }
  }

  async function disableUser(userId) {
    if (!window.confirm('Disable this user and revoke their sessions?')) return;
    setError('');
    try {
      await apiClient.post(`/users/${userId}/disable`);
      await loadUsers();
    } catch (caught) {
      setError(caught.message);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-primary-900">Users</h1>
        <Button onClick={() => setInviteOpen(true)}>Invite user</Button>
      </div>
      {error && (
        <Alert className="mt-5" status="error">
          {error}
        </Alert>
      )}
      {loading ? (
        <p className="mt-6 text-neutral-600" role="status">
          Loading users…
        </p>
      ) : (
        <div className="mt-6">
          <Table caption="Staff users">
            <thead className="bg-primary-100">
              <tr>
                <th className="p-3" scope="col">
                  Name
                </th>
                <th className="p-3" scope="col">
                  Email
                </th>
                <th className="p-3" scope="col">
                  Role
                </th>
                <th className="p-3" scope="col">
                  Status
                </th>
                <th className="p-3" scope="col">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="border-t border-neutral-200 p-3">
                    {user.fullName}
                  </td>
                  <td className="border-t border-neutral-200 p-3">
                    {user.email}
                  </td>
                  <td className="border-t border-neutral-200 p-3">
                    {user.role}
                  </td>
                  <td className="border-t border-neutral-200 p-3">
                    <StatusPill
                      status={user.isActive ? 'Active' : 'Disabled'}
                      variant={user.isActive ? 'success' : 'danger'}
                    />
                  </td>
                  <td className="border-t border-neutral-200 p-3">
                    {user.isActive && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => void disableUser(user.id)}
                      >
                        Disable
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite a staff user"
      >
        <form className="flex flex-col gap-5" onSubmit={inviteUser}>
          <FormField id="invite-full-name" label="Full name">
            <Input
              required
              value={form.fullName}
              onChange={(event) =>
                setForm({ ...form, fullName: event.target.value })
              }
            />
          </FormField>
          <FormField id="invite-email" label="Email">
            <Input
              required
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
            />
          </FormField>
          <FormField id="invite-role" label="Role">
            <Select
              value={form.role}
              onChange={(event) =>
                setForm({ ...form, role: event.target.value })
              }
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </Select>
          </FormField>
          <Button type="submit">Send invitation</Button>
        </form>
      </Modal>
    </>
  );
}
