import formatPrice from "../../utils/formatPrice.js";
import { useState } from "react";
import { useCart } from "../../context/CartContext.jsx";
import "./ProductCard.css";
import { useNavigate } from "react-router-dom";
import { getProductById } from "../../services/products/productService.js";

function ProductCard({
  id,
  name,
  brand,
  price,
  originalPrice,
  image,
  inStock,
  discount,
}) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const safeName = name || "Unnamed Product";
  const safePrice = Math.max(0, Number(price) || 0);

  const safeOriginalPrice = Math.max(0, Number(originalPrice) || safePrice);

  const calculatedDiscount =
    safeOriginalPrice > safePrice
      ? Math.round(((safeOriginalPrice - safePrice) / safeOriginalPrice) * 100)
      : 0;

  const discountPercent = Math.min(
    100,
    Math.max(0, Number(discount) || calculatedDiscount),
  );

  const hasDiscount = discountPercent > 0;
  const hasOriginalPrice = safeOriginalPrice > safePrice;

  const savings = hasOriginalPrice ? safeOriginalPrice - safePrice : 0;

  const safeImage = image || "https://placehold.co/400x400?text=Product";

  const handleAddToCart = async () => {
    if (!inStock || isAdding) return;

    setIsAdding(true);
    setIsAdded(false);

    const added = await addToCart({
      id,
      name: safeName,
      price: safePrice,
      originalPrice: safeOriginalPrice,
      image: safeImage,
      inStock,
      discount: discountPercent,
    });

    setIsAdding(false);

    if (added) {
      setIsAdded(true);

      setTimeout(() => {
        setIsAdded(false);
      }, 1500);
    }
  };

  const handleProductPreload = () => {
    const productId = Number(id);

    if (!Number.isFinite(productId) || productId <= 0) return;

    getProductById(productId).catch(() => {
      // Preloading is optional; normal product loading handles errors.
    });
  };

  const handleProductClick = () => {
    navigate(`/product/${id}`);
  };

  return (
    <article
      className="product-card"
      onMouseEnter={handleProductPreload}
      onFocusCapture={handleProductPreload}
    >
      {/* Product Image */}
      <div
        className="product-card-media"
        onClick={handleProductClick}
        style={{ cursor: "pointer" }}
      >
        {hasDiscount && (
          <span className="original-price">{formatPrice(safePrice)}</span>
        )}

        <img
          className="product-image"
          src={safeImage}
          alt={safeName}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src =
              "https://placehold.co/400x400?text=Product";
          }}
        />
      </div>

      {/* Product Information */}
      <div className="product-card-body">
        {brand && <p className="product-brand">{brand}</p>}

        <h2
          className="product-title"
          onClick={handleProductClick}
          style={{ cursor: "pointer" }}
        >
          {safeName}

          {inStock && (
            <span className="product-stock-inline">
              <svg
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="stock-inline-icon"
              >
                <circle cx="8" cy="8" r="7" />
                <path d="m4.5 8 2.2 2.2 4.8-4.8" />
              </svg>
              In Stock
            </span>
          )}
        </h2>

        {/* Pricing */}
        <div className="product-prices">
          <span className="current-price">{formatPrice(safePrice)}</span>

          {hasOriginalPrice && (
            <span className="product-saving">
              You save {formatPrice(savings)}
            </span>
          )}
        </div>

        {hasDiscount && (
          <span className="product-saving">
            {/* You save {formatPrice(safePrice - discountedPrice)} */}
          </span>
        )}

        {/* Add to Cart */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!inStock || isAdding}
          className={`product-add-btn ${isAdding || isAdded ? "is-processing" : ""}`}
        >
          {inStock ? (
            <>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              {isAdding ? "Adding..." : isAdded ? "Added ✓" : "Add to Cart"}
            </>
          ) : (
            "Currently Unavailable"
          )}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
