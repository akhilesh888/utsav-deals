import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";
import "./Header.css";
import UtsavLogo from "../../assets/UtsavLogo.png";
import formatPrice from "../../utils/formatPrice.js";
import TopBar from "./TopBar.jsx";
import MainMenu from "./MainMenu.jsx";
import { useCustomerAuth } from "../../context/CustomerAuthContext.jsx";

function Header() {
  const { cartItems } = useCart();

  const { customer, loading: customerLoading, logout } = useCustomerAuth();

  const handleCustomerLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Customer logout failed:", error);
    }
  };

  const navigate = useNavigate();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const totalQuantity = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );
  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
  const handleSearch = (e) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    navigate(`/products?search=${encodeURIComponent(query)}`);

    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const closeMenu = () => setMobileMenuOpen(false);

  const navLinks = [
    { label: "Home", path: "/" },
    { label: "Products", path: "/products" },
    { label: "My Orders", path: "/my-orders" },
  ];

  return (
    <header className="site-header">
      <TopBar />
      <div className="header-container">
        {/* Logo */}
        <Link
          to="/"
          className="header-brand"
          aria-label="UtsavDeals home"
          onClick={closeMenu}
        >
          <img src={UtsavLogo} alt="UtsavDeals" />
        </Link>

        {/* Desktop Navigation */}
        {/* <nav className="header-navigation" aria-label="Main navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `header-nav-link ${isActive ? "active" : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav> */}

        {/* Header Actions */}
        <div className="header-actions">
          {/* Search Toggle */}
          <button
            type="button"
            className={`header-icon-btn ${searchOpen ? "active" : ""}`}
            onClick={() => setSearchOpen((previous) => !previous)}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
          >
            {searchOpen ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
              </svg>
            )}
          </button>

          {/* Customer Account */}

          {/* Customer Account */}
          <div className="header-account">
            <Link
              to={customer ? "/account" : "/login"}
              className="header-account-link"
              aria-label={customer ? "My Account" : "Customer Login"}
              title={customer ? "My Account" : "Login or Register"}
            >
              <svg
                className={`header-account-ring ${
                  customer ? "logged-in" : "logged-out"
                }`}
                viewBox="0 0 64 64"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="header-account-text-path"
                    d="M 32,32 m -19.5,0 a 19.5,19.5 0 1,1 39,0 a 19.5,19.5 0 1,1 -39,0"
                  />
                </defs>

                <circle
                  cx="32"
                  cy="32"
                  r="30"
                  className="header-account-outer-ring"
                />

                <text className="header-account-ring-text">
                  <textPath
                    href="#header-account-text-path"
                    startOffset="25%"
                    textAnchor="middle"
                    textLength={customer ? undefined : 55}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {customer
                      ? (customer.first_name || "ACCOUNT")
                          .toUpperCase()
                          .slice(0, 12)
                      : "LOGIN • REGISTER"}
                  </textPath>
                </text>

                <circle
                  cx="32"
                  cy="32"
                  r="16"
                  className="header-account-inner-circle"
                />

                {customer?.avatar_url ? (
                  <image
                    href={customer.avatar_url}
                    x="16"
                    y="16"
                    width="32"
                    height="32"
                    preserveAspectRatio="xMidYMid slice"
                    clipPath="circle(16px at 32px 32px)"
                  />
                ) : customer ? (
                  <>
                    <circle
                      cx="32"
                      cy="32"
                      r="16"
                      fill="#E87522"
                      stroke="none"
                    />
                    <text
                      x="32"
                      y="38"
                      textAnchor="middle"
                      fontSize="17"
                      fontWeight="700"
                      fill="#FFFFFF"
                    >
                      {(customer.first_name || customer.full_name || "U")
                        .trim()
                        .charAt(0)
                        .toUpperCase()}
                    </text>
                  </>
                ) : (
                  <>
                    <g className="header-account-person">
                      <circle cx="32" cy="27" r="5" />
                      <path d="M22 43c0-6 4-10 10-10s10 4 10 10" />
                    </g>

                    <g className="header-account-add-badge">
                      <circle cx="43" cy="40" r="5" />
                      <path d="M43 37.5v5 M40.5 40h5" />
                    </g>
                  </>
                )}

                <circle
                  cx="32"
                  cy="48"
                  r="4"
                  className="header-account-status-dot"
                />
              </svg>
            </Link>
          </div>

          {/* Cart */}
          <Link to="/cart" className="header-cart-btn">
            <span className="header-cart-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              {totalQuantity > 0 && (
                <span className="cart-quantity-badge">{totalQuantity}</span>
              )}
            </span>

            <span className="header-cart-info">
              {/* <span className="header-cart-label">Cart</span> */}
              <span className="header-cart-total">
                {formatPrice(cartTotal)}
              </span>
            </span>
          </Link>

          {/* Mobile Menu Toggle */}
          {/* <button
            type="button"
            className="header-menu-btn"
            onClick={() => setMobileMenuOpen((previous) => !previous)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            )}
          </button> */}
        </div>
      </div>

      {/* Toggle Search Field */}
      {searchOpen && (
        <div className="header-search-panel">
          <form onSubmit={handleSearch}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              type="search"
              placeholder="Search rice, atta, dal, oil..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              aria-label="Search grocery products"
            />

            <button type="submit" disabled={!searchQuery.trim()}>
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="mobile-navigation" aria-label="Mobile navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={closeMenu}
              className={({ isActive }) =>
                `mobile-nav-link ${isActive ? "active" : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <Link
            to={customer ? "/account" : "/login"}
            className="mobile-nav-link"
            onClick={closeMenu}
          >
            {customer ? "My Account" : "Login / Register"}
          </Link>
        </nav>
      )}
      <MainMenu />
    </header>
  );
}

export default Header;
