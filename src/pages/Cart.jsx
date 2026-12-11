import { useCart } from "../context/CartContext.jsx";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import calculateCartTotals from "../utils/calculateCartTotals.js";
import ApiErrorPopup from "../components/common/ApiErrorPopup.jsx";
import "./Cart.css";

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function Cart() {
  const navigate = useNavigate();
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    apiError,
    setApiError,
  } = useCart();

  const { subtotal, deliveryCharge, grandTotal } =
    calculateCartTotals(cartItems);

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  // Empty cart
  if (cartItems.length === 0) {
    return (
      <main className="cart-page">
        {apiError && (
          <ApiErrorPopup
            message={apiError.message}
            statusCode={apiError.statusCode}
            onClose={() => setApiError(null)}
          />
        )}
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your Cart is Empty</h2>
          <p>Add some products to continue shopping.</p>

          <Link to="/products" className="cart-shop-btn">
            Start Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <section className="cart-hero-banner">
        <div className="cart-hero-content">
          <div className="cart-hero-badge">
            <span>🛒</span> YOUR CART
          </div>

          <h1>My Shopping Cart</h1>

          <p>Review your items and get everything ready for delivery.</p>

          <div className="cart-progress">
            <span className="progress-step">
              <svg viewBox="0 0 24 24">
                <path d="M1 3h2l2.5 12h13l3-9H5" />
                <circle cx="8" cy="19" r="1.5" />
                <circle cx="18" cy="19" r="1.5" />
              </svg>
              Cart
            </span>

            <span className="progress-arrow">→</span>

            <span className="progress-step">
              <svg viewBox="0 0 24 24">
                <path d="M2 6h13v12H2z" />
                <path d="M15 10h4l3 4v4h-7z" />
                <circle cx="7" cy="19" r="2" />
                <circle cx="18" cy="19" r="2" />
              </svg>
              Delivery Details
            </span>

            <span className="progress-arrow">→</span>

            <span className="progress-step">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
              </svg>
              Order Confirmation
            </span>
          </div>
        </div>
      </section>

      <div className="cart-layout">
        {/* Cart Items */}
        <section className="cart-items">
          <div className="cart-items-header">
            <h2>
              <svg viewBox="0 0 24 24">
                <path d="M3 3h2l2.5 12h11l3-9H6" />
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
              </svg>
              Your Cart Items ({cartItems.length})
            </h2>
          </div>

          <div className="cart-items-list">
            {cartItems.map((item) => (
              <article
                className="cart-item"
                key={`${item.id}-${item.variationId ?? "simple"}`}
              >
                <div className="cart-item-image">
                  <img
                    src={item.image || "/placeholder-product.png"}
                    alt={item.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = "/placeholder-product.png";
                    }}
                  />
                </div>

                <div className="cart-item-info">
                  <h3>{item.name}</h3>

                  <span className="cart-stock-status">
                    <span>✓</span> In Stock
                  </span>

                  <p className="cart-item-price">
                    {formatCurrency(item.price)}
                  </p>
                </div>

                <div className="cart-item-quantity">
                  <button
                    type="button"
                    onClick={() => decreaseQuantity(item.id)}
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() => increaseQuantity(item.id)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <strong className="cart-item-total">
                  {formatCurrency(item.price * item.quantity)}
                </strong>

                <button
                  type="button"
                  className="cart-remove-icon"
                  onClick={() =>
                    removeFromCart(item.id, item.variationId ?? null)
                  }
                  aria-label={`Remove ${item.name}`}
                  title="Remove product"
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="m19 6-1 14H6L5 6" />
                    <path d="M10 11v5M14 11v5" />
                  </svg>
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Order Summary */}
        <aside className="cart-summary">
          <div className="cart-summary-header">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M8 8h8M8 12h8M8 16h4" />
            </svg>
            <h2>Order Summary</h2>
          </div>

          <div className="cart-summary-body">
            <div className="summary-row">
              <span>Subtotal ({totalQuantity} items)</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery Charge</span>
              <strong>{formatCurrency(deliveryCharge)}</strong>
            </div>

            <div className="summary-divider" />

            <div className="summary-row grand-total">
              <span>Grand Total</span>
              <strong>{formatCurrency(grandTotal)}</strong>
            </div>

            <div className="delivery-benefit">
              <svg viewBox="0 0 24 24">
                <path d="M2 6h13v12H2z" />
                <path d="M15 10h4l3 4v4h-7z" />
                <circle cx="7" cy="19" r="2" />
                <circle cx="18" cy="19" r="2" />
              </svg>
              <span>Delivery charges are included in your total.</span>
            </div>

            <div className="secure-shopping">
              <svg viewBox="0 0 24 24">
                <path d="M12 2 4 5v6c0 5 3.4 9 8 11 4.6-2 8-6 8-11V5z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>Secure &amp; Safe Shopping</span>
            </div>
          </div>
        </aside>
        <div className="cart-actions">
          <button
            type="button"
            className="continue-shopping-btn"
            onClick={() => navigate("/")}
          >
            ← Continue Shopping
          </button>

          <button
            type="button"
            className="proceed-checkout-btn"
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout →
          </button>
        </div>
      </div>
    </main>
  );
}

export default Cart;
