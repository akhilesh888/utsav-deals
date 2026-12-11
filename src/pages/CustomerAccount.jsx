import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";
import "./CustomerAccount.css";
import customerAuthApi from "../services/api/customerAuthApi.js";

function CustomerAccount() {
  const { customer, logout } = useCustomerAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("profile");
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (
      activeSection !== "orders" &&
      activeSection !== "addresses" &&
      activeSection !== "tracking"
    )
      return;

    let isActive = true;

    const fetchOrders = async () => {
      setOrdersLoading(true);
      setError("");

      try {
        const customerOrders = await customerAuthApi.getOrders();

        if (isActive) {
          setOrders(customerOrders);
        }
      } catch (error) {
        if (isActive) {
          setError(error.message || "Unable to load your orders.");
        }
      } finally {
        if (isActive) {
          setOrdersLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isActive = false;
    };
  }, [activeSection]);

  const handleLogout = async () => {
    setError("");
    setLoggingOut(true);

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setError(error.message || "Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  if (!customer) {
    return (
      <main className="account-unavailable">
        Customer information is unavailable.
      </main>
    );
  }

  const menuItems = [
    { id: "profile", label: "Profile Details", icon: "👤" },
    { id: "orders", label: "My Orders", icon: "📦" },
    { id: "tracking", label: "Order Tracking", icon: "🚚" },
    { id: "addresses", label: "Addresses", icon: "📍" },
    { id: "security", label: "Account Security", icon: "🔒" },
  ];
  const fullName = customer.full_name || customer.first_name || "Customer";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  const sectionTitles = {
    profile: "Profile Details",
    orders: "My Orders",
    tracking: "Order Tracking",
    addresses: "My Addresses",
    security: "Account Security",
  };
  const normalizeAddress = (address = {}) =>
    [
      address.house,
      address.street,
      address.city,
      address.state,
      address.pinCode ?? address.postcode,
    ]
      .map((value) =>
        String(value || "")
          .trim()
          .toLowerCase(),
      )
      .join("|");

  const currentAddressKey = normalizeAddress({
    ...customer?.address,
    pinCode: customer?.address?.postcode,
  });

  const previousOrder = orders.find((order) => {
    const addressKey = normalizeAddress(order.address);

    return addressKey !== "||||" && addressKey !== currentAddressKey;
  });

  const previousAddress = previousOrder?.address;
  const latestOrder = orders[0];
  const trackingStages = [
    { key: "placed", label: "Order Placed" },
    { key: "processing", label: "Processing" },
    { key: "shipped", label: "Shipped" },
    { key: "delivered", label: "Delivered" },
  ];

  const getTrackingData = (order) => {
    const currentStatus = order.status?.toLowerCase() || "";

    if (currentStatus.includes("cancel")) {
      return { cancelled: true, steps: [] };
    }

    const statusOrder = {
      pending: 0,
      "on hold": 0,
      processing: 1,
      shipped: 2,
      delivered: 3,
      completed: 3,
    };

    const currentStage = statusOrder[currentStatus] ?? -1;

    const history = order.trackingHistory || [];

    return {
      cancelled: false,
      steps: trackingStages.map((stage, index) => {
        const matchingNote = history.find((note) =>
          note.content?.match(
            new RegExp(
              `Order status changed to ${stage.key === "placed" ? "Order Placed" : stage.label}\\s+by`,
              "i",
            ),
          ),
        );

        return {
          ...stage,
          complete:
            stage.key === "placed" ||
            (currentStage >= index && currentStage >= 0),
          date:
            stage.key === "placed" ? order.orderDate : matchingNote?.date || "",
        };
      }),
    };
  };

  return (
    <main className="customer-account-page">
      <div className="account-page-heading">
        <div className="account-heading-copy">
          <span className="account-eyebrow">UTSAVDEALS</span>
          <h1>My Account</h1>
          <p>Manage your profile and account preferences.</p>
        </div>

        <button
          type="button"
          className="account-heading-logout"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>

          <span>{loggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>

      <div className="account-layout">
        <aside className="account-sidebar">
          <div className="account-sidebar-user">
            <div className="account-sidebar-avatar">
              {customer.avatar_url ? (
                <img src={customer.avatar_url} alt="Profile" />
              ) : (
                <span>{initials || "C"}</span>
              )}
            </div>

            <div className="account-sidebar-user-info">
              <strong>{fullName}</strong>
              <span>{customer.email}</span>
            </div>
          </div>

          <div className="account-sidebar-divider" />

          <nav className="account-navigation" aria-label="Account navigation">
            {menuItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`account-nav-item ${
                  activeSection === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveSection(item.id);
                  setError("");
                }}
                aria-current={activeSection === item.id ? "page" : undefined}
              >
                <span className="account-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                <span className="account-nav-arrow">›</span>
              </button>
            ))}
          </nav>

          <div className="account-sidebar-divider" />

          <button
            type="button"
            className="account-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <span className="account-nav-icon">↪</span>
            <span>{loggingOut ? "Logging out..." : "Logout"}</span>
          </button>
        </aside>

        <section className="account-content">
          <div className="account-content-heading">
            <div>
              <span className="account-eyebrow">ACCOUNT OVERVIEW</span>
              <h2>{sectionTitles[activeSection]}</h2>
            </div>
          </div>

          {error && (
            <p className="account-error" role="alert">
              {error}
            </p>
          )}

          {activeSection === "profile" && (
            <div className="account-profile-card">
              <div className="account-profile-card-heading">
                <div>
                  <h3>Personal Information</h3>
                  <p>Your registered customer details.</p>
                </div>
                <span className="account-profile-status">Active Account</span>
              </div>

              <div className="account-profile-details">
                <div className="account-detail-item">
                  <span>Full Name</span>
                  <strong>{customer.full_name || "Not provided"}</strong>
                </div>

                <div className="account-detail-item">
                  <span>Email Address</span>
                  <strong>{customer.email || "Not provided"}</strong>
                </div>

                <div className="account-detail-item">
                  <span>Mobile Number</span>
                  <strong>{customer.phone || "Not provided"}</strong>
                </div>
              </div>
            </div>
          )}
          {activeSection === "orders" && (
            <div className="account-orders">
              {ordersLoading ? (
                <p>Loading your orders...</p>
              ) : orders.length === 0 ? (
                <div className="account-coming-soon">
                  <span className="account-coming-soon-icon">📦</span>
                  <h3>No Orders Yet</h3>
                  <p>Your orders will appear here after you place an order.</p>
                </div>
              ) : (
                orders.map((order) => (
                  <div className="account-order-card" key={order.id}>
                    <div className="account-order-heading">
                      <strong>Order #{order.id}</strong>
                      <span>{order.status}</span>
                    </div>

                    <p>Order Date: {order.orderDate}</p>
                    <div className="account-order-address">
                      <h4>📍 Delivery Address</h4>

                      <p>{order.customer?.name}</p>
                      <p>{order.customer?.mobile}</p>

                      <p>
                        {[
                          order.address?.house,
                          order.address?.street,
                          order.address?.city,
                          order.address?.state,
                          order.address?.pinCode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                    <div className="account-order-items">
                      {order.items?.map((item) => (
                        <div key={item.id}>
                          <span>
                            {item.name} × {item.quantity}
                          </span>
                          <span>₹{Number(item.price).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <p>Payment: {order.paymentMethod}</p>
                    <p>Payment Status: {order.paymentStatus}</p>

                    <strong>Total: ₹{Number(order.total).toFixed(2)}</strong>
                  </div>
                ))
              )}
            </div>
          )}

          {activeSection === "tracking" && (
            <div className="account-orders">
              {ordersLoading ? (
                <p>Loading your latest order...</p>
              ) : !latestOrder ? (
                <div className="account-coming-soon">
                  <span className="account-coming-soon-icon">🚚</span>
                  <h3>No Orders Yet</h3>
                  <p>
                    Your order tracking will appear here after you place an
                    order.
                  </p>
                </div>
              ) : (
                <div className="account-order-card">
                  <div className="account-order-heading">
                    <strong>Latest Order #{latestOrder.id}</strong>
                    <span>{latestOrder.status}</span>
                  </div>

                  <div className="account-tracking-header">
                    <h4 className="account-tracking-products-heading">
                      <span>📦</span> Order Tracking Details
                    </h4>

                    <span className="account-tracking-order-date">
                      Order Date: {latestOrder.orderDate}
                    </span>
                  </div>

                  <div className="account-tracking-products">
                    {latestOrder.items?.length > 0 ? (
                      latestOrder.items.map((item, index) => (
                        <div className="account-tracking-product" key={index}>
                          <strong>{item.name}</strong>
                          <span>Quantity: {item.quantity}</span>
                        </div>
                      ))
                    ) : (
                      <p>Product details are not available.</p>
                    )}
                  </div>
                  {getTrackingData(latestOrder).cancelled ? (
                    <div className="account-tracking-cancelled">
                      <h3>❌ Order Cancelled</h3>
                      <p>This order has been cancelled.</p>
                    </div>
                  ) : (
                    <div className="account-tracking-timeline">
                      {getTrackingData(latestOrder).steps.map((step) => (
                        <div
                          className={`account-tracking-step ${
                            step.complete ? "completed" : "pending"
                          }`}
                          key={step.key}
                        >
                          <div className="account-tracking-marker">
                            {step.complete ? "✓" : ""}
                          </div>

                          <div className="account-tracking-info">
                            <strong>{step.label}</strong>
                            <p>
                              {step.complete
                                ? step.date || "Date not available"
                                : "Waiting for update"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeSection === "addresses" && (
            <div className="account-coming-soon">
              <span className="account-coming-soon-icon">
                {menuItems.find((item) => item.id === activeSection)?.icon}
              </span>
              <h3>{sectionTitles[activeSection]}</h3>
              <div className="account-order-address">
                <h4>📍 Latest Saved Delivery Address</h4>

                {customer.address &&
                Object.values(customer.address).some(Boolean) ? (
                  <p>
                    {[
                      customer.address.house,
                      customer.address.street,
                      customer.address.city,
                      customer.address.state,
                      customer.address.postcode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                ) : (
                  <p>No saved delivery address available.</p>
                )}
              </div>

              <div className="account-order-address account-previous-address">
                <h4>📍 Previous Delivery Address</h4>

                {ordersLoading ? (
                  <p>Checking previous address...</p>
                ) : previousAddress ? (
                  <p>
                    {[
                      previousAddress.house,
                      previousAddress.street,
                      previousAddress.city,
                      previousAddress.state,
                      previousAddress.pinCode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                ) : (
                  <p>No previous delivery address found.</p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default CustomerAccount;
