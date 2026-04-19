import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../api/orders.js';
import { formatCurrency, getApiError } from '../utils/format.js';

export default function MyOrdersPage() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState([]);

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

  return (
    <section className="workspace-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Orders</p>
          <h1>My orders</h1>
          <p>Track order status and review previous purchases.</p>
        </div>
        <Link className="button button-secondary" to="/catalog">
          Browse catalog
        </Link>
      </div>

      {error ? <p className="form-error wide-message">{error}</p> : null}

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
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>{formatCurrency(order.totalPrice)}</td>
                    <td>
                      <span className="status active">{order.orderStatus}</span>
                    </td>
                    <td>{order.paymentStatus}</td>
                    <td>
                      <Link className="text-button link-button" to={`/orders/${order._id}`}>
                        View
                      </Link>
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
