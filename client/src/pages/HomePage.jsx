import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const firstName = user?.name?.split(' ')[0];

  return (
    <div className="home-page">
      <div className="home-hero">
        <div className="home-hero-inner">
          {isAuthenticated ? (
            <>
              <h1>Welcome back, {firstName}.</h1>
              <p>Ready to shop? Your cart and orders are waiting.</p>
              <div className="hero-actions">
                <Link className="button button-primary" to="/catalog">Browse catalog</Link>
                <Link className="button button-secondary" to="/orders">My orders</Link>
                <Link className="button button-secondary" to="/cart">View cart</Link>
              </div>
            </>
          ) : (
            <>
              <p className="home-tag">ShopEZ</p>
              <h1>Everything you need, delivered.</h1>
              <p>Shop electronics, fashion, home goods, and accessories — all in one place.</p>
              <div className="hero-actions">
                <Link className="button button-primary" to="/register">Create account</Link>
                <Link className="button button-secondary" to="/login">Sign in</Link>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="home-features">
        <div className="home-feature">
          <strong>Wide selection</strong>
          <p>Electronics, fashion, home goods, accessories, and more across multiple categories.</p>
        </div>
        <div className="home-feature">
          <strong>Easy checkout</strong>
          <p>Add items to your cart and place an order in just a few steps.</p>
        </div>
        <div className="home-feature">
          <strong>Order tracking</strong>
          <p>Follow every order from the moment it's placed through to delivery.</p>
        </div>
      </div>
    </div>
  );
}
