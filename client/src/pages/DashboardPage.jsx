import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function DashboardPage() {
  const { isAdmin, user } = useAuth();

  return (
    <section className="dashboard-page">
      <div>
        <p className="eyebrow">{user?.role}</p>
        <h1>Hi, {user?.name}</h1>
        <p>What would you like to do today?</p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/catalog">
            Browse catalog
          </Link>
          <Link className="button button-secondary" to="/cart">
            View cart
          </Link>
          <Link className="button button-secondary" to="/orders">
            My orders
          </Link>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-item">
          <span>Account</span>
          <strong>{user?.email}</strong>
        </div>
        <div className="dashboard-item">
          <span>Role</span>
          <strong style={{ textTransform: 'capitalize' }}>{user?.role}</strong>
        </div>
        {isAdmin ? (
          <>
            <Link className="dashboard-item dashboard-link" to="/admin/categories">
              <span>Admin</span>
              <strong>Categories</strong>
            </Link>
            <Link className="dashboard-item dashboard-link" to="/admin/products">
              <span>Admin</span>
              <strong>Products</strong>
            </Link>
            <Link className="dashboard-item dashboard-link" to="/admin/orders">
              <span>Admin</span>
              <strong>Orders</strong>
            </Link>
          </>
        ) : null}
      </div>
    </section>
  );
}
