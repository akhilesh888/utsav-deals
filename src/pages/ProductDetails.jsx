import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FileText,
  Settings,
  Truck,
  List,
  ShieldCheck,
  Leaf,
  RotateCcw,
  Headset,
  ShoppingCart,
  Zap,
  Home,
  ChevronRight,
  MessageCircle,
  Gift,
} from "lucide-react";

import {
  getProductById,
  getProducts,
  hasCachedProductById,
} from "../services/products/productService.js";

import "./ProductDetails.css";
import ApiErrorPopup from "../components/common/ApiErrorPopup.jsx";

import { useCart } from "../context/CartContext.jsx";
import ProductCard from "../components/products/ProductCard.jsx";
import { getProductReviews } from "../services/products/reviewService.jsx";

function ProductDetails() {
  const navigate = useNavigate();
  const { productId } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState("description");
  const [reviewFilter, setReviewFilter] = useState("all");
  const thumbnailSliderRef = useRef(null);
  const [isImageZoomed, setIsImageZoomed] = useState(false);

  const [zoomPosition, setZoomPosition] = useState({
    x: 50,
    y: 50,
  });

  const isProductInStock =
    product?.type === "variable"
      ? Boolean(selectedVariation?.inStock)
      : Boolean(product?.inStock);

  const currentPrice = selectedVariation?.price ?? product?.price ?? 0;
  const regularPrice =
    selectedVariation?.regularPrice ?? product?.regularPrice ?? currentPrice;
  const discount =
    regularPrice > currentPrice
      ? Math.round(((regularPrice - currentPrice) / regularPrice) * 100)
      : (product?.discount ?? 0);

  useEffect(() => {
    let isActive = true;

    function updateProduct(data) {
      if (!isActive) return;

      setProduct(data);

      setSelectedVariation((current) => {
        if (current) {
          const updatedVariation = data.variations?.find(
            (item) => item.id === current.id,
          );

          if (updatedVariation) {
            return updatedVariation;
          }
        }

        return (
          [...(data.variations || [])].sort((a, b) => a.price - b.price)[0] ||
          null
        );
      });
    }

    function handleProductUpdated(event) {
      if (event.detail?.productId === Number(productId)) {
        updateProduct(event.detail.data);
      }
    }

    window.addEventListener("ud-product-detail-updated", handleProductUpdated);

    async function fetchProduct() {
      setLoading(!hasCachedProductById(Number(productId)));
      setError("");
      setErrorStatus(null);
      setSelectedImage(0);
      setQuantity(1);

      try {
        const data = await getProductById(Number(productId));

        if (!isActive) return;

        updateProduct(data);
        setLoading(false);

        const reviewData = await getProductReviews(Number(productId));

        if (isActive) {
          setReviews(reviewData || []);
        }

        setRelatedProducts([]);

        if (data.categoryIds?.length > 0) {
          try {
            const products = await getProducts(data.categoryIds[0]);

            if (isActive) {
              setRelatedProducts(
                products.filter((item) => item.id !== data.id).slice(0, 4),
              );
            }
          } catch (relatedError) {
            console.error("Failed to load related products:", relatedError);
          }
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || "Failed to load product.");
          setErrorStatus(err.statusCode || null);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      isActive = false;
      window.removeEventListener(
        "ud-product-detail-updated",
        handleProductUpdated,
      );
    };
  }, [productId, retryCount]);

  function scrollThumbnails(direction) {
    thumbnailSliderRef.current?.scrollBy({
      left: direction * 150,
      behavior: "smooth",
    });
  }

  const averageReview =
    reviews.length > 0
      ? reviews.reduce(
          (total, review) => total + Number(review.rating || 0),
          0,
        ) / reviews.length
      : 0;

  const visibleReviews = reviews.filter(
    (review) =>
      reviewFilter === "all" ||
      Math.round(review.rating) === Number(reviewFilter),
  );

  if (loading) {
    return (
      <main
        className="product-details-page product-details-skeleton"
        aria-busy="true"
        aria-label="Loading product details"
      >
        <div className="product-details-container">
          <div className="product-breadcrumb">
            <span className="skeleton-block skeleton-breadcrumb" />
          </div>

          <section className="product-details-layout">
            <div className="product-details-gallery">
              <div className="product-details-image skeleton-block skeleton-image" />

              <div className="product-image-slider">
                {[1, 2, 3, 4].map((item) => (
                  <span
                    key={item}
                    className="skeleton-block skeleton-thumbnail"
                  />
                ))}
              </div>
            </div>

            <div className="product-details-info">
              <span className="skeleton-block skeleton-title" />
              <span className="skeleton-block skeleton-rating" />

              <div className="skeleton-price-row">
                <span className="skeleton-block skeleton-price" />
                <span className="skeleton-block skeleton-old-price" />
              </div>

              <span className="skeleton-block skeleton-stock" />
              <span className="skeleton-block skeleton-variation" />

              <div className="skeleton-quantity-row">
                <span className="skeleton-block skeleton-quantity" />
                <span className="skeleton-block skeleton-quantity-control" />
              </div>

              <div className="skeleton-action-row">
                <span className="skeleton-block skeleton-action-button" />
                <span className="skeleton-block skeleton-action-button" />
              </div>

              <div className="skeleton-delivery-row">
                <span className="skeleton-block skeleton-delivery" />
                <span className="skeleton-block skeleton-delivery" />
              </div>

              <div className="skeleton-benefits-row">
                {[1, 2, 3, 4].map((item) => (
                  <span
                    key={item}
                    className="skeleton-block skeleton-benefit"
                  />
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="product-details-page">
        <ApiErrorPopup
          message="Unable to load product details. Please try again."
          statusCode={errorStatus}
          onRetry={() => setRetryCount((current) => current + 1)}
        />
      </main>
    );
  }

  if (!product) {
    return (
      <main className="product-details-page">
        <div className="product-details-container">
          <p>Product not found.</p>
        </div>
      </main>
    );
  }

  const images = product.images?.length
    ? product.images
    : [product.image].filter(Boolean);

  const handleImageMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  return (
    <main className="product-details-page">
      <div className="product-details-container">
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Home size={15} />
          <ChevronRight size={14} />
          <a href="/products">Rice &amp; Staples</a>
          <ChevronRight size={14} />
          <span>{product.name}</span>
        </nav>

        <section className="product-details-layout">
          <div className="product-details-gallery">
            <div className="product-details-image">
              {discount > 0 && (
                <span className="product-details-discount">
                  {discount}%<br />
                  OFF
                </span>
              )}
              <div
                className={`product-details-image ${isImageZoomed ? "zoom-active" : ""}`}
                onMouseEnter={() => setIsImageZoomed(true)}
                onMouseLeave={() => setIsImageZoomed(false)}
                onMouseMove={handleImageMouseMove}
              >
                {discount > 0 && (
                  <span className="product-details-discount">
                    {discount}%<br />
                    OFF
                  </span>
                )}

                <img
                  src={images[selectedImage] || product.image}
                  alt={product.name}
                  style={{
                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                  }}
                />

                <button
                  type="button"
                  className="product-image-zoom"
                  aria-label="Zoom product image"
                  onClick={() => setIsImageZoomed((prev) => !prev)}
                >
                  ⌕
                </button>
              </div>
            </div>

            {images.length > 1 && (
              <div className="product-image-slider">
                <button
                  type="button"
                  className="gallery-arrow"
                  onClick={() => {
                    setSelectedImage((current) => Math.max(0, current - 1));
                  }}
                  aria-label="Previous image"
                >
                  ‹
                </button>
                <div
                  className="product-image-thumbnails"
                  ref={thumbnailSliderRef}
                >
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      className={`product-thumbnail ${selectedImage === index ? "active" : ""}`}
                      onClick={() => setSelectedImage(index)}
                      aria-label={`Show product image ${index + 1}`}
                    >
                      <img src={image} alt={`${product.name} ${index + 1}`} />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="gallery-arrow"
                  onClick={() =>
                    setSelectedImage((current) =>
                      Math.min(images.length - 1, current + 1),
                    )
                  }
                  aria-label="Next image"
                >
                  ›
                </button>
              </div>
            )}
          </div>

          <div className="product-details-info">
            <h1>{product.name}</h1>

            {product.reviewCount > 0 && (
              <div className="product-details-rating">
                <span className="rating-stars">★★★★★</span>
                <strong>{Number(product.averageRating || 0).toFixed(1)}</strong>
                <span>({product.reviewCount} Reviews)</span>
                <span className="product-verified-badge">
                  <ShieldCheck size={15} /> Verified Purchase
                </span>
              </div>
            )}

            <div className="product-details-prices">
              <span className="product-details-current-price">
                ₹{Number(currentPrice).toFixed(0)}
              </span>
              {regularPrice > currentPrice && (
                <span className="product-details-original-price">
                  ₹{Number(regularPrice).toFixed(0)}
                </span>
              )}
              {discount > 0 && (
                <span className="product-details-discount-text">
                  {discount}% OFF
                </span>
              )}
            </div>

            <p
              className={`product-details-stock ${isProductInStock ? "available" : "unavailable"}`}
            >
              <span className="stock-check">✓</span>
              {isProductInStock ? "In Stock" : "Currently Unavailable"}
            </p>

            {product.variations?.length > 1 && (
              <div className="product-variation-selector">
                <label htmlFor="product-weight">Select Weight</label>
                <select
                  id="product-weight"
                  value={selectedVariation?.id || ""}
                  onChange={(event) => {
                    const variation = product.variations.find(
                      (item) => item.id === Number(event.target.value),
                    );
                    console.log(
                      "Variation data:",
                      JSON.stringify(variation, null, 2),
                    );
                    setSelectedVariation(variation || null);
                    console.log("Selected variation:", variation);
                    setQuantity(1);
                  }}
                >
                  {product.variations.map((variation) => (
                    <option key={variation.id} value={variation.id}>
                      {variation.weight} - ₹{variation.price.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="product-quantity">
              <span>Quantity:</span>
              <div className="quantity-controls">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => value + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <div className="product-action-buttons">
              <button
                type="button"
                className="product-add-to-cart"
                onClick={() =>
                  addToCart(
                    {
                      ...product,
                      price: selectedVariation?.price ?? product.price,
                      regularPrice:
                        selectedVariation?.regularPrice ?? product.regularPrice,
                      inStock: selectedVariation?.inStock ?? product.inStock,
                      variationId: selectedVariation?.id ?? null,
                      variationWeight: selectedVariation?.weight ?? "",
                      variationAttributes: selectedVariation?.attributes ?? [],
                    },
                    quantity,
                  )
                }
                disabled={!isProductInStock}
              >
                <ShoppingCart size={21} />
                {isProductInStock ? "Add to Cart" : "Currently Unavailable"}
              </button>
              <button
                type="button"
                className="product-buy-now"
                disabled={!isProductInStock}
                onClick={async () => {
                  const added = await addToCart(
                    {
                      ...product,
                      price: selectedVariation?.price ?? product.price,
                      regularPrice:
                        selectedVariation?.regularPrice ?? product.regularPrice,
                      inStock: selectedVariation?.inStock ?? product.inStock,
                      variationId: selectedVariation?.id ?? null,
                      variationWeight: selectedVariation?.weight ?? "",
                      variationAttributes: selectedVariation?.attributes ?? [],
                    },
                    quantity,
                    { openMiniCart: false },
                  );

                  if (added) {
                    navigate("/checkout");
                  }
                }}
              >
                <Zap size={21} fill="currentColor" />
                {isProductInStock ? "Buy Now" : "Unavailable"}
              </button>
              {!isProductInStock && (
                <p className="product-stock-message">
                  This variation is currently unavailable. Please select another
                  variation.
                </p>
              )}
            </div>

            <div className="product-delivery-info">
              <div className="delivery-info-item">
                <span className="delivery-info-icon">
                  <Truck size={30} />
                </span>
                <div>
                  <strong>Estimated Delivery</strong>
                  <b>2–3 Business Days</b>
                  <p>in Patna, Bihar</p>
                </div>
              </div>
              <div className="delivery-info-item">
                <span className="delivery-info-icon gift">
                  <Gift size={29} />
                </span>
                <div>
                  <strong>Free Delivery</strong>
                  <b>on orders above ₹499</b>
                </div>
              </div>
            </div>

            <div className="product-benefits-grid product-benefits-inline">
              <div className="product-benefit-item">
                <span className="product-benefit-icon">
                  <Leaf size={27} />
                </span>
                <h3>
                  100% Pure
                  <br />
                  &amp; Healthy
                </h3>
              </div>
              <div className="product-benefit-item">
                <span className="product-benefit-icon">
                  <ShieldCheck size={29} />
                </span>
                <h3>
                  Secure
                  <br />
                  Payments
                </h3>
              </div>
              <div className="product-benefit-item">
                <span className="product-benefit-icon">
                  <RotateCcw size={29} />
                </span>
                <h3>
                  Easy
                  <br />
                  Returns
                </h3>
              </div>
              <div className="product-benefit-item">
                <span className="product-benefit-icon">
                  <Headset size={29} />
                </span>
                <h3>
                  24×7
                  <br />
                  Support
                </h3>
              </div>
            </div>
          </div>
        </section>

        <section className="customer-rating-panel">
          <div className="rating-panel-title">
            <span className="rating-title-star">★</span>
            <h2>Customer Rating &amp; Reviews</h2>
          </div>
          <div className="customer-rating-summary">
            <div className="overall-rating">
              <strong>
                {averageReview.toFixed(1)}
                <small>/5</small>
              </strong>
              <span className="customer-rating-stars">★★★★★</span>
              <p>Based on {reviews.length} reviews</p>
            </div>
            <div className="rating-breakdown">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviews.filter(
                  (review) => Math.round(review.rating) === star,
                ).length;
                const percentage = reviews.length
                  ? (count / reviews.length) * 100
                  : 0;
                return (
                  <div className="rating-breakdown-row" key={star}>
                    <span>{star} Star</span>
                    <div className="rating-progress">
                      <span style={{ width: `${percentage}%` }} />
                    </div>
                    <span>{Math.round(percentage)}%</span>
                  </div>
                );
              })}
            </div>
            <div className="verified-review-panel">
              <div className="verified-review-seal">
                <ShieldCheck size={35} />
              </div>
              <strong>Verified Purchase</strong>
              <p>
                100% genuine reviews
                <br />
                from real customers
              </p>
            </div>
          </div>
        </section>

        <section className="customer-reviews-section">
          <div className="customer-reviews-main">
            <div className="customer-review-toolbar">
              <h2>
                <MessageCircle size={25} /> Customer Reviews ({reviews.length})
              </h2>
              <select
                value={reviewFilter}
                onChange={(event) => setReviewFilter(event.target.value)}
                aria-label="Filter customer reviews"
              >
                <option value="all">Most Recent</option>
                <option value="5">5 Star</option>
                <option value="4">4 Star</option>
                <option value="3">3 Star</option>
                <option value="2">2 Star</option>
                <option value="1">1 Star</option>
              </select>
            </div>

            <div className="customer-reviews-list">
              {visibleReviews.map((review) => (
                <article className="customer-review-card" key={review.id}>
                  <div className="customer-review-header">
                    {review.avatar ? (
                      <img
                        src={review.avatar}
                        alt={review.reviewer}
                        className="customer-review-avatar"
                      />
                    ) : (
                      <span className="customer-review-avatar customer-review-avatar-fallback">
                        {(review.reviewer || "C").charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <h3>{review.reviewer}</h3>
                      <span className="customer-review-date">
                        {review.date}
                      </span>
                    </div>
                  </div>
                  <div className="customer-review-stars">
                    {"★".repeat(Math.max(0, Math.round(review.rating)))}
                    {"☆".repeat(Math.max(0, 5 - Math.round(review.rating)))}
                  </div>
                  <div className="customer-review-bottom">
                    <p
                      className="customer-review-text"
                      dangerouslySetInnerHTML={{ __html: review.review }}
                    />
                    {review.verified && (
                      <span className="verified-purchase">
                        <ShieldCheck size={13} fill="currentColor" /> Verified
                        Purchase
                      </span>
                    )}
                  </div>
                </article>
              ))}
              {visibleReviews.length === 0 && (
                <p>
                  {reviews.length
                    ? "No reviews found for this rating."
                    : "No reviews yet. Be the first to review this product."}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="product-extra-layout">
          <div className="product-information-section">
            <div className="product-information-tabs">
              <button
                type="button"
                className={activeTab === "description" ? "active" : ""}
                onClick={() => setActiveTab("description")}
              >
                <List size={18} /> Product Description
              </button>
              <button
                type="button"
                className={activeTab === "specifications" ? "active" : ""}
                onClick={() => setActiveTab("specifications")}
              >
                <Settings size={18} /> Specifications
              </button>
              <button
                type="button"
                className={activeTab === "shipping" ? "active" : ""}
                onClick={() => setActiveTab("shipping")}
              >
                <Truck size={18} /> Shipping Info
              </button>
            </div>

            <div className="product-information-content">
              {activeTab === "description" && (
                <div>
                  <p>
                    {product.description ||
                      "Product details will be updated soon."}
                  </p>
                  <ul className="product-description-points">
                    <li>Long grain and aromatic</li>
                    <li>100% pure and natural</li>
                    <li>Best for all cuisines</li>
                  </ul>
                </div>
              )}
              {activeTab === "specifications" && (
                <div>
                  <table className="product-specifications-table">
                    <tbody>
                      <tr>
                        <th>Product Name</th>
                        <td>{product.name}</td>
                      </tr>
                      <tr>
                        <th>Product Code</th>
                        <td>{product.sku || "Not available"}</td>
                      </tr>
                      <tr>
                        <th>Availability</th>
                        <td>
                          {isProductInStock ? "In Stock" : "Out of Stock"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
              {activeTab === "shipping" && (
                <div>
                  <p>
                    Free delivery on orders of ₹499 or above. Delivery charges
                    apply to orders below ₹499.
                  </p>
                  <p>
                    The estimated delivery date and applicable charges will be
                    confirmed at checkout.
                  </p>
                </div>
              )}
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <aside className="related-products-section">
              <div className="related-products-heading">
                <h2>Related Products</h2>
                <button
                  type="button"
                  className="related-products-view-all"
                  onClick={() => window.location.assign("/products")}
                >
                  View All →
                </button>
              </div>
              <div className="product-grid">
                {relatedProducts.slice(0, 2).map((item) => (
                  <ProductCard
                    key={item.id}
                    id={item.id}
                    name={item.name}
                    brand={item.brand}
                    price={item.price}
                    inStock={item.inStock}
                    image={item.image}
                    discount={item.discount}
                  />
                ))}
              </div>
            </aside>
          )}
        </section>
      </div>
    </main>
  );
}

export default ProductDetails;
