import { Link } from "react-router-dom";
import "./HeroSection.css";
import heroImage from "../../assets/utsavDeal-groceries.png";
function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <span className="hero-eyebrow">YOUR EVERYDAY GROCERY DESTINATION</span>

        <h1>
          Good Food.
          <br />
          <span>Better Living.</span>
        </h1>

        <p>
          Bring home everyday essentials, quality groceries and kitchen
          favourites — all in one convenient place.
        </p>

        <div className="hero-actions">
          <Link to="/products" className="hero-btn hero-btn-primary">
            Shop Now
            <span>→</span>
          </Link>

          <a href="#home-categories" className="hero-btn hero-btn-secondary">
            Explore Categories
          </a>
        </div>

        <div className="hero-note">
          <span>✓</span>
          Everyday essentials, delivered to your doorstep
        </div>
      </div>

      <div className="hero-image-wrap">
        <img
          src={heroImage}
          alt="Fresh groceries and everyday kitchen essentials"
          className="hero-image"
        />
      </div>
    </section>
  );
}

export default HeroSection;
