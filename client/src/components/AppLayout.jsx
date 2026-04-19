import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function AppLayout() {
  const { isAdmin, isAuthenticated, logout, user } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="ShopEZ home">
          <span className="brand-mark">S</span>
          <span>ShopEZ</span>
        </Link>

        <nav className="main-nav" aria-label="Primary navigation">
          <NavLink to="/">Home</NavLink>
          {isAuthenticated ? <NavLink to="/catalog">Catalog</NavLink> : null}
          {isAuthenticated ? <NavLink to="/orders">My Orders</NavLink> : null}
        </nav>

        <div className="header-actions">
          {isAuthenticated ? (
            <>
              {isAdmin ? (
                <Link className="button button-admin" to="/admin/categories">
                  Admin Panel
                </Link>
              ) : null}
              <Link className="cart-link" to="/cart">
                Cart <span>{cart.totalItems || 0}</span>
              </Link>
              <Link className="user-chip" to="/dashboard">{user?.name}</Link>
              <button className="button button-secondary" type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="button button-secondary" to="/login">
                Login
              </Link>
              <Link className="button button-primary" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
