import { useNavigate } from "react-router-dom";
import "./PromotionalBanner.css";
import farmBanner from "../../assets/Farm-Fresh Produce at Sunrise.png";
function PromotionalBanner() {
  const navigate = useNavigate();

  return (
    <section
      className="promotional-banner"
      style={{ backgroundImage: `url(${farmBanner})` }}
    >
      <div className="promotional-banner-content">
        <span className="promotional-banner-label">SPECIAL OFFER</span>

        <h2>Fresh Savings for Every Home!</h2>

        <p>
          Shop your daily grocery essentials at great prices. Quality products,
          convenient shopping, and value every day.
        </p>

        <button type="button" onClick={() => navigate("/products")}>
          Shop Now →
        </button>
      </div>
    </section>
  );
}

export default PromotionalBanner;
