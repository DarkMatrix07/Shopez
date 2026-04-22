import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Boxes,
  FolderTree,
  LogOut,
  ReceiptText,
  Store,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const adminLinks = [
  { icon: FolderTree, label: 'Categories', to: '/admin/categories' },
  { icon: Boxes, label: 'Products', to: '/admin/products' },
  { icon: ReceiptText, label: 'Orders', to: '/admin/orders' },
  { icon: UsersRound, label: 'Users', to: '/admin/users' },
];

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
          {adminLinks.map(({ icon: Icon, label, to }) => (
            <NavLink className="inline-flex items-center gap-2" key={to} to={to}>
              <Icon aria-hidden="true" size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <span>{user?.name}</span>
            <small>{user?.email}</small>
          </div>
          <Link className="admin-footer-link" to="/catalog">
            <Store aria-hidden="true" className="mr-2 inline-block" size={15} />
            Back to store
          </Link>
          <button className="admin-footer-link admin-footer-btn" type="button" onClick={handleLogout}>
            <LogOut aria-hidden="true" className="mr-2 inline-block" size={15} />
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
