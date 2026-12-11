import { Link, useLocation } from "react-router-dom";
import utsavDealsLogo from "../../assets/utsavdeals-logo.png";
import "./Footer.css";

function Footer() {
  const location = useLocation();

  // Hide public footer on admin pages
  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="site-footer">
      <div className="footer-container">
        {/* Column 1: Brand */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <img src={utsavDealsLogo} alt="UtsavDeals" />
          </Link>

          <p>Everyday groceries and household essentials for your home.</p>

          <div className="footer-brand-tagline">Har Ghar Ki Zaroorat</div>
        </div>

        {/* Column 2: Quick Links */}
        <div className="footer-column">
          <h4>Quick Links</h4>

          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-and-conditions">Terms & Conditions</Link>
          <Link to="/returns-policy">Returns Policy</Link>
        </div>

        {/* Column 3: Customer Support */}
        <div className="footer-column">
          <h4>Customer Support</h4>

          <a href="tel:+919599503510">☎ Call: 9599503510</a>

          <a href="mailto:utsavdealshare@gmail.com">
            ✉ Email: utsavdealshare@gmail.com
          </a>
        </div>

        {/* Column 4: Follow Us */}
        <div className="footer-column">
          <h4>Follow Us</h4>

          <div className="social-links">
            {/* Facebook */}
            <a
              href="YOUR_FACEBOOK_URL"
              className="social-icon-link facebook-icon"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z" />
              </svg>
            </a>

            {/* Instagram */}
            <a
              href="YOUR_INSTAGRAM_URL"
              className="social-icon-link instagram-icon"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="17.5" cy="6.8" r="1.2" />
              </svg>
            </a>

            {/* WhatsApp */}
            <a
              href="https://wa.me/919599503510"
              className="social-icon-link whatsapp-icon"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Support"
            >
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 2.5A13.4 13.4 0 0 0 4.45 22.7L2.5 29.5l7-1.84A13.5 13.5 0 1 0 16 2.5Zm0 24.5a11 11 0 0 1-5.6-1.53l-.4-.24-4.15 1.09 1.1-4.04-.27-.42A11 11 0 1 1 16 27Zm6.04-8.24c-.33-.17-1.96-.97-2.26-1.08-.3-.11-.52-.17-.74.17-.22.33-.85 1.08-1.04 1.3-.19.22-.38.25-.71.08-.33-.16-1.4-.52-2.66-1.65-.98-.87-1.64-1.95-1.83-2.28-.19-.33-.02-.51.14-.68.15-.15.33-.39.5-.58.16-.19.22-.33.33-.55.11-.22.06-.41-.03-.58-.08-.16-.74-1.78-1.02-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.58.08-.88.41-.3.33-1.15 1.13-1.15 2.75s1.18 3.19 1.34 3.41c.16.22 2.32 3.54 5.62 4.96.78.34 1.39.54 1.86.69.78.25 1.49.22 2.05.13.63-.09 1.96-.8 2.24-1.57.28-.77.28-1.43.19-1.57-.08-.14-.3-.22-.63-.39Z" />
              </svg>
            </a>
          </div>
          <Link to="/about">About</Link>
          <Link to="/blog">Blog</Link>
        </div>
      </div>
      {/* Copyright */}
      <div className="footer-bottom">
        <div className="footer-bottom-content">
          © {new Date().getFullYear()} UtsavDeals. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
