import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../../services/products/categoryService.js";
import "./MainMenu.css";

function MainMenu() {
  const [categories, setCategories] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        const data = await getCategories();

        if (isMounted) {
          setCategories(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError("Categories could not be loaded.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    // Receive updated categories from categoryService.
    const handleCategoriesUpdated = (event) => {
      if (Array.isArray(event.detail)) {
        setCategories(event.detail);
        setError("");
        setLoading(false);
      }
    };

    window.addEventListener("ud-categories-updated", handleCategoriesUpdated);

    // Close dropdown when Escape is pressed.
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      isMounted = false;

      window.removeEventListener(
        "ud-categories-updated",
        handleCategoriesUpdated,
      );

      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <nav className="main-menu" aria-label="Main navigation">
      <div className="main-menu-container">
        {/* All Categories */}
        <div
          className="main-menu-category-wrapper"
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
        >
          <button
            type="button"
            className={`main-menu-categories ${isOpen ? "menu-open" : ""}`}
            aria-expanded={isOpen}
            aria-haspopup="true"
            onClick={() => setIsOpen((previous) => !previous)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>

            <span>All Categories</span>

            <svg
              className="menu-chevron"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {/* Categories Dropdown */}
          {isOpen && (
            <div className="categories-dropdown">
              <div className="categories-dropdown-header">
                <h3>Shop by Category</h3>
                <Link to="/products" onClick={closeMenu}>
                  View All Products
                </Link>
              </div>

              {loading ? (
                <p className="categories-message">Loading categories...</p>
              ) : error ? (
                <p className="categories-message categories-error">{error}</p>
              ) : categories.length === 0 ? (
                <p className="categories-message">No categories available.</p>
              ) : (
                <div className="categories-dropdown-grid">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/categories/${category.id}`}
                      className="category-dropdown-item"
                      onClick={closeMenu}
                    >
                      {category.image && (
                        <img
                          src={category.image}
                          alt={category.name}
                          loading="lazy"
                        />
                      )}

                      <span>{category.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Home */}
        <Link to="/" className="main-menu-item active" onClick={closeMenu}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z" />
          </svg>
          <span>Home</span>
        </Link>

        {/* Best Sellers */}
        <Link to="/best-sellers" className="main-menu-item" onClick={closeMenu}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
          </svg>
          <span>Best Sellers</span>
        </Link>

        {/* Today's Deals */}
        <Link to="/todays-deals" className="main-menu-item" onClick={closeMenu}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m20.6 13.4-7.2 7.2a2 2 0 0 1-2.8 0L3 13V4h9l8.6 8.6a.6.6 0 0 1 0 .8z" />
            <circle cx="7.5" cy="8.5" r="1.2" />
          </svg>
          <span>Today's Deals</span>
        </Link>

        {/* Products */}
        <Link to="/products" className="main-menu-item" onClick={closeMenu}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 12v8H4v-8M2 7h20v5H2zM12 20V7" />
            <path d="M12 7H7.5a2.5 2.5 0 1 1 2.5-2.5V7zm0 0h4.5a2.5 2.5 0 1 0-2.5-2.5V7z" />
          </svg>
          <span>Shop</span>
        </Link>

        {/* Contact */}
        <Link to="/contact" className="main-menu-item" onClick={closeMenu}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <span>Contact</span>
        </Link>
      </div>
    </nav>
  );
}

export default MainMenu;
