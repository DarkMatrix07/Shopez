import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, ShieldAlert, XCircle } from 'lucide-react';
import { cancelOrder, getOrder } from '../api/orders.js';
import OrderStatusTracker from '../components/OrderStatusTracker.jsx';
import { formatCurrency, formatDate, formatDateTime, getApiError } from '../utils/format.js';

export default function OrderDetailPage() {
  const [actionError, setActionError] = useState('');
  const [error, setError] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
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

  async function confirmCancelOrder() {
    setActionError('');
    setIsCancelling(true);

    try {
      const updatedOrder = await cancelOrder(order._id);
      setOrder((current) => ({ ...current, ...updatedOrder }));
      setShowCancelConfirm(false);
    } catch (err) {
      setActionError(getApiError(err, 'Unable to cancel order.'));
    } finally {
      setIsCancelling(false);
    }
  }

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
          <p>Placed on {formatDateTime(order.createdAt)}.</p>
        </div>
        <div className="page-heading-actions">
          {order.canCancel ? (
            <button
              className="button button-secondary danger-outline"
              disabled={isCancelling}
              type="button"
              onClick={() => setShowCancelConfirm(true)}
            >
              {!isCancelling ? <XCircle aria-hidden="true" size={16} /> : null}
              {isCancelling ? 'Cancelling...' : 'Cancel order'}
            </button>
          ) : null}
          <Link className="button button-secondary" to="/orders">
            <ArrowLeft aria-hidden="true" size={16} />
            My orders
          </Link>
        </div>
      </div>

      {isSuccess ? <p className="form-success wide-message">Order placed successfully.</p> : null}
      {actionError ? <p className="form-error wide-message">{actionError}</p> : null}

      {showCancelConfirm && order.canCancel ? (
        <div className="cancellation-card">
          <div>
            <span className="cancellation-icon">
              <ShieldAlert aria-hidden="true" size={18} />
            </span>
          </div>
          <div>
            <h2>Cancel this order?</h2>
            <p>
              This will stop order #{order._id.slice(-8).toUpperCase()} and restore the reserved stock.
              You can cancel only within the 6-hour window before shipping.
            </p>
            <div className="cancellation-actions">
              <button
                className="button button-secondary danger-outline"
                disabled={isCancelling}
                type="button"
                onClick={confirmCancelOrder}
              >
                {isCancelling ? 'Cancelling...' : 'Confirm cancellation'}
              </button>
              <button
                className="button button-secondary"
                disabled={isCancelling}
                type="button"
                onClick={() => setShowCancelConfirm(false)}
              >
                Keep order
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {order.orderStatus === 'Cancelled' ? (
        <div className="cancellation-card confirmed">
          <div>
            <span className="cancellation-icon">
              <XCircle aria-hidden="true" size={18} />
            </span>
          </div>
          <div>
            <h2>Cancellation confirmed</h2>
            <p>
              Order #{order._id.slice(-8).toUpperCase()} was cancelled on {formatDateTime(order.cancelledAt)}.
              The order items are no longer reserved for shipment.
            </p>
          </div>
        </div>
      ) : null}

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
          <h2 className="flex items-center gap-2">
            <CalendarClock aria-hidden="true" size={18} />
            Tracking
          </h2>
          <OrderStatusTracker status={order.orderStatus} />
          <div className="summary-row">
            <span>Status</span>
            <strong>{order.orderStatus}</strong>
          </div>
          <div className="summary-row">
            <span>Expected delivery</span>
            <strong>{formatDate(order.estimatedDeliveryDate)}</strong>
          </div>
          <div className="summary-row">
            <span>Payment</span>
            <strong>{order.paymentStatus}</strong>
          </div>
          {order.orderStatus === 'Cancelled' ? (
            <div className="summary-row">
              <span>Cancelled on</span>
              <strong>{formatDateTime(order.cancelledAt)}</strong>
            </div>
          ) : (
            <div className="summary-row">
              <span>Cancellation</span>
              <strong>
                {order.canCancel
                  ? `Open until ${formatDateTime(order.cancellationDeadline)}`
                  : 'Closed'}
              </strong>
            </div>
          )}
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
