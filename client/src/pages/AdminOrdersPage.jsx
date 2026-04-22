import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllOrders, updateOrderStatus } from '../api/orders.js';
import { formatCurrency, formatDate, getApiError } from '../utils/format.js';

const ORDER_STATUSES = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['COD', 'Pending', 'Paid', 'Failed', 'Refunded'];

export default function AdminOrdersPage() {
  const [deliveryDrafts, setDeliveryDrafts] = useState({});
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [orders, setOrders] = useState([]);
  const [pendingOrderId, setPendingOrderId] = useState('');

  async function loadOrders() {
    setIsLoading(true);
    setError('');

    try {
      const nextOrders = await getAllOrders();
      setOrders(nextOrders);
      setDeliveryDrafts(
        Object.fromEntries(
          nextOrders.map((order) => [
            order._id,
            order.estimatedDeliveryDays ? String(order.estimatedDeliveryDays) : '',
          ]),
        ),
      );
    } catch (err) {
      setError(getApiError(err, 'Unable to load orders.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function updateStatus(order, field, value) {
    setError('');
    setNotice('');
    setPendingOrderId(order._id);

    try {
      const updatedOrder = await updateOrderStatus(order._id, { [field]: value });
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id
            ? { ...item, ...updatedOrder, user: item.user }
            : item,
        ),
      );
      if (field === 'estimatedDeliveryDays') {
        setDeliveryDrafts((current) => ({
          ...current,
          [order._id]: updatedOrder.estimatedDeliveryDays
            ? String(updatedOrder.estimatedDeliveryDays)
            : '',
        }));
      }
      setNotice('Order updated.');
    } catch (err) {
      setError(getApiError(err, 'Unable to update order.'));
    } finally {
      setPendingOrderId('');
    }
  }

  function updateDeliveryDraft(orderId, value) {
    setDeliveryDrafts((current) => ({
      ...current,
      [orderId]: value,
    }));
  }

  function saveDeliveryEstimate(order) {
    const rawValue = deliveryDrafts[order._id] ?? '';
    const value = rawValue === '' ? null : Number(rawValue);
    updateStatus(order, 'estimatedDeliveryDays', value);
  }

  return (
    <section className="admin-page">
      <div className="admin-page-header">
        <h1>Orders</h1>
        <p>View all customer orders and update their status.</p>
      </div>

      {error ? <p className="form-error wide-message">{error}</p> : null}
      {notice ? <p className="form-success wide-message">{notice}</p> : null}

      <div className="table-panel">
        <div className="table-header">
          <h2>All orders</h2>
          <span>{orders.length} total</span>
        </div>
        {isLoading ? (
          <p className="page-status compact">Loading...</p>
        ) : orders.length ? (
          <div className="responsive-table">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isPending = pendingOrderId === order._id;

                  return (
                    <tr key={order._id}>
                      <td>#{order._id.slice(-8).toUpperCase()}</td>
                      <td>
                        <div className="customer-cell">
                          <strong>{order.user?.name || '—'}</strong>
                          <span>{order.user?.email || '—'}</span>
                        </div>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>{formatCurrency(order.totalPrice)}</td>
                      <td>
                        <div className="delivery-editor">
                          <label>
                            <span className="sr-only">Estimated delivery days</span>
                            <input
                              className="inline-input delivery-days-input"
                              disabled={isPending}
                              max="60"
                              min="1"
                              onChange={(event) =>
                                updateDeliveryDraft(order._id, event.target.value)
                              }
                              placeholder="Days"
                              type="number"
                              value={deliveryDrafts[order._id] ?? ''}
                            />
                          </label>
                          <button
                            className="text-button"
                            disabled={isPending}
                            type="button"
                            onClick={() => saveDeliveryEstimate(order)}
                          >
                            Save
                          </button>
                          <small>
                            {order.estimatedDeliveryDate
                              ? `By ${formatDate(order.estimatedDeliveryDate)}`
                              : 'Not set'}
                          </small>
                        </div>
                      </td>
                      <td>
                        <select
                          className="inline-select"
                          disabled={isPending}
                          value={order.orderStatus}
                          onChange={(event) =>
                            updateStatus(order, 'orderStatus', event.target.value)
                          }
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          className="inline-select"
                          disabled={isPending}
                          value={order.paymentStatus}
                          onChange={(event) =>
                            updateStatus(order, 'paymentStatus', event.target.value)
                          }
                        >
                          {PAYMENT_STATUSES.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <Link className="text-button link-button" to={`/orders/${order._id}`}>
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">No orders yet.</p>
        )}
      </div>
    </section>
  );
}
