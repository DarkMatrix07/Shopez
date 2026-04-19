import { useEffect, useState } from 'react';
import { createUser, deleteUser, getUsers, updateUser } from '../api/users.js';
import { getApiError } from '../utils/format.js';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'customer',
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  async function loadUsers() {
    setIsLoading(true);
    setError('');
    try {
      setUsers(await getUsers());
    } catch (err) {
      setError(getApiError(err, 'Unable to load users.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setEditingId('');
    setForm(EMPTY_FORM);
    setError('');
    setNotice('');
  }

  function startEdit(user) {
    setEditingId(user._id);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
    });
    setNotice('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setNotice('');

    try {
      if (editingId) {
        const payload = { name: form.name, email: form.email, role: form.role };
        if (form.password) payload.password = form.password;
        await updateUser(editingId, payload);
        setNotice('User updated.');
      } else {
        await createUser(form);
        setNotice('User created.');
      }
      resetForm();
      await loadUsers();
    } catch (err) {
      setError(getApiError(err, 'Unable to save user.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function toggleUser(user) {
    setError('');
    setNotice('');
    try {
      await updateUser(user._id, { isActive: !user.isActive });
      setNotice(user.isActive ? 'User deactivated.' : 'User restored.');
      await loadUsers();
    } catch (err) {
      setError(getApiError(err, 'Unable to update user.'));
    }
  }

  async function handleDelete(user) {
    setError('');
    setNotice('');
    try {
      await deleteUser(user._id);
      setNotice('User deactivated.');
      await loadUsers();
    } catch (err) {
      setError(getApiError(err, 'Unable to deactivate user.'));
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-header">
        <h1>Users</h1>
        <p>Add new users and manage existing accounts.</p>
      </div>

      <div className="split-workspace">
        <form className="workspace-form" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit user' : 'New user'}</h2>
          <label>
            <span>Name</span>
            <input
              name="name"
              onChange={updateField}
              placeholder="Full name"
              required
              type="text"
              value={form.name}
            />
          </label>
          <label>
            <span>Email</span>
            <input
              name="email"
              onChange={updateField}
              placeholder="user@example.com"
              required
              type="email"
              value={form.email}
            />
          </label>
          <label>
            <span>{editingId ? 'New password' : 'Password'}</span>
            <input
              name="password"
              onChange={updateField}
              placeholder={editingId ? 'Leave blank to keep current' : 'At least 6 characters'}
              required={!editingId}
              type="password"
              value={form.password}
            />
          </label>
          <label>
            <span>Role</span>
            <select name="role" value={form.role} onChange={updateField}>
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          {notice ? <p className="form-success">{notice}</p> : null}
          <button className="button button-primary full-width" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Saving...' : editingId ? 'Save changes' : 'Create user'}
          </button>
          {editingId ? (
            <button className="button button-secondary full-width" type="button" onClick={resetForm}>
              Cancel
            </button>
          ) : null}
        </form>

        <div className="table-panel">
          <div className="table-header">
            <h2>All users</h2>
            <span>{users.length} total</span>
          </div>
          {isLoading ? (
            <p className="page-status compact">Loading...</p>
          ) : users.length ? (
            <div className="responsive-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td style={{ textTransform: 'capitalize' }}>{user.role}</td>
                      <td>
                        <span className={user.isActive !== false ? 'status active' : 'status inactive'}>
                          {user.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="row-actions">
                          <button className="text-button" type="button" onClick={() => startEdit(user)}>
                            Edit
                          </button>
                          <button className="text-button" type="button" onClick={() => toggleUser(user)}>
                            {user.isActive !== false ? 'Deactivate' : 'Restore'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty-state">No users found.</p>
          )}
        </div>
      </div>
    </section>
  );
}
