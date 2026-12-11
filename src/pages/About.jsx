import { Link } from "react-router-dom";
import "./About.css";

const highlights = [
  {
    icon: "🛒",
    title: "Everyday Essentials",
    description: "Products for the everyday needs of your home.",
  },
  {
    icon: "❤️",
    title: "Customer First",
    description: "A shopping experience designed around you.",
  },
  {
    icon: "📦",
    title: "Careful Service",
    description: "Attention and care throughout your shopping journey.",
  },
  {
    icon: "🏡",
    title: "For Every Home",
    description: "Making routine grocery shopping more convenient.",
  },
];

const values = [
  {
    number: "01",
    icon: "🌿",
    title: "Care in Every Choice",
    description:
      "We believe everyday essentials deserve thoughtful selection and attention.",
  },
  {
    number: "02",
    icon: "🤝",
    title: "Value for Everyday Homes",
    description:
      "We aim to make regular household shopping practical and value-conscious.",
  },
  {
    number: "03",
    icon: "✨",
    title: "A Simpler Experience",
    description:
      "We want finding and ordering everyday essentials to feel straightforward.",
  },
];

function About() {
  return (
    <main className="about-page">
      {/* HERO SECTION */}

      <section className="about-hero">
        <div className="about-hero-container">
          <div className="about-hero-content">
            <span className="about-eyebrow">THE UTSAVDEALS STORY</span>

            <h1>
              Everyday Essentials.
              <span> Thoughtfully Delivered.</span>
            </h1>

            <p>
              Making everyday grocery shopping simpler for Indian households,
              with convenient access to the essentials that make a house feel
              like home.
            </p>

            <div className="about-hero-actions">
              <Link to="/products" className="about-primary-btn">
                Explore Our Store <span>→</span>
              </Link>

              <a href="#our-story" className="about-text-link">
                Discover Our Story
              </a>
            </div>
          </div>

          <div className="about-hero-image">
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85"
              alt="Fresh grocery essentials arranged for everyday shopping"
            />

            <div className="about-image-caption">
              <span>UTSAVDEALS</span>
              <p>Thoughtful choices for everyday living.</p>
            </div>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS */}

      <section className="about-highlights">
        <div className="about-highlights-container">
          {highlights.map((item, index) => (
            <div className="about-highlight-item" key={index}>
              <div className="about-highlight-icon">{item.icon}</div>

              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* OUR STORY */}

      <section className="about-story" id="our-story">
        <div className="about-story-container">
          <div className="about-story-image">
            <img
              src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&fm=jpg&q=85&w=1100"
              alt="Grocery essentials arranged in a store"
              loading="lazy"
            />

            <div className="about-story-image-label">
              Everyday needs. One convenient place.
            </div>
          </div>
          <div className="about-story-content">
            <span className="about-eyebrow">A LITTLE ABOUT US</span>

            <h2>
              A little easier,
              <span> every day.</span>
            </h2>

            <p>
              Grocery shopping is a part of everyday life. From kitchen staples
              to household essentials, every home needs products it can rely on.
            </p>

            <p>
              UtsavDeals is built around a simple idea: making everyday shopping
              more convenient and straightforward. We want customers to find
              their essentials in one place and enjoy a comfortable shopping
              experience.
            </p>

            <p>
              Our journey is about understanding everyday household needs and
              continuously working to serve them better.
            </p>

            <Link to="/products" className="about-story-link">
              Discover Everyday Essentials <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* BRAND VALUES */}

      <section className="about-values">
        <div className="about-section-heading">
          <span className="about-eyebrow">WHAT MATTERS TO US</span>

          <h2>
            The values behind
            <span> UtsavDeals.</span>
          </h2>

          <p>
            Simple principles that guide the experience we want to create for
            every customer.
          </p>
        </div>

        <div className="about-values-grid">
          {values.map((item) => (
            <article className="about-value-card" key={item.number}>
              <div className="about-value-top">
                {/* <span className="about-value-number">{item.number}</span> */}

                <span className="about-value-icon">{item.icon}</span>
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <div className="about-value-line"></div>
            </article>
          ))}
        </div>
      </section>

      {/* CLOSING CTA */}

      <section className="about-cta">
        <div className="about-cta-content">
          <span>THANK YOU FOR BEING HERE</span>

          <h2>
            Good essentials.
            <br />
            Clear choices.
            <br />A better everyday.
          </h2>

          <p>Make UtsavDeals a part of your everyday shopping journey.</p>

          <Link to="/products" className="about-cta-btn">
            Start Shopping <span>→</span>
          </Link>
        </div>

        <div className="about-cta-decoration" aria-hidden="true">
          <span>U</span>
        </div>
      </section>
    </main>
  );
}

export default About;
