import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { getProduct } from '../api/products.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatCurrency, getApiError } from '../utils/format.js';

export default function ProductDetailPage() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setIsLoading(true);
      setError('');

      try {
        const nextProduct = await getProduct(id);
        if (!isMounted) return;
        setProduct(nextProduct);
      } catch (err) {
        if (!isMounted) return;
        setError(getApiError(err, 'Unable to load product.'));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  async function handleAddToCart(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!product) return;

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

    setIsSubmitting(true);

    try {
      await addItem(product._id, quantity);
      setNotice('Added to cart.');
    } catch (err) {
      setError(getApiError(err, 'Unable to add item to cart.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <p className="page-status">Loading product...</p>;
  }

  if (error && !product) {
    return (
      <section className="workspace-page">
        <p className="form-error wide-message">{error}</p>
        <Link className="button button-secondary" to="/catalog">
          Back to catalog
        </Link>
      </section>
    );
  }

  const maxQuantity = Math.max(product.stock, 1);
  const isOutOfStock = product.stock < 1;

  return (
    <section className="product-detail-page">
      <div className="product-detail-media">
        <img src={product.imageUrl} alt={product.name} />
      </div>
      <div className="product-detail-copy">
        <Link className="back-link" to="/catalog">
          <ArrowLeft aria-hidden="true" className="mr-1 inline-block" size={15} />
          Back to catalog
        </Link>
        <p className="eyebrow">{product.categoryId?.categoryName || 'Product'}</p>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <div className="detail-price-row">
          <strong>{formatCurrency(product.price)}</strong>
          <span>{isOutOfStock ? 'Out of stock' : `${product.stock} in stock`}</span>
        </div>
        <form className="detail-actions" onSubmit={handleAddToCart}>
          <label>
            <span>Quantity</span>
            <input
              min="1"
              max={maxQuantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
              type="number"
              value={quantity}
            />
          </label>
          <button
            className="button button-primary"
            disabled={isOutOfStock || isSubmitting}
            type="submit"
          >
            {!isOutOfStock && !isSubmitting ? <ShoppingBag aria-hidden="true" size={16} /> : null}
            {isSubmitting ? 'Adding...' : isOutOfStock ? 'Unavailable' : 'Add to cart'}
          </button>
        </form>
        {error ? <p className="form-error">{error}</p> : null}
        {notice ? <p className="form-success">{notice}</p> : null}
      </div>
    </section>
  );
}
