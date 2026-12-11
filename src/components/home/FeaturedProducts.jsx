import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getFeaturedProducts } from "../../services/products/productService.js";
import ProductCard from "../products/ProductCard.jsx";
import "./FeaturedProducts.css";

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchFeaturedProducts() {
      try {
        const data = await getFeaturedProducts();
        setProducts(data);
        setError(false);
      } catch (err) {
        console.error("Failed to load featured products:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    // Load featured products initially.
    fetchFeaturedProducts();

    // Update products when fresh background data arrives.
    function handleFeaturedProductsUpdate(event) {
      setProducts(event.detail.data);
      setError(false);
    }

    window.addEventListener(
      "ud-featured-products-updated",
      handleFeaturedProductsUpdate,
    );

    // Clean up the event listener when component unmounts.
    return () => {
      window.removeEventListener(
        "ud-featured-products-updated",
        handleFeaturedProductsUpdate,
      );
    };
  }, []);

  return (
    <section className="featured-products-section">
      <div className="featured-products-header">
        <div className="featured-products-title-group">
          <h2>Featured Products</h2>
          <p>Our handpicked products for your daily needs</p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/products")}
          className="featured-view-all"
        >
          View All →
        </button>
      </div>

      {loading && (
        <div
          className="featured-products-grid featured-skeleton-grid"
          aria-label="Loading featured products"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              className="featured-skeleton-card"
              key={index}
              aria-hidden="true"
            >
              <div className="featured-skeleton-image"></div>
              <div className="featured-skeleton-title"></div>
              <div className="featured-skeleton-price"></div>
              <div className="featured-skeleton-button"></div>
            </div>
          ))}
        </div>
      )}

      {error && <p>Unable to load featured products. Please try again.</p>}

      {!loading && !error && products.length === 0 && (
        <p>No featured products available.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="featured-products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      )}
    </section>
  );
}

export default FeaturedProducts;
