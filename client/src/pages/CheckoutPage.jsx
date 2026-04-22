import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole, MapPin, PackageCheck } from 'lucide-react';
import { createOrder } from '../api/orders.js';
import { useCart } from '../context/CartContext.jsx';
import { formatCurrency, getApiError } from '../utils/format.js';

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  addressLine: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

export default function CheckoutPage() {
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { cart, refreshCart } = useCart();

  const hasItems = cart.items.length > 0;

  function updateAddress(event) {
    const { name, value } = event.target;
    setAddress((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const order = await createOrder({
        shippingAddress: address,
        paymentStatus: 'COD',
      });
      await refreshCart();
      navigate(`/orders/${order._id}`, {
        replace: true,
        state: {
          orderPlaced: true,
        },
      });
    } catch (err) {
      setError(getApiError(err, 'Unable to place order.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!hasItems) {
    return (
      <section className="cart-page">
        <div className="empty-state large">
          <p className="eyebrow">Checkout</p>
          <h1>Your cart is empty</h1>
          <p>Add products before placing an order.</p>
          <Link className="button button-primary" to="/catalog">
            Browse products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1>Place order</h1>
          <p>Confirm delivery details, review the total, and place the order securely.</p>
        </div>
        <Link className="button button-secondary" to="/cart">
          Back to cart
        </Link>
      </div>

      <div className="checkout-layout">
        <form className="workspace-form" onSubmit={handleSubmit}>
          <h2 className="flex items-center gap-2">
            <MapPin aria-hidden="true" size={18} />
            Shipping details
          </h2>
          <label>
            <span>Full name</span>
            <input
              autoComplete="name"
              name="fullName"
              onChange={updateAddress}
              required
              type="text"
              value={address.fullName}
            />
          </label>
          <label>
            <span>Phone</span>
            <input
              autoComplete="tel"
              name="phone"
              onChange={updateAddress}
              required
              type="tel"
              value={address.phone}
            />
          </label>
          <label>
            <span>Address</span>
            <textarea
              autoComplete="street-address"
              name="addressLine"
              onChange={updateAddress}
              required
              rows="4"
              value={address.addressLine}
            />
          </label>
          <div className="form-row">
            <label>
              <span>City</span>
              <input
                autoComplete="address-level2"
                name="city"
                onChange={updateAddress}
                required
                type="text"
                value={address.city}
              />
            </label>
            <label>
              <span>State</span>
              <input
                autoComplete="address-level1"
                name="state"
                onChange={updateAddress}
                required
                type="text"
                value={address.state}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              <span>Postal code</span>
              <input
                autoComplete="postal-code"
                name="postalCode"
                onChange={updateAddress}
                required
                type="text"
                value={address.postalCode}
              />
            </label>
            <label>
              <span>Country</span>
              <input
                autoComplete="country-name"
                name="country"
                onChange={updateAddress}
                required
                type="text"
                value={address.country}
              />
            </label>
          </div>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="button button-primary full-width" disabled={isSubmitting} type="submit">
            {!isSubmitting ? <LockKeyhole aria-hidden="true" size={16} /> : null}
            {isSubmitting ? 'Placing order...' : 'Place order'}
          </button>
        </form>

        <aside className="cart-summary order-summary">
          <h2 className="flex items-center gap-2">
            <PackageCheck aria-hidden="true" size={18} />
            Order summary
          </h2>
          <div className="summary-list">
            {cart.items.map((item) => (
              <div className="summary-item" key={item.product?._id}>
                <img src={item.product?.imageUrl} alt="" />
                <div>
                  <strong>{item.product?.name}</strong>
                  <span>
                    {item.quantity} x {formatCurrency(item.product?.price)}
                  </span>
                </div>
                <em>{formatCurrency(item.subtotal)}</em>
              </div>
            ))}
          </div>
          <div className="summary-row">
            <span>Payment</span>
            <strong>Cash on delivery</strong>
          </div>
          <div className="summary-row">
            <span>Items</span>
            <strong>{cart.totalItems}</strong>
          </div>
          <div className="summary-row">
            <span>Total</span>
            <strong>{formatCurrency(cart.totalAmount)}</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}
