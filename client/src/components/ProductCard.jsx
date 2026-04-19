import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/format.js';

export default function ProductCard({ onAddToCart, product }) {
  const categoryName = product.categoryId?.categoryName || 'Uncategorized';
  const isOutOfStock = product.stock < 1;

  return (
    <article className="product-card">
      <Link className="product-image-link" to={`/products/${product._id}`}>
        <img src={product.imageUrl} alt={product.name} />
      </Link>
      <div className="product-card-body">
        <p className="product-category">{categoryName}</p>
        <h3>
          <Link to={`/products/${product._id}`}>{product.name}</Link>
        </h3>
        <p>{product.description}</p>
        <div className="product-card-meta">
          <strong>{formatCurrency(product.price)}</strong>
          <span>{isOutOfStock ? 'Out of stock' : `${product.stock} in stock`}</span>
        </div>
        <button
          className="button button-primary full-width"
          disabled={isOutOfStock}
          type="button"
          onClick={() => onAddToCart(product)}
        >
          {isOutOfStock ? 'Unavailable' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}
