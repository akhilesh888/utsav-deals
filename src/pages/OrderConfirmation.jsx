import formatPrice from "../utils/formatPrice.js";
import PageLayout from "../components/layout/PageLayout.jsx";

import { useLocation, useParams, Link, Navigate } from "react-router-dom";
import { useState } from "react";
import checkoutBanner from "../assets/utsavdeals-cart-banner.png";
import orderSuccessIllustration from "../assets/orderSuccessIllustration.png";
import "./OrderConfirmation.css";

function OrderConfirmation() {
  const location = useLocation();
  const { orderId } = useParams();

  const order = orderId
    ? (() => {
        try {
          const savedOrders = JSON.parse(
            localStorage.getItem("orders") || "[]",
          );

          return Array.isArray(savedOrders)
            ? savedOrders.find((item) => item.id === orderId)
            : null;
        } catch {
          return null;
        }
      })()
    : location.state?.order;
  const [copied, setCopied] = useState(false);
  if (!order) {
    return <Navigate to="/my-orders" replace />;
  }
  const customer = order.customer || {};
  const address = order.address || {};
  const subtotal = Number(order.subtotal) || 0;
  const deliveryCharge = Number(order.deliveryCharge) || 0;
  const grandTotal = Number(order.grandTotal) || 0;

  async function handleCopyOrderId() {
    try {
      await navigator.clipboard.writeText(order.id);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function handleWhatsAppOrder() {
    const itemsMessage = (Array.isArray(order.items) ? order.items : [])
      .map(
        (item) =>
          `${item.name} x ${item.quantity} = ${formatPrice(
            item.price * item.quantity,
          )}`,
      )
      .join("\n");

    const message = `
*New Order - UtsavDeals*

Order ID: ${order.orderNumber || order.id}
Order Date: ${order.orderDate}

*Customer Details*
Name: ${customer.name || "Not provided"}
Mobile: ${customer.mobile || "Not provided"}

*Ordered Products*
${itemsMessage}

Subtotal: ${formatPrice(subtotal)}
Delivery: ${formatPrice(deliveryCharge)}
*Grand Total: ${formatPrice(grandTotal)}*

*Delivery Address*
${address.house || ""}
${address.street || ""}
${address.city || ""}, ${address.state || ""} - ${address.pinCode || ""}

Payment Method: ${order.paymentMethod || "Not provided"}
Payment Status: ${order.paymentStatus || "Pending"}
  `.trim();

    const whatsappURL = `https://wa.me/919599503510?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  }

  const timelineSteps = ["Order Placed", "Processing", "Shipped", "Delivered"];
  const totalQuantity = Array.isArray(order.items)
    ? order.items.reduce((total, item) => {
        if (
          item &&
          item.id != null &&
          item.name &&
          Number.isFinite(Number(item.price)) &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
        ) {
          return total + item.quantity;
        }

        return total;
      }, 0)
    : 0;
  const statusHistory = Array.isArray(order.statusHistory)
    ? order.statusHistory.filter(
        (event) => event && typeof event.status === "string",
      )
    : [];

  const currentTimelineStatus =
    order.status === "Cancelled"
      ? [...statusHistory]
          .reverse()
          .find((event) => event.status !== "Cancelled")?.status ||
        "Order Placed"
      : order.status || "Order Placed";

  const currentStepIndex = timelineSteps.indexOf(currentTimelineStatus);

  return (
    <PageLayout className="order-confirmation-page">
      <div className="page-container">
        <div className="page-content">
          <section className="oc-hero">
            {/* Left: Success Illustration */}
            <div className="oc-hero-visual">
              <img
                src={orderSuccessIllustration}
                alt="Order Placed Successfully"
              />
            </div>

            {/* Right: Order Information */}

            <div className="oc-hero-content">
              <span className="oc-hero-label">ORDER CONFIRMED</span>
              <h1>
                Thank you for shopping with
                <span>UtsavDeals!</span>
              </h1>

              <p>Your order has been received and is being processed.</p>

              <div className="oc-order-number">
                <div className="oc-order-id-info">
                  <div className="oc-order-label">
                    <span>▣</span>
                    <span>
                      Order ID :-<strong>{order.id}</strong>
                    </span>
                  </div>
                </div>

                <button type="button" onClick={handleCopyOrderId}>
                  <span>▢</span>
                  {copied ? "Copied" : "Copy"}
                </button>

                <div className="oc-hero-date">
                  <span>▦</span>
                  <span>Order Date: {order.orderDate}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="oc-timeline-card">
            <div className="oc-timeline-heading">
              <span>🚚</span>
              <h2>Order Status</h2>
            </div>

            {order.status === "Cancelled" && (
              <div className="oc-cancelled-message">
                This order has been cancelled.
              </div>
            )}

            <div className="oc-timeline">
              {timelineSteps.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;

                const historyEntry = [...statusHistory]
                  .reverse()
                  .find((event) => event.status === step);

                return (
                  <div
                    className={`oc-timeline-step ${
                      isCompleted ? "completed" : "upcoming"
                    } ${isCurrent ? "current" : ""}`}
                    key={step}
                  >
                    <div className="oc-timeline-circle">
                      {["✓", "📦", "🚚", "✓"][index]}
                    </div>

                    <strong>{step}</strong>

                    <span>
                      {historyEntry?.date ||
                        (isCompleted ? "Completed" : "Upcoming")}
                    </span>

                    {isCurrent && (
                      <small>
                        {order.status === "Delivered"
                          ? "Completed"
                          : "In Progress"}
                      </small>
                    )}
                  </div>
                );
              })}
            </div>

            <section className="oc-order-details">
              {/* Left: Products */}
              <div className="oc-products-card">
                <div className="oc-section-heading">
                  <h2>Items in Your Order</h2>
                  <span>{totalQuantity} Items</span>
                </div>

                {(Array.isArray(order.items) ? order.items : [])
                  .filter(
                    (item) =>
                      item &&
                      item.id != null &&
                      item.name &&
                      Number.isFinite(Number(item.price)) &&
                      Number.isInteger(item.quantity) &&
                      item.quantity > 0,
                  )
                  .map((item, index) => (
                    <div className="oc-product-row" key={item.id || index}>
                      <div className="oc-product-image">
                        {item.image || item.imageUrl ? (
                          <img
                            src={item.image || item.imageUrl}
                            alt={item.name}
                          />
                        ) : (
                          <span>🛍️</span>
                        )}
                      </div>

                      <div className="oc-product-info">
                        <strong>{item.name}</strong>
                        <span>Quantity: {item.quantity}</span>
                        <small>{formatPrice(item.price)} each</small>
                      </div>

                      <strong className="oc-product-price">
                        {formatPrice(item.price * item.quantity)}
                      </strong>
                    </div>
                  ))}
              </div>

              {/* Right: Price Summary */}
              <div className="oc-price-card">
                <h2>Price Details</h2>

                <div className="oc-price-line">
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>

                <div className="oc-price-line">
                  <span>Delivery Charge</span>
                  <strong>{formatPrice(deliveryCharge)}</strong>
                </div>

                <div className="oc-price-total">
                  <span>Grand Total</span>
                  <strong>{formatPrice(grandTotal)}</strong>
                </div>

                <p className="oc-price-note">
                  Thank you for shopping with UtsavDeals!
                </p>
              </div>
            </section>
            <section className="oc-delivery-payment">
              {/* Delivery Address */}
              <div className="oc-info-card">
                <div className="oc-section-heading">
                  <h2>Delivery Address</h2>
                  <span>📍</span>
                </div>
                <div className="oc-address-content">
                  <strong>{customer.name || "Not provided"}</strong>

                  <p>
                    {address.house || "Not provided"},{" "}
                    {address.street || "Not provided"}
                  </p>

                  <p>
                    {address.city || "Not provided"},{" "}
                    {address.state || "Not provided"} -{" "}
                    {address.pinCode || "Not provided"}
                  </p>

                  <p>Mobile: {customer.mobile || "Not provided"}</p>

                  {customer.email && <p>Email: {customer.email}</p>}
                </div>
              </div>

              {/* Payment Details */}
              <div className="oc-info-card">
                <div className="oc-section-heading">
                  <h2>Payment Details</h2>
                  <span>💳</span>
                </div>

                <div className="oc-payment-content">
                  <div>
                    <span>Payment Method</span>
                    <strong>
                      {order.paymentMethod === "COD"
                        ? "Cash on Delivery"
                        : order.paymentMethod === "UPI"
                          ? "UPI Payment"
                          : order.paymentMethod === "CARD"
                            ? "Credit / Debit Card"
                            : order.paymentMethod}
                    </strong>
                  </div>

                  <div>
                    <span>Order Amount</span>
                    <strong>{formatPrice(grandTotal)}</strong>
                  </div>

                  <div>
                    <span>Order Status</span>
                    <strong>{order.status}</strong>
                  </div>
                </div>
                <div>
                  <span>Payment Status</span>
                  <strong className="payment-pending">
                    {order.paymentStatus || "Pending"}
                  </strong>
                </div>
              </div>
            </section>
          </section>

          <div className="oc-actions-card">
            <div className="oc-whatsapp-action">
              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="oc-whatsapp-button"
              >
                <span>💬</span>
                Send Your Order to UtsavDeals on WhatsApp
              </button>
            </div>
            <div className="oc-actions">
              <Link to="/my-orders">
                <span className="oc-action-icon">📦</span>
                <span>View My Orders</span>
                <span className="oc-action-arrow">→</span>
              </Link>

              <Link to="/products">
                <span className="oc-action-icon">🛒</span>
                <span>Continue Shopping</span>
                <span className="oc-action-arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

export default OrderConfirmation;
