import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <Link className="admin-brand" to="/admin/categories">
            <span className="brand-mark">S</span>
            <span>ShopEZ</span>
          </Link>
          <p className="admin-sidebar-section">Admin Panel</p>
        </div>

        <nav className="admin-sidebar-nav">
          <NavLink to="/admin/categories">Categories</NavLink>
          <NavLink to="/admin/products">Products</NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
          <NavLink to="/admin/users">Users</NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <span>{user?.name}</span>
            <small>{user?.email}</small>
          </div>
          <Link className="admin-footer-link" to="/catalog">
            ← Back to store
          </Link>
          <button className="admin-footer-link admin-footer-btn" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
