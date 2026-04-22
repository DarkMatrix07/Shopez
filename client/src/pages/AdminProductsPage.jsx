import { useEffect, useState } from 'react';
import { getCategories } from '../api/categories.js';
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  updateProduct,
} from '../api/products.js';
import { formatCurrency, getApiError } from '../utils/format.js';

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  price: '',
  stock: '',
  estimatedDeliveryDays: '5',
  description: '',
  imageUrl: '',
  isActive: true,
};

function normalizeProductPayload(form) {
  return {
    ...form,
    estimatedDeliveryDays: Number(form.estimatedDeliveryDays),
    price: Number(form.price),
    stock: Number(form.stock),
  };
}

export default function AdminProductsPage() {
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [products, setProducts] = useState([]);

  async function loadWorkspace() {
    setIsLoading(true);
    setError('');

    try {
      const [nextProducts, nextCategories] = await Promise.all([
        getAdminProducts(),
        getCategories(),
      ]);
      setProducts(nextProducts);
      setCategories(nextCategories);
    } catch (err) {
      setError(getApiError(err, 'Unable to load products.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadWorkspace();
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

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      categoryId: product.categoryId?._id || product.categoryId || '',
      price: String(product.price),
      stock: String(product.stock),
      estimatedDeliveryDays: String(product.estimatedDeliveryDays || 5),
      description: product.description,
      imageUrl: product.imageUrl,
      isActive: product.isActive,
    });
    setNotice('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setNotice('');

    if (!form.categoryId) {
      setIsSubmitting(false);
      setError('Please select a category.');
      return;
    }

    try {
      const payload = normalizeProductPayload(form);

      if (editingId) {
        await updateProduct(editingId, payload);
        setNotice('Product updated.');
      } else {
        await createProduct(payload);
        setNotice('Product added.');
      }

      resetForm();
      await loadWorkspace();
    } catch (err) {
      setError(getApiError(err, 'Unable to save product.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function toggleProduct(product) {
    setError('');
    setNotice('');

    try {
      await updateProduct(product._id, { isActive: !product.isActive });
      setNotice(product.isActive ? 'Product deactivated.' : 'Product restored.');
      await loadWorkspace();
    } catch (err) {
      setError(getApiError(err, 'Unable to update product.'));
    }
  }

  async function handleDelete(product) {
    setError('');
    setNotice('');

    try {
      await deleteProduct(product._id);
      setNotice('Product removed.');
      await loadWorkspace();
    } catch (err) {
      setError(getApiError(err, 'Unable to remove product.'));
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-header">
        <h1>Products</h1>
        <p>Add and update the products listed in your store.</p>
      </div>

      <div className="split-workspace">
        <form className="workspace-form" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit product' : 'New product'}</h2>
          <label>
            <span>Name</span>
            <input
              name="name"
              onChange={updateField}
              placeholder="e.g. Wireless Charging Pad"
              required
              type="text"
              value={form.name}
            />
          </label>
          <label>
            <span>Category</span>
            <select name="categoryId" required value={form.categoryId} onChange={updateField}>
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.categoryName}
                </option>
              ))}
            </select>
          </label>
          <div className="form-row">
            <label>
              <span>Price (₹)</span>
              <input
                min="0"
                name="price"
                onChange={updateField}
                placeholder="1499"
                required
                step="1"
                type="number"
                value={form.price}
              />
            </label>
            <label>
              <span>Stock</span>
              <input
                min="0"
                name="stock"
                onChange={updateField}
                placeholder="20"
                required
                step="1"
                type="number"
                value={form.stock}
              />
            </label>
          </div>
          <label>
            <span>Estimated delivery days</span>
            <input
              max="60"
              min="1"
              name="estimatedDeliveryDays"
              onChange={updateField}
              placeholder="5"
              required
              step="1"
              type="number"
              value={form.estimatedDeliveryDays}
            />
          </label>
          <label>
            <span>Image URL</span>
            <input
              name="imageUrl"
              onChange={updateField}
              placeholder="https://..."
              required
              type="url"
              value={form.imageUrl}
            />
          </label>
          <label>
            <span>Description</span>
            <textarea
              name="description"
              onChange={updateField}
              placeholder="Describe the product for customers"
              required
              rows="5"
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
            <span>List in store</span>
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          {notice ? <p className="form-success">{notice}</p> : null}
          <button className="button button-primary full-width" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Saving...' : editingId ? 'Save changes' : 'Add product'}
          </button>
          {editingId ? (
            <button className="button button-secondary full-width" type="button" onClick={resetForm}>
              Cancel
            </button>
          ) : null}
        </form>

        <div className="table-panel">
          <div className="table-header">
            <h2>All products</h2>
            <span>{products.length} total</span>
          </div>
          {isLoading ? (
            <p className="page-status compact">Loading...</p>
          ) : products.length ? (
            <div className="responsive-table">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Delivery</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="table-product">
                          <img src={product.imageUrl} alt="" />
                          <span>{product.name}</span>
                        </div>
                      </td>
                      <td>{product.categoryId?.categoryName || '—'}</td>
                      <td>{formatCurrency(product.price)}</td>
                      <td>{product.stock}</td>
                      <td>{product.estimatedDeliveryDays || 5} days</td>
                      <td>
                        <span className={product.isActive ? 'status active' : 'status inactive'}>
                          {product.isActive ? 'Listed' : 'Unlisted'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="text-button" type="button" onClick={() => startEdit(product)}>
                            Edit
                          </button>
                          <button className="text-button" type="button" onClick={() => toggleProduct(product)}>
                            {product.isActive ? 'Unlist' : 'Relist'}
                          </button>
                          {product.isActive ? (
                            <button className="text-button danger" type="button" onClick={() => handleDelete(product)}>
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
            <p className="empty-state">No products yet. Add one to get started.</p>
          )}
        </div>
      </div>
    </section>
  );
}
