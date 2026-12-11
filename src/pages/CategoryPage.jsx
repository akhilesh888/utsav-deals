import { useEffect, useState } from "react";
import {
  getCategories,
  hasCachedCategories,
} from "../services/products/categoryService.js";

import {
  getProducts,
  hasCachedProducts,
} from "../services/products/productService.js";
import ProductCard from "../components/products/ProductCard.jsx";
import { useParams } from "react-router-dom";
import "./CategoryPage.css";
import LoadingOverlay from "../components/common/LoadingOverlay.jsx";
import ApiErrorPopup from "../components/common/ApiErrorPopup.jsx";
function getPlainDescription(description) {
  if (!description) return "";

  const parser = new DOMParser();
  const document = parser.parseFromString(description, "text/html");

  return document.body.textContent.trim();
}
function CategoryPage() {
  const { categoryId } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(
    !hasCachedCategories() || !hasCachedProducts(Number(categoryId)),
  );
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    function handleCategoriesUpdated(event) {
      const categoriesData = event.detail || [];

      const selectedCategory = categoriesData.find(
        (item) => item.id === Number(categoryId),
      );

      if (isActive) {
        setCategory(selectedCategory || null);
        setError(selectedCategory ? "" : "Category not found.");
      }
    }

    function handleProductsUpdated(event) {
      if (Number(event.detail?.cacheKey) === Number(categoryId)) {
        if (isActive) {
          setProducts(event.detail.data || []);
        }
      }
    }

    window.addEventListener("ud-categories-updated", handleCategoriesUpdated);

    window.addEventListener("ud-products-updated", handleProductsUpdated);

    async function fetchCategoryData() {
      setLoading(
        !hasCachedCategories() || !hasCachedProducts(Number(categoryId)),
      );
      setError("");
      setErrorStatus(null);

      try {
        const [categoriesData, productsData] = await Promise.all([
          getCategories(),
          getProducts(Number(categoryId)),
        ]);

        if (!isActive) return;

        const selectedCategory = categoriesData.find(
          (item) => item.id === Number(categoryId),
        );

        setCategory(selectedCategory || null);
        setProducts(productsData);

        if (!selectedCategory) {
          setError("Category not found.");
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || "Failed to load category.");
          setErrorStatus(err.statusCode || null);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchCategoryData();

    return () => {
      isActive = false;

      window.removeEventListener(
        "ud-categories-updated",
        handleCategoriesUpdated,
      );

      window.removeEventListener("ud-products-updated", handleProductsUpdated);
    };
  }, [categoryId, retryCount]);

  return (
    <main className="category-page">
      {error && error !== "Category not found." && (
        <ApiErrorPopup
          message="Unable to load category. Please try again."
          statusCode={errorStatus}
          onRetry={() => setRetryCount((current) => current + 1)}
        />
      )}
      {loading ? (
        <LoadingOverlay message="Loading Category..." />
      ) : error ? (
        <p>{error}</p>
      ) : (
        <>
          <section className="category-header">
            <div className="category-banner-content">
              <p className="category-breadcrumb">
                Home / Products / <span>{category?.name}</span>
              </p>

              <h1>{category?.name}</h1>

              {category?.description && (
                <p className="category-description">
                  {getPlainDescription(category.description)}
                </p>
              )}
            </div>

            {category?.image && (
              <div className="category-banner-image">
                <img src={category.image} alt={category.name} />
              </div>
            )}
          </section>

          <section className="category-products">
            <h2>{category?.name} Products</h2>

            {products.length === 0 ? (
              <p>No products available in this category.</p>
            ) : (
              <div className="product-grid">
                {products.map((product) => (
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
          </section>
        </>
      )}
    </main>
  );
}

export default CategoryPage;
