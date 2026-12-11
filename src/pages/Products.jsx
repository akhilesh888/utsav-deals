//import products from "../data/products.js";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import ProductCard from "../components/products/ProductCard.jsx";
import "./Products.css";
import { useState, useEffect } from "react";

import {
  getProducts,
  hasCachedProducts,
} from "../services/products/productService.js";
import {
  getCategories,
  hasCachedCategories,
} from "../services/products/categoryService.js";
import CategorySection from "../components/categories/CategorySection.jsx";

import ApiErrorPopup from "../components/common/ApiErrorPopup.jsx";

function Products() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState(null);
  const [categoryErrorStatus, setCategoryErrorStatus] = useState(null);
  const [categoryRetryCount, setCategoryRetryCount] = useState(0);
  const [sortBy, setSortBy] = useState("latest");
  const [currentPage, setCurrentPage] = useState(1);

  const [productsPerPage, setProductsPerPage] = useState(
    window.innerWidth <= 650 ? 6 : window.innerWidth <= 1000 ? 9 : 12,
  );

  const navigate = useNavigate();

  useEffect(() => {
    async function fetchProducts() {
      setLoading(!hasCachedProducts());
      setError("");
      setErrorStatus(null);

      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError(err.message || "Failed to load products");
        setErrorStatus(err.statusCode || null);
      } finally {
        setLoading(false);
      }
    }

    function handleProductsUpdated(event) {
      if (event.detail?.cacheKey === "all") {
        setProducts(event.detail.data);
      }
    }

    window.addEventListener("ud-products-updated", handleProductsUpdated);

    fetchProducts();

    return () => {
      window.removeEventListener("ud-products-updated", handleProductsUpdated);
    };
  }, [retryCount]);

  useEffect(() => {
    async function fetchCategories() {
      setCategoryLoading(!hasCachedCategories());
      setCategoryError(null);
      setCategoryErrorStatus(null);

      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        setCategoryError(err.message || "Failed to load categories");
        setCategoryErrorStatus(err.statusCode || null);
      } finally {
        setCategoryLoading(false);
      }
    }

    function handleCategoriesUpdated(event) {
      setCategories(event.detail);
    }

    window.addEventListener("ud-categories-updated", handleCategoriesUpdated);

    fetchCategories();

    return () => {
      window.removeEventListener(
        "ud-categories-updated",
        handleCategoriesUpdated,
      );
    };
  }, [categoryRetryCount]);

  useEffect(() => {
    function updateProductsPerPage() {
      if (window.innerWidth <= 650) {
        setProductsPerPage(6);
      } else if (window.innerWidth <= 1000) {
        setProductsPerPage(9);
      } else {
        setProductsPerPage(12);
      }

      setCurrentPage(1);
    }

    window.addEventListener("resize", updateProductsPerPage);

    return () => {
      window.removeEventListener("resize", updateProductsPerPage);
    };
  }, []);
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

  const filteredProducts = products.filter((product) =>
    (product.name || "").toLowerCase().includes(searchQuery),
  );
  console.log(
    "PRODUCT PRICE DATA:",
    products.map((p) => ({
      name: p.name,
      price: p.price,
    })),
  );
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") {
      return Number(a.price) - Number(b.price);
    }

    if (sortBy === "price-high") {
      return Number(b.price) - Number(a.price);
    }

    return b.id - a.id;
  });
  const totalPages = Math.ceil(sortedProducts.length / productsPerPage);

  const startIndex = (currentPage - 1) * productsPerPage;

  const currentProducts = sortedProducts.slice(
    startIndex,
    startIndex + productsPerPage,
  );
  const scrollToProducts = () => {
    document.getElementById("products-grid")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  return (
    <main className="products-page">
      {error && (
        <ApiErrorPopup
          message="Unable to connect to the server. Please try again."
          statusCode={errorStatus}
          onRetry={() => setRetryCount((current) => current + 1)}
        />
      )}
      {categoryError && (
        <ApiErrorPopup
          message="Unable to load categories. Please try again."
          statusCode={categoryErrorStatus}
          onRetry={() => setCategoryRetryCount((current) => current + 1)}
        />
      )}
      {/* <h1>
        {searchQuery
          ? `Search Results for "${searchParams.get("search")}"`
          : "Shop Groceries"}
      </h1> */}
      <CategorySection
        title={
          searchQuery
            ? `Search Results for "${searchParams.get("search")}"`
            : "Discover Your Essentials"
        }
        categories={categories}
        categoryIds={[37, 32, 36, 39, 33, 35]}
        variant="product-listing"
        loading={categoryLoading}
        onCategorySelect={(categoryId) => navigate(`/categories/${categoryId}`)}
      />
      <section className="product-listing-section">
        <div className="products-toolbar">
          <h2>Your Daily Needs</h2>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort products"
          >
            <option value="latest">Latest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
        {error ? (
          <div className="no-product-results">
            <h3>Products could not be loaded.</h3>
            <p>Please try again.</p>
            <button onClick={() => setRetryCount((current) => current + 1)}>
              Try Again
            </button>
          </div>
        ) : loading ? (
          <div
            className="product-grid product-skeleton-grid"
            aria-label="Loading products"
          >
            {Array.from({ length: productsPerPage }).map((_, index) => (
              <div
                className="product-skeleton-card"
                key={index}
                aria-hidden="true"
              >
                <div className="product-skeleton-image"></div>
                <div className="product-skeleton-title"></div>
                <div className="product-skeleton-price"></div>
                <div className="product-skeleton-button"></div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="no-product-results">
            <h3>No Products Found</h3>
            <p>Try searching with another product name.</p>
            <Link to="/products">View All Products</Link>
          </div>
        ) : (
          <div className="product-grid" id="products-grid">
            {currentProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                brand={product.brand}
                price={product.price}
                inStock={product.inStock}
                image={product.image}
                discount={product.discount}
              />
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              onClick={() => {
                setCurrentPage((page) => page - 1);
                scrollToProducts();
              }}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                className={currentPage === index + 1 ? "active" : ""}
                onClick={() => {
                  setCurrentPage(index + 1);
                  scrollToProducts();
                }}
              >
                {index + 1}
              </button>
            ))}

            <button
              onClick={() => {
                setCurrentPage((page) => page + 1);
                scrollToProducts();
              }}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
export default Products;
