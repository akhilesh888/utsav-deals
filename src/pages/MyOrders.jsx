import formatPrice from "../utils/formatPrice.js";
import "./MyOrders.css";
import { Link } from "react-router-dom";
function MyOrders() {
  let orders = [];

  try {
    const savedOrders = JSON.parse(localStorage.getItem("orders") || "[]");

    orders = Array.isArray(savedOrders)
      ? savedOrders.filter(
          (order) =>
            order &&
            typeof order === "object" &&
            order.id &&
            Array.isArray(order.items),
        )
      : [];
  } catch {
    orders = [];
  }
  orders.sort((a, b) => {
    const timeA = Number(String(a.id).replace(/^UD/, ""));
    const timeB = Number(String(b.id).replace(/^UD/, ""));

    return (
      (Number.isFinite(timeB) ? timeB : 0) -
      (Number.isFinite(timeA) ? timeA : 0)
    );
  });

  return (
    <div className="my-orders">
      <div className="orders-banner">
        <div className="banner-content">
          <h1>My Orders</h1>
          <p>Track your orders and enjoy shopping with UtsavDeals!</p>
        </div>

        <div className="banner-illustration">
          🛵
          <span>Happy Shopping!</span>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <h3>No Orders Yet!</h3>
          <p>Your shopping journey starts here.</p>
          <Link to="/products" className="shop-now-btn">
            Start Shopping
          </Link>
        </div>
      ) : (
        orders.map((order, index) => (
          <div className="order-card" key={order.id}>
            <div className="order-header">
              <div>
                <h3>Order #{order.id}</h3>
                <p>Placed on: {order.orderDate}</p>
              </div>

              <div
                className={`order-status status-${(
                  order.status || "Order Placed"
                )
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}
              >
                {order.status || "Order Placed"}
              </div>
            </div>

            <div className="order-details">
              <div className="detail-section">
                <h4 className="detail-section-title">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <circle cx="9" cy="10" r="2.5" />
                    <path d="M5.5 17c.5-2 2-3 3.5-3s3 1 3.5 3" />
                    <path d="M15 9h3M15 13h3" />
                  </svg>
                  Customer Details
                </h4>

                <div className="detail-info-row">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21a8 8 0 0 1 16 0" />
                  </svg>
                  <span>{order.customer?.name || "Not provided"}</span>
                </div>

                <div className="detail-info-row">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.79a2 2 0 0 1-.45 2.11L8.08 9.92a16 16 0 0 0 6 6l1.3-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.57 2.79.69A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span>{order.customer?.mobile || "Not provided"}</span>
                </div>

                <div className="detail-info-row">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  <span>{order.customer?.email || "Email not provided"}</span>
                </div>
              </div>

              <div className="detail-section">
                <h4 className="detail-section-title">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  Delivery Address
                </h4>

                <div className="address-info-row">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m3 10 9-7 9 7" />
                    <path d="M5 9v12h14V9M9 21v-7h6v7" />
                  </svg>
                  <div>
                    <span>House / Flat</span>
                    <strong>{order.address?.house || "Not provided"}</strong>
                  </div>
                </div>

                <div className="address-info-row">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 7h18M3 12h18M3 17h18" />
                    <path d="M7 5v4M16 10v4M10 15v4" />
                  </svg>
                  <div>
                    <span>Street / Area</span>
                    <strong>{order.address?.street || "Not provided"}</strong>
                  </div>
                </div>

                <div className="address-info-row">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 21h18M5 21V7l7-4 7 4v14" />
                    <path d="M9 21v-5h6v5M9 9h.01M15 9h.01" />
                  </svg>
                  <div>
                    <span>City / District</span>
                    <strong>{order.address?.city || "Not provided"}</strong>
                  </div>
                </div>

                <div className="address-info-row">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 4h16v16H4z" />
                    <path d="M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" />
                  </svg>
                  <div>
                    <span>PIN Code</span>
                    <strong>{order.address?.pinCode || "Not provided"}</strong>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h4>Order Summary</h4>
                {order.items
                  .filter(
                    (item) =>
                      item &&
                      item.id != null &&
                      item.name &&
                      Number.isFinite(Number(item.price)) &&
                      Number.isInteger(item.quantity) &&
                      item.quantity > 0,
                  )
                  .map((item) => (
                    <div className="price-row" key={item.id}>
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
              </div>

              <div className="detail-section payment-section">
                <h4>Payment Method</h4>
                <p>
                  {order.paymentMethod === "COD"
                    ? "Cash on Delivery"
                    : order.paymentMethod === "UPI"
                      ? "UPI Payment"
                      : order.paymentMethod === "CARD"
                        ? "Credit / Debit Card"
                        : order.paymentMethod || "Not specified"}
                </p>

                <h4>Payment Status</h4>
                <p className="payment-pending">
                  {order.paymentStatus || "Pending"}
                </p>
              </div>
              <div className="order-action">
                <Link
                  to={`/order-confirmation/${order.id}`}
                  className="view-order-btn"
                >
                  View Order Details
                </Link>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default MyOrders;
