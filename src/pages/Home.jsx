import { useEffect, useState } from "react";
import {
  getCategories,
  hasCachedCategories,
} from "../services/products/categoryService.js";

import HeroSection from "../components/home/HeroSection.jsx";
import { useNavigate } from "react-router-dom";
import CategoryShowcase from "../components/home/CategoryShowcase.jsx";
import FeaturedProducts from "../components/home/FeaturedProducts.jsx";
import PromotionalBanner from "../components/home/PromotionalBanner.jsx";

import ApiErrorPopup from "../components/common/ApiErrorPopup.jsx";

function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorStatus, setErrorStatus] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    async function fetchCategories() {
      setLoading(!hasCachedCategories());
      setError(null);
      setErrorStatus(null);

      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        setError(err.message || "Failed to load categories");
        setErrorStatus(err.statusCode || null);
      } finally {
        setLoading(false);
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
  }, [retryCount]);

  return (
    <main>
      {error && (
        <ApiErrorPopup
          message="Unable to load home page categories. Please try again."
          statusCode={errorStatus}
          onRetry={() => setRetryCount((current) => current + 1)}
        />
      )}
      <HeroSection />

      <CategoryShowcase
        title="Shop Your Essentials"
        categories={categories}
        categoryIds={[37, 32, 36, 39, 33, 35]}
        loading={loading}
        onCategorySelect={(categoryId) => navigate(`/categories/${categoryId}`)}
      />
      <FeaturedProducts />
      <PromotionalBanner />
    </main>
  );
}
export default Home;
