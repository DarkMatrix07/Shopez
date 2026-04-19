import { useEffect, useState } from 'react';
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
} from '../api/categories.js';
import { getApiError } from '../utils/format.js';

const EMPTY_FORM = {
  categoryName: '',
  description: '',
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  async function loadCategories() {
    setIsLoading(true);
    setError('');

    try {
      setCategories(await getAdminCategories());
    } catch (err) {
      setError(getApiError(err, 'Unable to load categories.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function updateField(event) {
    const { checked, name, type, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function resetForm() {
    setEditingId('');
    setForm(EMPTY_FORM);
  }

  function startEdit(category) {
    setEditingId(category._id);
    setForm({
      categoryName: category.categoryName,
      description: category.description || '',
      isActive: category.isActive,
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
        await updateCategory(editingId, form);
        setNotice('Category updated.');
      } else {
        await createCategory(form);
        setNotice('Category created.');
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(getApiError(err, 'Unable to save category.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function toggleCategory(category) {
    setError('');
    setNotice('');

    try {
      await updateCategory(category._id, { isActive: !category.isActive });
      setNotice(category.isActive ? 'Category deactivated.' : 'Category restored.');
      await loadCategories();
    } catch (err) {
      setError(getApiError(err, 'Unable to update category.'));
    }
  }

  async function handleDelete(category) {
    setError('');
    setNotice('');

    try {
      await deleteCategory(category._id);
      setNotice('Category removed.');
      await loadCategories();
    } catch (err) {
      setError(getApiError(err, 'Unable to remove category.'));
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-header">
        <h1>Categories</h1>
        <p>Create and manage the categories used to organise products in the store.</p>
      </div>

      <div className="split-workspace">
        <form className="workspace-form" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit category' : 'New category'}</h2>
          <label>
            <span>Name</span>
            <input
              name="categoryName"
              onChange={updateField}
              placeholder="e.g. Electronics"
              required
              type="text"
              value={form.categoryName}
            />
          </label>
          <label>
            <span>Description</span>
            <textarea
              name="description"
              onChange={updateField}
              placeholder="A short description shown to customers"
              rows="4"
              value={form.description}
            />
          </label>
          <label className="checkbox-row">
            <input
              checked={form.isActive}
              name="isActive"
              onChange={updateField}
              type="checkbox"
            />
            <span>Active</span>
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          {notice ? <p className="form-success">{notice}</p> : null}
          <button className="button button-primary full-width" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Saving...' : editingId ? 'Save changes' : 'Add category'}
          </button>
          {editingId ? (
            <button className="button button-secondary full-width" type="button" onClick={resetForm}>
              Cancel
            </button>
          ) : null}
        </form>

        <div className="table-panel">
          <div className="table-header">
            <h2>All categories</h2>
            <span>{categories.length} total</span>
          </div>
          {isLoading ? (
            <p className="page-status compact">Loading...</p>
          ) : categories.length ? (
            <div className="responsive-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category._id}>
                      <td>{category.categoryName}</td>
                      <td>{category.description || '—'}</td>
                      <td>
                        <span className={category.isActive ? 'status active' : 'status inactive'}>
                          {category.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="text-button" type="button" onClick={() => startEdit(category)}>
                            Edit
                          </button>
                          <button className="text-button" type="button" onClick={() => toggleCategory(category)}>
                            {category.isActive ? 'Deactivate' : 'Restore'}
                          </button>
                          {category.isActive ? (
                            <button className="text-button danger" type="button" onClick={() => handleDelete(category)}>
                              Delete
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty-state">No categories yet. Add one to get started.</p>
          )}
        </div>
      </div>
    </section>
  );
}
