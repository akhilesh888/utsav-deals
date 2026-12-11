import CategorySection from "../categories/CategorySection.jsx";
import "./CategoryShowcase.css";

function CategoryShowcase({
  title = "Shop Your Essentials",
  categories = [],
  categoryIds = [],
  loading = false,
  onCategorySelect,
}) {
  if (loading) {
    return (
      <section className="category-section category-section-circle category-skeleton-section">
        <div className="category-section-heading">
          <h2>{title}</h2>
        </div>

        <div className="category-list category-skeleton-list">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="category-skeleton-card" key={index}>
              <div className="category-skeleton-image"></div>
              <div className="category-skeleton-name"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="home-categories" className="category-showcase">
      <CategorySection
        title={title}
        categories={categories}
        categoryIds={categoryIds}
        variant="circle"
        onCategorySelect={onCategorySelect}
      />
    </section>
  );
}

export default CategoryShowcase;
