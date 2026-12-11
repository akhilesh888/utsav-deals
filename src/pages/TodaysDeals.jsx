import { useEffect, useState } from "react";
import hurryDealsService from "../services/products/hurryDealsService.js";
import ProductCard from "../components/products/ProductCard.jsx";
import "./TodaysDeals.css";
import todaysDealsBanner from "../assets/todays-deals-banner.png";

function TodaysDeals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(null);
  const hours = Math.floor((timeLeft || 0) / 3600);
  const minutes = Math.floor(((timeLeft || 0) % 3600) / 60);
  const seconds = (timeLeft || 0) % 60;

  const formatTime = (value) => String(value).padStart(2, "0");

  useEffect(() => {
    async function loadDeals() {
      try {
        const data = await hurryDealsService.getDeals();

        setDeals(data.campaign_active ? data.products : []);

        if (data.campaign_active && data.end_time && data.server_time) {
          setTimeLeft(
            Math.max(0, Number(data.end_time) - Number(data.server_time)),
          );
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDeals();
  }, []);
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((current) => {
        if (current === null || current <= 0) {
          return current;
        }

        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <main className="todays-deals-page" aria-busy="true">
        <div className="todays-deals-banner">
          <img
            src={todaysDealsBanner}
            alt="Today's Deals - Shop Smart, Save More"
          />
        </div>

        <section className="hurry-deals-section">
          <div className="hurry-deals-heading">
            <div className="hurry-deals-intro">
              <div className="hurry-deals-title">
                <span className="hurry-alarm-icon">⏰</span>
                <h1>Hurry! Deals Ending Soon</h1>
              </div>
              <p>Grab these exciting offers before time runs out!</p>
            </div>

            <div className="hurry-countdown">
              {[1, 2, 3].map((item) => (
                <div className="countdown-box skeleton-countdown" key={item}>
                  <span className="skeleton-line"></span>
                  <span className="skeleton-line small"></span>
                </div>
              ))}
            </div>
          </div>

          <div className="todays-deals-grid skeleton-grid">
            {Array.from({ length: 8 }).map((_, index) => (
              <div className="deal-skeleton-card" key={index}>
                <div className="skeleton-image"></div>
                <div className="skeleton-line"></div>
                <div className="skeleton-line short"></div>
                <div className="skeleton-line price"></div>
                <div className="skeleton-button"></div>
              </div>
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return <main>Error: {error}</main>;
  }

  return (
    <main className="todays-deals-page">
      <div className="todays-deals-banner">
        <img
          src={todaysDealsBanner}
          alt="Today's Deals - Shop Smart, Save More"
        />
      </div>
      <section className="hurry-deals-section">
        <div className="hurry-deals-heading">
          <div className="hurry-deals-intro">
            <div className="hurry-deals-title">
              <span className="hurry-alarm-icon">
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {/* Alarm bells */}
                  <path d="M17 11 Q10 5 6 13 Q5 17 9 19" />
                  <path d="M47 11 Q54 5 58 13 Q59 17 55 19" />

                  {/* Bell supports */}
                  <path d="M17 14 L20 18 M47 14 L44 18" />

                  {/* Clock body */}
                  <circle cx="32" cy="34" r="23" />

                  {/* Clock stands */}
                  <path d="M19 53 L15 59 M45 53 L49 59" />

                  {/* Clock numbers */}
                  <g
                    fill="currentColor"
                    stroke="none"
                    fontSize="6.5"
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    <text x="32" y="17">
                      12
                    </text>
                    <text x="40.5" y="19.5">
                      1
                    </text>
                    <text x="47" y="27">
                      2
                    </text>
                    <text x="49" y="34">
                      3
                    </text>
                    <text x="47" y="42">
                      4
                    </text>
                    <text x="40.5" y="49">
                      5
                    </text>
                    <text x="32" y="51">
                      6
                    </text>
                    <text x="23.5" y="49">
                      7
                    </text>
                    <text x="17" y="42">
                      8
                    </text>
                    <text x="15" y="34">
                      9
                    </text>
                    <text x="17" y="27">
                      10
                    </text>
                    <text x="23.5" y="19.5">
                      11
                    </text>
                  </g>

                  {/* Clock hands */}
                  <path d="M32 34 L32 23 M32 34 L40 38" />
                  <circle cx="32" cy="34" r="1.8" fill="currentColor" />
                </svg>
              </span>

              <h1>Hurry! Deals Ending Soon</h1>
            </div>

            <p>Grab these exciting offers before time runs out!</p>
          </div>

          <div className="hurry-countdown">
            {[
              { label: "Hours", value: hours },
              { label: "Minutes", value: minutes },
              { label: "Seconds", value: seconds },
            ].map((item) => (
              <div className="countdown-box" key={item.label}>
                <span className="countdown-number">
                  {formatTime(item.value)}
                </span>
                <span className="countdown-label">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        {deals.length === 0 ? (
          <p>No active deals right now.</p>
        ) : (
          <div className="todays-deals-grid">
            {deals.map((product) => {
              const regularPrice = Number(product.regular_price);
              const offerPrice = Number(product.offer_price);

              const discount =
                regularPrice > offerPrice
                  ? Math.round(
                      ((regularPrice - offerPrice) / regularPrice) * 100,
                    )
                  : 0;

              return (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  price={offerPrice}
                  originalPrice={regularPrice}
                  image={product.image}
                  inStock={product.in_stock}
                  discount={discount}
                />
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default TodaysDeals;
