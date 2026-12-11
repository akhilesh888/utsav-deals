import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";
import calculateCartTotals from "../../utils/calculateCartTotals.js";
import formatPrice from "../../utils/formatPrice.js";
import "./MiniCart.css";

function MiniCart() {
  const {
    cartItems,
    isMiniCartOpen,
    lastAddedProduct,
    closeMiniCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  if (!isMiniCartOpen) {
    return null;
  }

  const { subtotal } = calculateCartTotals(cartItems);

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <div className="mini-cart-backdrop" onClick={closeMiniCart}>
      <section
        className="mini-cart"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart confirmation"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Success Heading */}
        <div className="mini-cart-header">
          <div className="mini-cart-message">
            <div className="mini-cart-success">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="m7.5 12 3 3 6-6" />
              </svg>
              <strong>Success!</strong>
            </div>

            <h3>Your Shopping Cart</h3>
          </div>

          <button
            type="button"
            className="mini-cart-close"
            onClick={closeMiniCart}
            aria-label="Close mini cart"
          >
            ×
          </button>
        </div>

        <div className="mini-cart-divider" />

        {/* Recently Added Product */}
        {/* All Cart Products */}
        <div className="mini-cart-items">
          {cartItems.length > 0 ? (
            cartItems.map((item, index) => (
              <div
                className="mini-cart-item"
                key={
                  item.cartKey || `${item.id}-${item.variationId ?? "simple"}`
                }
              >
                <div className="mini-cart-product">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src =
                        "https://placehold.co/100x100?text=Product";
                    }}
                  />

                  <div className="mini-cart-product-info">
                    <h4>{item.name}</h4>

                    {item.variationWeight && (
                      <p>Weight: {item.variationWeight}</p>
                    )}

                    <div className="mini-cart-product-bottom">
                      <div className="mini-cart-price">
                        <p>
                          {formatPrice(item.price)} × {item.quantity}
                        </p>
                        <strong>
                          {formatPrice(item.price * item.quantity)}
                        </strong>
                      </div>

                      <div className="mini-cart-quantity">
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
                          disabled={
                            !item.inStock ||
                            (item.maxQuantity != null &&
                              item.quantity >= item.maxQuantity)
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>

                        <button
                          type="button"
                          className="mini-cart-remove"
                          onClick={() =>
                            removeFromCart(item.id, item.variationId ?? null)
                          }
                          aria-label="Remove product"
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {index < cartItems.length - 1 && (
                  <div className="mini-cart-divider" />
                )}
              </div>
            ))
          ) : (
            <div className="mini-cart-empty">
              <div className="mini-cart-empty-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
                  <circle cx="10" cy="20" r="1" />
                  <circle cx="18" cy="20" r="1" />
                </svg>
              </div>

              <h3>Your cart is empty</h3>
              <p>Looks like you haven't added anything yet.</p>

              <Link
                to="/products"
                className="mini-cart-start-shopping"
                onClick={closeMiniCart}
              >
                Start Shopping
                <span>→</span>
              </Link>
            </div>
          )}
        </div>

        <div className="mini-cart-divider" />
        {/* Cart Subtotal */}
        <div className="mini-cart-subtotal">
          <span>Cart Subtotal ({totalQuantity} items)</span>
          <strong>{formatPrice(subtotal)}</strong>
        </div>

        <p className="mini-cart-note">
          Shipping and taxes calculated at checkout.
        </p>

        {/* Action Buttons */}
        <div className="mini-cart-actions">
          <Link
            to="/cart"
            className="mini-cart-view-btn"
            onClick={closeMiniCart}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            <span>View Cart</span>
            <span className="mini-cart-arrow">→</span>
          </Link>

          <Link
            to="/checkout"
            className="mini-cart-checkout-btn"
            onClick={closeMiniCart}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
            <span>Buy Now</span>
            <span className="mini-cart-arrow">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default MiniCart;
