import "./TobBar.css";
function TopBar() {
  return (
    <div className="top-bar">
      <div className="top-bar-container">
        <div className="top-bar-item">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h12v11H3zM15 10h4l3 4v3h-7z" />
            <circle cx="7" cy="19" r="2" />
            <circle cx="18" cy="19" r="2" />
          </svg>
          <span>Free Delivery on Orders Above ₹499</span>
        </div>

        <div className="top-bar-item">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <span>Secure Payments</span>
        </div>

        <div className="top-bar-item">
          <span>Order on Whatsapp</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 13v-2a8 8 0 0 1 16 0v2"></path>
            <rect x="3" y="12" width="4" height="7" rx="2"></rect>
            <rect x="17" y="12" width="4" height="7" rx="2"></rect>
            <path d="M17 19c0 2-2 3-5 3h-1"></path>
          </svg>
          <span>+91-9599503510</span>
        </div>
      </div>
    </div>
  );
}

export default TopBar;
