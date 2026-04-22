import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageSearch, XCircle } from 'lucide-react';
import { cancelOrder, getMyOrders } from '../api/orders.js';
import { formatCurrency, formatDate, getApiError } from '../utils/format.js';

export default function MyOrdersPage() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [orders, setOrders] = useState([]);
  const [pendingOrderId, setPendingOrderId] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      setIsLoading(true);
      setError('');

      try {
        const nextOrders = await getMyOrders();
        if (!isMounted) return;
        setOrders(nextOrders);
      } catch (err) {
        if (!isMounted) return;
        setError(getApiError(err, 'Unable to load orders.'));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleCancelOrder(order) {
    if (!window.confirm('Cancel this order?')) return;

    setError('');
    setNotice('');
    setPendingOrderId(order._id);

    try {
      const updatedOrder = await cancelOrder(order._id);
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id ? { ...item, ...updatedOrder } : item,
        ),
      );
      setNotice('Order cancelled.');
    } catch (err) {
      setError(getApiError(err, 'Unable to cancel order.'));
    } finally {
      setPendingOrderId('');
    }
  }

  return (
    <section className="workspace-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Orders</p>
          <h1>My orders</h1>
          <p>Track delivery estimates, review payment status, and cancel eligible orders.</p>
        </div>
        <Link className="button button-secondary" to="/catalog">
          <PackageSearch aria-hidden="true" size={16} />
          Browse catalog
        </Link>
      </div>

      {error ? <p className="form-error wide-message">{error}</p> : null}
      {notice ? <p className="form-success wide-message">{notice}</p> : null}

      <div className="table-panel">
        <div className="table-header">
          <h2>Order history</h2>
          <span>{orders.length} total</span>
        </div>
        {isLoading ? (
          <p className="page-status compact">Loading orders...</p>
        ) : orders.length ? (
          <div className="responsive-table">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Expected delivery</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-8).toUpperCase()}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatDate(order.estimatedDeliveryDate)}</td>
                    <td>{formatCurrency(order.totalPrice)}</td>
                    <td>
                      <span
                        className={`status ${
                          order.orderStatus === 'Cancelled' ? 'inactive' : 'active'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>{order.paymentStatus}</td>
                    <td>
                      <div className="row-actions">
                        <Link className="text-button link-button" to={`/orders/${order._id}`}>
                          View
                        </Link>
                        {order.canCancel ? (
                          <button
                            className="text-button danger"
                            disabled={pendingOrderId === order._id}
                            type="button"
                            onClick={() => handleCancelOrder(order)}
                          >
                            <XCircle aria-hidden="true" className="mr-1 inline-block" size={14} />
                            Cancel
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
          <div className="empty-state large">
            <h2>No orders yet</h2>
            <p>Place an order from your cart to start tracking.</p>
            <Link className="button button-primary" to="/catalog">
              Browse products
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
