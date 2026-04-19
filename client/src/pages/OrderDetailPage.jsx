import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getOrder } from '../api/orders.js';
import OrderStatusTracker from '../components/OrderStatusTracker.jsx';
import { formatCurrency, getApiError } from '../utils/format.js';

export default function OrderDetailPage() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const { id } = useParams();
  const location = useLocation();
  const isSuccess = Boolean(location.state?.orderPlaced);

  useEffect(() => {
    let isMounted = true;

    async function loadOrder() {
      setIsLoading(true);
      setError('');

      try {
        const nextOrder = await getOrder(id);
        if (!isMounted) return;
        setOrder(nextOrder);
      } catch (err) {
        if (!isMounted) return;
        setError(getApiError(err, 'Unable to load order.'));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return <p className="page-status">Loading order...</p>;
  }

  if (error || !order) {
    return (
      <section className="workspace-page">
        <p className="form-error wide-message">{error || 'Order not found.'}</p>
        <Link className="button button-secondary" to="/orders">
          Back to orders
        </Link>
      </section>
    );
  }

  return (
    <section className="workspace-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{isSuccess ? 'Order placed' : 'Order detail'}</p>
          <h1>#{order._id.slice(-8).toUpperCase()}</h1>
          <p>Placed on {new Date(order.createdAt).toLocaleString()}.</p>
        </div>
        <Link className="button button-secondary" to="/orders">
          My orders
        </Link>
      </div>

      {isSuccess ? <p className="form-success wide-message">Order placed successfully.</p> : null}

      <div className="order-detail-grid">
        <div className="table-panel">
          <div className="table-header">
            <h2>Items</h2>
            <span>{order.products.length} lines</span>
          </div>
          <div className="order-lines">
            {order.products.map((item) => (
              <article className="summary-item expanded" key={`${item.product}-${item.name}`}>
                <img src={item.imageUrl} alt="" />
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    {item.quantity} x {formatCurrency(item.priceAtPurchase)}
                  </span>
                </div>
                <em>{formatCurrency(item.quantity * item.priceAtPurchase)}</em>
              </article>
            ))}
          </div>
        </div>

        <aside className="cart-summary">
          <h2>Tracking</h2>
          <OrderStatusTracker status={order.orderStatus} />
          <div className="summary-row">
            <span>Status</span>
            <strong>{order.orderStatus}</strong>
          </div>
          <div className="summary-row">
            <span>Payment</span>
            <strong>{order.paymentStatus}</strong>
          </div>
          <div className="summary-row">
            <span>Total</span>
            <strong>{formatCurrency(order.totalPrice)}</strong>
          </div>
        </aside>

        <div className="table-panel address-panel">
          <div className="table-header">
            <h2>Shipping address</h2>
          </div>
          <address>
            <strong>{order.shippingAddress.fullName}</strong>
            <span>{order.shippingAddress.phone}</span>
            <span>{order.shippingAddress.addressLine}</span>
            <span>
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.postalCode}
            </span>
            <span>{order.shippingAddress.country}</span>
          </address>
        </div>
      </div>
    </section>
  );
}
