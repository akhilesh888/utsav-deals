import "./CategoryCard.css";

function CategoryCard({
  name,
  image,
  description = "",
  onClick,
  variant = "default",
  selected = false,
}) {
  const isProductListing = variant === "product-listing";

  return (
    <button
      type="button"
      className={[
        "category-card",
        `category-card-${variant}`,
        selected ? "category-card-selected" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={onClick}
      aria-pressed={selected}
    >
      {isProductListing ? (
        <>
          <div className="category-card-content">
            <span className="category-card-name">{name}</span>

            <span className="category-card-description">
              {description || `Explore our ${name.toLowerCase()} collection.`}
            </span>

            <span className="category-card-shop-link">
              SHOP NOW <span>→</span>
            </span>
          </div>

          <div className="category-card-image-wrapper">
            {image ? (
              <img
                src={image}
                alt={name}
                className="category-card-image"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span className="category-image-placeholder">
                {name.charAt(0)}
              </span>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="category-card-image-wrapper">
            {image ? (
              <img
                src={image}
                alt={name}
                className="category-card-image"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span className="category-image-placeholder">
                {name.charAt(0)}
              </span>
            )}
          </div>

          <span className="category-card-name">{name}</span>
        </>
      )}
    </button>
  );
}

export default CategoryCard;
