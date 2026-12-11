import CategoryCard from "./CategoryCard.jsx";
import "./CategorySection.css";
import { Link } from "react-router-dom";

function CategorySection({
  title,
  categories = [],
  selectedCategoryId,
  onCategorySelect,
  categoryIds,
  variant = "default",
  loading = false,
}) {
  const visibleCategories = categoryIds
    ? categories.filter((category) => categoryIds.includes(category.id))
    : categories;

  const isProductListing = variant === "product-listing";
  const isCircular = variant === "circle";

  return (
    <section className={`category-section category-section-${variant}`}>
      <div className="category-section-heading">
        <div>
          <h2>
            {title}
            <span className="category-section-description">
              {" "}
              (Explore our collection of products)
            </span>
          </h2>
        </div>

        {variant === "product-listing" && (
          <Link to="/categories" className="category-section-view-all">
            View All <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <div className="category-list">
        {loading
          ? Array.from({ length: 6 }).map((_, index) => (
              <div className="category-skeleton-card" key={index}>
                <div className="category-skeleton-image"></div>
                <div className="category-skeleton-name"></div>
              </div>
            ))
          : visibleCategories.map((category) => (
              <CategoryCard
                key={category.id}
                name={category.name}
                image={category.image}
                description={category.description}
                variant={variant}
                selected={selectedCategoryId === category.id}
                onClick={() => onCategorySelect?.(category.id)}
              />
            ))}
      </div>
    </section>
  );
}

export default CategorySection;
