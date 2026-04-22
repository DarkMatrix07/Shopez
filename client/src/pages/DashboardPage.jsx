import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Boxes,
  FolderTree,
  PackageSearch,
  ReceiptText,
  ShoppingBag,
  Truck,
  UsersRound,
} from 'lucide-react';
import { getMyOrders } from '../api/orders.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatCurrency, formatDate, formatDateTime, getApiError } from '../utils/format.js';

const adminLinks = [
  { icon: FolderTree, label: 'Categories', to: '/admin/categories' },
  { icon: Boxes, label: 'Products', to: '/admin/products' },
  { icon: ReceiptText, label: 'Orders', to: '/admin/orders' },
  { icon: UsersRound, label: 'Users', to: '/admin/users' },
];

export default function DashboardPage() {
  const { isAdmin, user } = useAuth();
  const { cart } = useCart();
  const [error, setError] = useState('');
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [orders, setOrders] = useState([]);

  const firstName = user?.name?.split(' ')[0] || 'there';
  const latestOrder = orders[0];
  const activeOrders = useMemo(
    () => orders.filter((order) => !['Delivered', 'Cancelled'].includes(order.orderStatus)),
    [orders],
  );

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      setIsLoadingOrders(true);
      setError('');

      try {
        const nextOrders = await getMyOrders();
        if (!isMounted) return;
        setOrders(nextOrders);
      } catch (err) {
        if (!isMounted) return;
        setError(getApiError(err, 'Unable to load order activity.'));
      } finally {
        if (isMounted) setIsLoadingOrders(false);
      }
    }

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="dashboard-page">
      <div className="dashboard-hero">
        <p className="eyebrow">Dashboard</p>
        <h1>Hi, {firstName}</h1>
        <p>Continue shopping, review your cart, or track the orders that are still moving.</p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/catalog">
            <PackageSearch aria-hidden="true" size={16} />
            Browse catalog
          </Link>
          <Link className="button button-secondary" to="/cart">
            <ShoppingBag aria-hidden="true" size={16} />
            View cart
          </Link>
          <Link className="button button-secondary" to="/orders">
            <ReceiptText aria-hidden="true" size={16} />
            My orders
          </Link>
        </div>
      </div>

      <div className="dashboard-grid">
        <Link className="dashboard-item dashboard-link dashboard-feature-card" to="/cart">
          <span className="inline-flex items-center gap-2">
            <ShoppingBag aria-hidden="true" size={15} />
            Cart
          </span>
          <strong>{cart.totalItems || 0} item{cart.totalItems === 1 ? '' : 's'}</strong>
          <small>{formatCurrency(cart.totalAmount)} ready for checkout</small>
        </Link>

        <Link className="dashboard-item dashboard-link" to={latestOrder ? `/orders/${latestOrder._id}` : '/catalog'}>
          <span className="inline-flex items-center gap-2">
            <Truck aria-hidden="true" size={15} />
            Latest order
          </span>
          {isLoadingOrders ? (
            <>
              <strong>Loading activity</strong>
              <small>Checking your latest orders.</small>
            </>
          ) : latestOrder ? (
            <>
              <strong>#{latestOrder._id.slice(-8).toUpperCase()}</strong>
              <small>
                {latestOrder.orderStatus} · Expected {formatDate(latestOrder.estimatedDeliveryDate)}
              </small>
            </>
          ) : (
            <>
              <strong>No orders yet</strong>
              <small>Start with the catalog and place your first order.</small>
            </>
          )}
        </Link>

        <div className="dashboard-item">
          <span className="inline-flex items-center gap-2">
            <ReceiptText aria-hidden="true" size={15} />
            Order activity
          </span>
          <strong>{activeOrders.length} active</strong>
          <small>
            {latestOrder?.canCancel
              ? `Latest order can be cancelled until ${formatDateTime(latestOrder.cancellationDeadline)}`
              : 'Placed orders can be cancelled within 6 hours before shipping.'}
          </small>
        </div>

        {error ? <p className="form-error">{error}</p> : null}

        {isAdmin ? (
          <div className="dashboard-admin-panel">
            <div>
              <p className="eyebrow">Admin shortcuts</p>
              <h2>Manage the store</h2>
            </div>
            <div className="dashboard-admin-links">
              {adminLinks.map(({ icon: Icon, label, to }) => (
                <Link className="dashboard-admin-link" key={to} to={to}>
                  <Icon aria-hidden="true" size={16} />
                  {label}
                  <ArrowRight aria-hidden="true" size={15} />
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
