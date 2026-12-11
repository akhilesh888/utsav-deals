import formatPrice from "../utils/formatPrice.js";
import utsavDealsLogo from "../assets/utsavdeals-logo.png";
import "./AdminOrders.css";
import { useEffect, useState } from "react";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";
import { useNavigate } from "react-router-dom";
import LoadingOverlay from "../components/common/LoadingOverlay.jsx";

function AdminOrders() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [ordersPerPage, setOrdersPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("newest");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
  // Final order status correction
  const [orderToCorrect, setOrderToCorrect] = useState(null);
  const [correctionStatus, setCorrectionStatus] = useState("");
  const [correctionReason, setCorrectionReason] = useState("");
  const [correctionAcknowledged, setCorrectionAcknowledged] = useState(false);
  const [orders, setOrders] = useState([]);
  const [availableStatuses, setAvailableStatuses] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = sessionStorage.getItem("ud_admin_token");

        const response = await fetch("/ud-api/admin/orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load orders.");
        }

        const formattedOrders = (data.orders || []).map((order) => {
          const items = (order.items || []).map((item) => ({
            id: item.id,
            name: item.name,
            image: item.image || "",
            quantity: Number(item.quantity || 0),
            image: item.image || "",
            price:
              Number(item.total || 0) / Math.max(Number(item.quantity || 1), 1),
            total: Number(item.total || 0),
          }));

          const status = order.status || "pending";

          const statusLabel =
            (data.available_statuses || []).find((item) => item.slug === status)
              ?.label || status;

          const orderDate = order.date_created
            ? new Date(order.date_created).toLocaleString("en-IN")
            : "Date unavailable";

          const statusHistory = [
            {
              status: statusLabel,
              date: orderDate,
              timestamp: order.date_created
                ? new Date(order.date_created).getTime()
                : 0,
            },
            ...(order.notes || [])
              .filter((note) =>
                note.content?.includes("through UtsavDeals React Admin."),
              )
              .map((note) => {
                const statusMatch = note.content.match(
                  /Order status changed to (.+?) by /,
                );

                const reasonMatch = note.content.match(/\nReason: ([\s\S]*)$/);

                return {
                  status: statusMatch?.[1] || "Status updated",
                  date: note.date
                    ? new Date(note.date).toLocaleString("en-IN")
                    : "Date unavailable",
                  reason: reasonMatch?.[1] || "",
                  timestamp: note.date ? new Date(note.date).getTime() : 0,
                };
              }),
          ]
            .sort((a, b) => a.timestamp - b.timestamp)
            .map(({ timestamp, ...activity }) => activity);

          return {
            id: String(order.id),
            orderNumber: order.order_number,
            orderDate,
            status,
            statusLabel,
            customer: {
              name: order.customer?.name || "Customer",
              mobile: order.customer?.phone || "",
              email: order.customer?.email || "",
            },
            address: {
              house: order.address?.house || "",
              street: order.address?.street || "",
              city: order.address?.city || "",
              state: order.address?.state || "",
              pinCode: order.address?.pinCode || "",
            },
            items,
            grandTotal: Number(order.total || 0),
            subtotal: items.reduce((sum, item) => sum + item.total, 0),
            deliveryCharge: 0,
            paymentMethod: order.payment_method || "Not specified",
            statusHistory,
          };
        });
        setAvailableStatuses(data.available_statuses || []);
        setOrders(formattedOrders);
      } catch (error) {
        setOrdersError(error.message);
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchOrders();
  }, []);

  const saveOrderStatusToWooCommerce = async (orderId, status, reason = "") => {
    const token = sessionStorage.getItem("ud_admin_token");

    const response = await fetch(`/ud-api/admin/orders/${orderId}/status`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status, reason }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to update order status.");
    }

    return data;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const data = await saveOrderStatusToWooCommerce(orderId, newStatus);

      const statusLabel =
        availableStatuses.find((status) => status.slug === data.status)
          ?.label || data.status;

      setOrders((previousOrders) =>
        previousOrders.map((order) => {
          if (order.id !== orderId) return order;

          return {
            ...order,
            status: data.status,
            statusLabel,
            statusHistory: [
              ...(order.statusHistory || []),
              {
                status: statusLabel,
                date: new Date().toLocaleString("en-IN"),
              },
            ],
          };
        }),
      );
    } catch (error) {
      alert(error.message);
    }
  };

  const confirmCancelOrder = async () => {
    if (!orderToCancel) return;

    try {
      const reason = cancellationReason.trim() || "Not specified";

      const data = await saveOrderStatusToWooCommerce(
        orderToCancel.id,
        "cancelled",
        reason,
      );

      const statusLabel =
        availableStatuses.find((status) => status.slug === data.status)
          ?.label || data.status;

      setOrders((previousOrders) =>
        previousOrders.map((order) => {
          if (order.id !== orderToCancel.id) return order;

          return {
            ...order,
            status: data.status,
            statusLabel,
            cancellationReason: reason,
            statusHistory: [
              ...(order.statusHistory || []),
              {
                status: statusLabel,
                date: new Date().toLocaleString("en-IN"),
                reason,
              },
            ],
          };
        }),
      );

      setOrderToCancel(null);
      setCancellationReason("");
    } catch (error) {
      alert(error.message);
    }
  };

  const confirmOrderCorrection = async () => {
    if (
      !orderToCorrect ||
      !correctionStatus ||
      !correctionReason.trim() ||
      !correctionAcknowledged
    ) {
      return;
    }

    try {
      const reason = correctionReason.trim();

      const data = await saveOrderStatusToWooCommerce(
        orderToCorrect.id,
        correctionStatus,
        reason,
      );

      const statusLabel =
        availableStatuses.find((status) => status.slug === data.status)
          ?.label || data.status;

      setOrders((previousOrders) =>
        previousOrders.map((order) => {
          if (order.id !== orderToCorrect.id) return order;

          const previousStatus = order.statusLabel || order.status;

          return {
            ...order,
            status: data.status,
            statusLabel,
            statusHistory: [
              ...(order.statusHistory || []),
              {
                status: statusLabel,
                previousStatus,
                action: "Administrative status correction",
                date: new Date().toLocaleString("en-IN"),
                reason,
              },
            ],
            lastCorrectionReason: reason,
          };
        }),
      );

      setOrderToCorrect(null);
      setCorrectionStatus("");
      setCorrectionReason("");
      setCorrectionAcknowledged(false);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleWhatsAppConfirmation = (order) => {
    const mobile = String(order.customer?.mobile || "").replace(/\D/g, "");

    if (!mobile) {
      alert("Customer mobile number is not available.");
      return;
    }

    const phone = mobile.length === 10 ? `91${mobile}` : mobile;

    const itemsMessage = (order.items || [])
      .map(
        (item) =>
          `${item.name} x ${item.quantity} = ${formatPrice(
            item.price * item.quantity,
          )}`,
      )
      .join("\n");

    const message = `
*UtsavDeals - Order Confirmation*

Hello ${order.customer?.name || "Customer"}!

Your order has been received successfully.

*Order Details*
Order ID: ${order.orderNumber || order.id}
Order Date: ${order.orderDate}

*Your Products*
${itemsMessage}

Subtotal: ${formatPrice(order.subtotal)}
Delivery: ${formatPrice(order.deliveryCharge)}
*Grand Total: ${formatPrice(order.grandTotal)}*

*Delivery Address*
${order.address?.house || ""}
${order.address?.street || ""}
${order.address?.city || ""}, ${order.address?.state || ""} - ${order.address?.pinCode || ""}

Payment Method: ${order.paymentMethod || "Not specified"}

Thank you for choosing UtsavDeals!
Har Ghar Ki Zaroorat
  `.trim();

    const whatsappURL = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  };

  const handleOrderStatusChange = (order, newStatus) => {
    const currentStatus = order.status || "Order Placed";

    if (newStatus === currentStatus) return;

    // Final statuses require special confirmation
    if (currentStatus === "completed" || currentStatus === "cancelled") {
      setOrderToCorrect(order);
      setCorrectionStatus(newStatus);
      setCorrectionReason("");
      setCorrectionAcknowledged(false);
      return;
    }

    // Cancellation must use the existing cancellation dialog
    if (newStatus === "cancelled") {
      setCancellationReason("");
      setOrderToCancel(order);
      return;
    }

    // Normal status update
    updateOrderStatus(order.id, newStatus);
  };

  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      order.id?.toLowerCase().includes(search) ||
      order.customer?.name?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    (order) => order.status === "pending",
  ).length;

  const processingOrders = orders.filter(
    (order) => order.status === "processing",
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "completed",
  ).length;

  // Sort filtered orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    const timeA = Number(String(a.id).replace(/^UD/, ""));
    const timeB = Number(String(b.id).replace(/^UD/, ""));

    switch (sortBy) {
      case "oldest":
        return timeA - timeB;

      case "highest":
        return Number(b.grandTotal || 0) - Number(a.grandTotal || 0);

      case "lowest":
        return Number(a.grandTotal || 0) - Number(b.grandTotal || 0);

      default:
        return timeB - timeA;
    }
  });
  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  const startIndex = (currentPage - 1) * ordersPerPage;

  const paginatedOrders = sortedOrders.slice(
    startIndex,
    startIndex + ordersPerPage,
  );

  return (
    <div className="admin-orders">
      <div className="admin-dashboard-header">
        <div>
          <h1>Order Dashboard</h1>
          <p>
            Welcome, {admin?.username || "Manager"}! You are managing
            UtsavDeals.
          </p>
        </div>

        <div className="admin-header-actions">
          <span className="admin-panel-label">ADMIN PANEL</span>

          <button
            type="button"
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
      {loadingOrders && (
        <LoadingOverlay message="Loading WooCommerce orders..." />
      )}

      {ordersError && <p className="admin-orders-error">{ordersError}</p>}
      <div className="order-stats">
        <div className="stat-card total-stat">
          <span>Total Orders</span>
          <h2>{totalOrders}</h2>
        </div>

        <div className="stat-card pending-stat">
          <span>Pending</span>
          <h2>{pendingOrders}</h2>
        </div>

        <div className="stat-card processing-stat">
          <span>Processing</span>
          <h2>{processingOrders}</h2>
        </div>

        <div className="stat-card delivered-stat">
          <span>Delivered</span>
          <h2>{deliveredOrders}</h2>
        </div>
      </div>
      <div className="recent-orders-header">
        <div>
          <h2>Recent Orders</h2>
          <p>Monitor your latest customer orders</p>
        </div>
        <span>{totalOrders} Orders</span>
      </div>
      <div className="order-filters">
        <input
          type="text"
          placeholder="Search by Order ID or Customer Name..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All Orders</option>

          {availableStatuses.map((status) => (
            <option key={status.slug} value={status.slug}>
              {status.label}
            </option>
          ))}
        </select>
        <select
          className="admin-sort-select"
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="highest">Highest Amount</option>
          <option value="lowest">Lowest Amount</option>
        </select>
      </div>
      {paginatedOrders.length === 0 ? (
        <div className="no-orders-found">
          <div className="no-orders-icon">📦</div>
          <h3>No Matching Orders</h3>
          <p>
            We couldn't find any orders matching your search or selected filter.
          </p>
          <span>Try changing your search or status filter.</span>
        </div>
      ) : (
        paginatedOrders.map((order) => (
          <div className="admin-order-card" key={order.id}>
            {/* Order Header */}
            <div className="admin-order-main">
              <div>
                <span className="order-label">ORDER ID</span>
                <h3>{order.id}</h3>
                <small className="admin-order-date">{order.orderDate}</small>
              </div>

              <span
                className={`admin-order-status status-${(
                  order.status || "pending"
                )
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}
              >
                {order.statusLabel || order.status}
              </span>
            </div>

            {/* Customer and Amount */}
            <div className="admin-order-customer-row">
              <div className="admin-customer-info">
                <div className="customer-name">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21a8 8 0 0 1 16 0" />
                  </svg>
                  <strong>{order.customer?.name}</strong>
                </div>

                <div className="customer-mobile">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.79a2 2 0 0 1-.45 2.11L8.08 9.92a16 16 0 0 0 6 6l1.3-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.57 2.79.69A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span>{order.customer?.mobile}</span>
                </div>
              </div>

              <div className="admin-order-amount">
                <strong>{formatPrice(order.grandTotal)}</strong>
                <span>{order.items?.length || 0} Products</span>
              </div>
            </div>

            {/* Product Preview */}
            <div className="admin-product-grid">
              {order.items?.slice(0, 3).map((item, index) => (
                <div className="admin-product-tile" key={item.id || index}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="admin-product-image"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src =
                        "https://placehold.co/300x220?text=Product";
                    }}
                  />

                  <strong>{item.name}</strong>
                  <span>Qty: {item.quantity}</span>
                </div>
              ))}

              {order.items?.length > 3 && (
                <div className="admin-product-more">
                  +{order.items.length - 3} more
                </div>
              )}
            </div>

            {/* Expandable Order Details */}
            <details className="admin-order-details">
              <summary>View Order Details</summary>

              <div className="admin-expanded-content">
                <div>
                  <h4>Delivery Address</h4>
                  <p>
                    {order.address?.house}, {order.address?.street}
                  </p>
                  <p>
                    {order.address?.city}, {order.address?.state}
                  </p>
                  <p>PIN: {order.address?.pinCode}</p>
                </div>

                <div className="admin-expanded-products">
                  <h4>Ordered Products</h4>

                  {order.items?.map((item, index) => (
                    <div className="admin-product-row" key={item.id || index}>
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>

                <div className="admin-price-summary">
                  <p>Subtotal: {formatPrice(order.subtotal)}</p>
                  <p>Delivery: {formatPrice(order.deliveryCharge)}</p>
                  <h4>Total: {formatPrice(order.grandTotal)}</h4>
                </div>

                <p>
                  <strong>Payment Method:</strong>{" "}
                  {order.paymentMethod || "Not specified"}
                </p>
                {order.status === "cancelled" && (
                  <div className="admin-cancellation-reason">
                    <strong>Cancellation Reason</strong>
                    <p>{order.cancellationReason || "Not specified"}</p>
                  </div>
                )}
                <div className="admin-status-control">
                  <label>Update Order Status</label>

                  <select
                    value={order.status || "pending"}
                    onChange={(e) =>
                      handleOrderStatusChange(order, e.target.value)
                    }
                  >
                    {availableStatuses.map((status) => (
                      <option key={status.slug} value={status.slug}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="admin-order-actions">
                  <h4>Order Actions</h4>

                  <button
                    type="button"
                    className="view-order-btn"
                    onClick={() => setSelectedOrder(order)}
                  >
                    View Full Order
                  </button>
                  <button
                    type="button"
                    className="admin-whatsapp-order-btn"
                    onClick={() => handleWhatsAppConfirmation(order)}
                  >
                    <span>💬</span>
                    Send WhatsApp Confirmation
                  </button>
                  <button
                    type="button"
                    className="cancel-order-btn"
                    onClick={() => {
                      setCancellationReason("");
                      setOrderToCancel(order);
                    }}
                    disabled={
                      order.status === "cancelled" ||
                      order.status === "completed"
                    }
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="m9 9 6 6m0-6-6 6" />
                    </svg>

                    <span>Cancel Order</span>
                  </button>
                </div>
              </div>
            </details>
            {/* Horizontal Order Activity Timeline */}
            <div className="admin-order-timeline">
              <h4>Order Activity</h4>

              <div className="timeline-scroll">
                <div className="timeline-track">
                  {(Array.isArray(order.statusHistory) &&
                  order.statusHistory.length > 0
                    ? order.statusHistory
                    : [
                        {
                          status: "pending",
                          date: order.orderDate || "Date unavailable",
                        },
                      ]
                  ).map((activity, index, activities) => {
                    const statusClasses = {
                      "Order Placed": "placed",
                      Processing: "processing",
                      Shipped: "shipped",
                      Delivered: "delivered",
                      Cancelled: "cancelled",
                    };

                    const statusClass =
                      statusClasses[activity.status] || "default";

                    const icons = {
                      "Order Placed": "🛍️",
                      Processing: "📦",
                      Shipped: "🚚",
                      Delivered: "✓",
                      Cancelled: "×",
                    };

                    return (
                      <div
                        className={`timeline-step timeline-${statusClass}`}
                        key={`${activity.status}-${index}`}
                      >
                        {index < activities.length - 1 && (
                          <div className="timeline-connector"></div>
                        )}

                        <div className="timeline-marker">
                          <span>{icons[activity.status] || "•"}</span>
                        </div>

                        <div className="timeline-content">
                          <strong>{activity.status}</strong>

                          <span>{activity.date || "Date unavailable"}</span>

                          {activity.reason && (
                            <small>Reason: {activity.reason}</small>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
      {selectedOrder && (
        <div
          className="order-modal-backdrop"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="order-modal-header">
              <div className="invoice-brand">
                <img
                  src={utsavDealsLogo}
                  alt="UtsavDeals"
                  className="invoice-logo"
                />

                <div className="invoice-heading">
                  <h2 id="order-modal-title">Order Invoice</h2>

                  <p>Invoice No: INV-{selectedOrder.id}</p>

                  <span>Order Date: {selectedOrder.orderDate}</span>
                </div>
              </div>
              <button
                type="button"
                className="print-invoice-btn"
                onClick={() => window.print()}
              >
                Print Invoice
              </button>
              <button
                type="button"
                className="order-modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                ×
              </button>
            </div>
            <div className="order-modal-info-grid">
              <div className="order-modal-section">
                <h4>Customer Information</h4>
                <p>{selectedOrder.customer?.name}</p>
                <p>{selectedOrder.customer?.mobile}</p>
                <p>{selectedOrder.customer?.email}</p>
              </div>

              <div className="order-modal-section">
                <h4>Delivery Address</h4>
                <p>
                  {selectedOrder.address?.house},{" "}
                  {selectedOrder.address?.street}
                </p>
                <p>
                  {selectedOrder.address?.city}, {selectedOrder.address?.state}{" "}
                  - {selectedOrder.address?.pinCode}
                </p>
              </div>
            </div>

            <div className="order-modal-section">
              <h4>Ordered Products</h4>

              {selectedOrder.items?.map((item, index) => (
                <div className="order-modal-product" key={item.id || index}>
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}

                  <div>
                    <strong>{item.name}</strong>
                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className="order-modal-section">
              <h4>Payment Summary</h4>

              <p>
                Payment Method: {selectedOrder.paymentMethod || "Not specified"}
              </p>

              <div className="order-modal-total">
                <span>Subtotal</span>
                <strong>{formatPrice(selectedOrder.subtotal)}</strong>
              </div>

              <div className="order-modal-total">
                <span>Delivery</span>
                <strong>{formatPrice(selectedOrder.deliveryCharge)}</strong>
              </div>

              <div className="order-modal-total grand-total">
                <span>Grand Total</span>
                <strong>{formatPrice(selectedOrder.grandTotal)}</strong>
              </div>
            </div>
            <div className="invoice-thank-you">
              <h3>Thank You for Choosing UtsavDeals!</h3>
              <p>
                Your trust means a lot to us. We look forward to serving you
                again.
              </p>
              <span>Har Ghar Ki Zaroorat</span>
            </div>
          </div>
        </div>
      )}
      {orderToCancel && (
        <div
          className="cancel-modal-backdrop"
          onClick={() => setOrderToCancel(null)}
        >
          <div
            className="cancel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cancel-modal-icon">
              <span>!</span>
            </div>

            <h3 id="cancel-modal-title">Cancel This Order?</h3>

            <p>
              Are you sure you want to cancel order{" "}
              <strong>{orderToCancel.id}</strong>?
            </p>
            <div className="cancellation-reason-field">
              <label htmlFor="cancellationReason">
                Reason for Cancellation
              </label>

              <select
                id="cancellationReason"
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
              >
                <option value="">No reason specified</option>
                <option value="Customer requested cancellation">
                  Customer requested cancellation
                </option>
                <option value="Product unavailable">Product unavailable</option>
                <option value="Payment issue">Payment issue</option>
                <option value="Duplicate order">Duplicate order</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <p className="cancel-warning-text">
              This action will update the order status to Cancelled.
            </p>

            <div className="cancel-modal-actions">
              <button
                type="button"
                className="keep-order-btn"
                onClick={() => {
                  setOrderToCancel(null);
                  setCancellationReason("");
                }}
              >
                Keep Order
              </button>

              <button
                type="button"
                className="confirm-cancel-btn"
                onClick={confirmCancelOrder}
              >
                Yes, Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Final Order Status Correction Dialog */}
      {orderToCorrect && (
        <div
          className="cancel-modal-backdrop correction-modal-backdrop"
          onClick={() => {
            setOrderToCorrect(null);
            setCorrectionStatus("");
            setCorrectionReason("");
            setCorrectionAcknowledged(false);
          }}
        >
          <div
            className="cancel-modal correction-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="correction-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="correction-alert-header">
              <div className="correction-alert-icon">
                <svg viewBox="0 0 24 24">
                  <path d="M10.3 3.9 2.5 17.4A2 2 0 0 0 4.2 20.5h15.6a2 2 0 0 0 1.7-3.1L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
              </div>

              <h3>
                {orderToCorrect.status === "cancelled"
                  ? "ORDER REOPENING"
                  : "IMPORTANT STATUS CHANGE"}
              </h3>

              <span>ATTENTION REQUIRED</span>
            </div>

            <h3 id="correction-modal-title">
              {orderToCorrect.status === "cancelled"
                ? "Reopen Cancelled Order?"
                : "Change Completed Order Status?"}
            </h3>

            <p>
              Order ID: <strong>{orderToCorrect.id}</strong>
            </p>

            <p className="correction-warning-text">
              {orderToCorrect.status === "cancelled"
                ? "This order was previously cancelled. Reopening it will change its current status."
                : "This order has already been marked as Completed. Changing its status requires careful verification."}
            </p>

            <p className="correction-history-note">
              Previous activity records will remain in the order history. No
              payment refund or payment reversal will happen automatically.
            </p>

            <div className="correction-form-field">
              <label htmlFor="correctionStatus">Select New Order Status</label>

              <select
                id="correctionStatus"
                value={correctionStatus}
                onChange={(e) => setCorrectionStatus(e.target.value)}
              >
                <option value="">Select status</option>
                {availableStatuses.map((status) => (
                  <option key={status.slug} value={status.slug}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="correction-form-field">
              <label htmlFor="correctionReason">Reason for Correction *</label>

              <textarea
                id="correctionReason"
                rows={3}
                value={correctionReason}
                onChange={(e) => setCorrectionReason(e.target.value)}
                placeholder="Explain why this order status needs correction..."
              />
            </div>

            <label className="correction-acknowledgement">
              <input
                type="checkbox"
                checked={correctionAcknowledged}
                onChange={(e) => setCorrectionAcknowledged(e.target.checked)}
              />

              <span>
                I understand that this action changes the order's final status
                and will be recorded in its activity history.
              </span>
            </label>

            <div className="cancel-modal-actions correction-modal-actions">
              <button
                type="button"
                className="keep-order-btn"
                onClick={() => {
                  setOrderToCorrect(null);
                  setCorrectionStatus("");
                  setCorrectionReason("");
                  setCorrectionAcknowledged(false);
                }}
              >
                Keep Current Status
              </button>

              <button
                type="button"
                className="confirm-cancel-btn"
                disabled={
                  !correctionStatus ||
                  !correctionReason.trim() ||
                  !correctionAcknowledged
                }
                onClick={confirmOrderCorrection}
              >
                Confirm Status Correction
              </button>
            </div>
          </div>
        </div>
      )}
      {filteredOrders.length > 0 && (
        <div className="admin-pagination">
          <div className="pagination-info">
            <span>
              Showing {startIndex + 1}–
              {Math.min(startIndex + ordersPerPage, filteredOrders.length)} of{" "}
              {filteredOrders.length} orders
            </span>

            <label>
              Show:
              <select
                value={ordersPerPage}
                onChange={(e) => {
                  setOrdersPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>
          </div>

          <div className="pagination-buttons">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
