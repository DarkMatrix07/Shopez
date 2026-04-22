import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, PackageSearch, ShoppingBag, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const navLinkClass = ({ isActive }) =>
  [
    'rounded-lg px-3 py-2 text-sm font-semibold no-underline transition',
    isActive
      ? 'bg-white text-emerald-950 shadow-sm shadow-stone-950/5'
      : 'text-stone-600 hover:bg-white hover:text-stone-950',
  ].join(' ');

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
          <span className="text-base">ShopEZ</span>
        </Link>

        {isAuthenticated ? (
          <nav className="main-nav" aria-label="Primary navigation">
            <NavLink className={navLinkClass} to="/catalog">
              Catalog
            </NavLink>
            <NavLink className={navLinkClass} to="/orders">
              Orders
            </NavLink>
          </nav>
        ) : null}

        <div className="header-actions">
          {isAuthenticated ? (
            <>
              {isAdmin ? (
                <Link className="button button-admin" to="/admin/categories">
                  <LayoutDashboard aria-hidden="true" size={16} />
                  Admin
                </Link>
              ) : null}
              <Link className="cart-link" to="/cart">
                <ShoppingBag aria-hidden="true" size={17} />
                <span>{cart.totalItems || 0}</span>
              </Link>
              <Link className="user-chip" to="/dashboard">
                <UserRound aria-hidden="true" className="inline-block" size={15} /> {user?.name}
              </Link>
              <button className="button button-secondary" type="button" onClick={handleLogout}>
                <LogOut aria-hidden="true" size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="button button-secondary" to="/login">
                Login
              </Link>
              <Link className="button button-primary" to="/register">
                <PackageSearch aria-hidden="true" size={16} />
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
