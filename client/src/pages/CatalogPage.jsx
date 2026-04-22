import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { getCategories } from '../api/categories.js';
import { getProducts } from '../api/products.js';
import ProductCard from '../components/ProductCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { getApiError } from '../utils/format.js';

export default function CatalogPage() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [products, setProducts] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const filters = useMemo(
    () => ({
      category: searchParams.get('category') || '',
      search: searchParams.get('search') || '',
    }),
    [searchParams],
  );

  const [draftFilters, setDraftFilters] = useState(filters);

  useEffect(() => {
    setDraftFilters(filters);
  }, [filters]);

  useEffect(() => {
    let isMounted = true;

    async function loadCatalog() {
      setIsLoading(true);
      setError('');

      try {
        const [nextCategories, nextProducts] = await Promise.all([
          getCategories(),
          getProducts(filters),
        ]);

        if (!isMounted) return;
        setCategories(nextCategories);
        setProducts(nextProducts);
      } catch (err) {
        if (!isMounted) return;
        setError(getApiError(err, 'Unable to load catalog.'));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadCatalog();

    return () => {
      isMounted = false;
    };
  }, [filters]);

  function updateDraft(event) {
    const { name, value } = event.target;
    setDraftFilters((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function applyFilters(event) {
    event.preventDefault();
    const nextParams = {};

    if (draftFilters.search.trim()) {
      nextParams.search = draftFilters.search.trim();
    }

    if (draftFilters.category) {
      nextParams.category = draftFilters.category;
    }

    setSearchParams(nextParams);
  }

  async function handleAddToCart(product) {
    setError('');
    setNotice('');

    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: {
            pathname: `/products/${product._id}`,
          },
        },
      });
      return;
    }

    try {
      await addItem(product._id, 1);
      setNotice(`${product.name} added to cart.`);
    } catch (err) {
      setError(getApiError(err, 'Unable to add item to cart.'));
    }
  }

  return (
    <section className="catalog-page">
      <div className="catalog-hero">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1>Find the right product faster.</h1>
          <p>Search across categories, compare stock, and add items without losing your place.</p>
        </div>
        <Link className="button button-secondary" to="/cart">
          <ShoppingBag aria-hidden="true" size={16} />
          View cart
        </Link>
      </div>

      <form className="catalog-filters" onSubmit={applyFilters}>
        <label>
          <span>Search</span>
          <input
            name="search"
            onChange={updateDraft}
            placeholder="Search products"
            type="search"
            value={draftFilters.search}
          />
        </label>
        <label>
          <span>Category</span>
          <select name="category" value={draftFilters.category} onChange={updateDraft}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.categoryName}
              </option>
            ))}
          </select>
        </label>
        <button className="button button-primary" type="submit">
          <Search aria-hidden="true" size={16} />
          Apply
        </button>
        <button
          className="button button-secondary"
          type="button"
          onClick={() => setSearchParams({})}
        >
          <SlidersHorizontal aria-hidden="true" size={16} />
          Reset
        </button>
      </form>

      {error ? <p className="form-error wide-message">{error}</p> : null}
      {notice ? <p className="form-success wide-message">{notice}</p> : null}

      {isLoading ? (
        <p className="page-status compact">Loading products...</p>
      ) : products.length ? (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onAddToCart={handleAddToCart} />
          ))}
        </div>
      ) : (
        <p className="empty-state">No products match the current filters.</p>
      )}
    </section>
  );
}
