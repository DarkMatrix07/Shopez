import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatCurrency, getApiError } from '../utils/format.js';

export default function CartPage() {
  const { cart, clear, isCartLoading, removeItem, updateItem } = useCart();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingProductId, setPendingProductId] = useState('');

  async function handleQuantityChange(productId, quantity) {
    setError('');
    setNotice('');
    setPendingProductId(productId);

    try {
      await updateItem(productId, quantity);
      setNotice('Cart updated.');
    } catch (err) {
      setError(getApiError(err, 'Unable to update cart.'));
    } finally {
      setPendingProductId('');
    }
  }

  async function handleRemove(productId) {
    setError('');
    setNotice('');
    setPendingProductId(productId);

    try {
      await removeItem(productId);
      setNotice('Item removed.');
    } catch (err) {
      setError(getApiError(err, 'Unable to remove item.'));
    } finally {
      setPendingProductId('');
    }
  }

  async function handleClear() {
    setError('');
    setNotice('');

    try {
      await clear();
      setNotice('Cart cleared.');
    } catch (err) {
      setError(getApiError(err, 'Unable to clear cart.'));
    }
  }

  if (isCartLoading) {
    return <p className="page-status">Loading cart...</p>;
  }

  const hasItems = cart.items.length > 0;

  return (
    <section className="cart-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Cart</p>
          <h1>Shopping cart</h1>
          <p>Review quantities, remove extras, and continue to a focused checkout.</p>
        </div>
        <Link className="button button-secondary" to="/catalog">
          Continue shopping
        </Link>
      </div>

      {error ? <p className="form-error wide-message">{error}</p> : null}
      {notice ? <p className="form-success wide-message">{notice}</p> : null}

      {hasItems ? (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => {
              const product = item.product;
              const productId = product?._id;
              const isPending = pendingProductId === productId;

              return (
                <article className="cart-item" key={productId}>
                  <img src={product?.imageUrl} alt={product?.name || 'Product'} />
                  <div className="cart-item-copy">
                    <p className="product-category">{product?.categoryId?.categoryName || 'Product'}</p>
                    <h2>{product?.name}</h2>
                    <span>{formatCurrency(product?.price)}</span>
                  </div>
                  <div className="cart-item-controls">
                    <label>
                      <span>Quantity</span>
                      <input
                        min="1"
                        max={product?.stock || item.quantity}
                        type="number"
                        value={item.quantity}
                        onChange={(event) =>
                          handleQuantityChange(productId, Number(event.target.value))
                        }
                      />
                    </label>
                    <strong>{formatCurrency(item.subtotal)}</strong>
                    <button
                      className="text-button danger"
                      disabled={isPending}
                      type="button"
                      onClick={() => handleRemove(productId)}
                    >
                      <Trash2 aria-hidden="true" className="mr-1 inline-block" size={14} />
                      Remove
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="cart-summary">
            <h2>Summary</h2>
            <div className="summary-row">
              <span>Items</span>
              <strong>{cart.totalItems}</strong>
            </div>
            <div className="summary-row">
              <span>Total</span>
              <strong>{formatCurrency(cart.totalAmount)}</strong>
            </div>
            <Link className="button button-primary full-width" to="/checkout">
              Checkout
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
            <button className="button button-secondary full-width" type="button" onClick={handleClear}>
              Clear cart
            </button>
          </aside>
        </div>
      ) : (
        <div className="empty-state large">
          <h2>Your cart is empty</h2>
          <p>Add products from the catalog to start an order.</p>
          <Link className="button button-primary" to="/catalog">
            Browse products
          </Link>
        </div>
      )}
    </section>
  );
}
