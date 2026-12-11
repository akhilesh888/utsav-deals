import { useCart } from "../context/CartContext.jsx";
import calculateCartTotals from "../utils/calculateCartTotals.js";
import { useState, useEffect } from "react";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";
import "./Checkout.css";
import PageLayout from "../components/layout/PageLayout.jsx";
import "../components/layout/PageLayout.css";
import PageBanner from "../components/layout/PageBanner.jsx";
import "../components/layout/PageBanner.css";
import checkoutBanner from "../assets/utsavdeals-cart-banner.png";
import { useNavigate } from "react-router-dom";

const INDIA_STATE_CODES = {
  "Andhra Pradesh": "AP",
  "Arunachal Pradesh": "AR",
  Assam: "AS",
  Bihar: "BR",
  Chandigarh: "CH",
  Chhattisgarh: "CT",
  "Dadra and Nagar Haveli and Daman and Diu": "DH",
  Delhi: "DL",
  Goa: "GA",
  Gujarat: "GJ",
  Haryana: "HR",
  "Himachal Pradesh": "HP",
  "Jammu and Kashmir": "JK",
  Jharkhand: "JH",
  Karnataka: "KA",
  Kerala: "KL",
  Ladakh: "LA",
  Lakshadweep: "LD",
  "Madhya Pradesh": "MP",
  Maharashtra: "MH",
  Manipur: "MN",
  Meghalaya: "ML",
  Mizoram: "MZ",
  Nagaland: "NL",
  Odisha: "OD",
  Punjab: "PB",
  Rajasthan: "RJ",
  Sikkim: "SK",
  "Tamil Nadu": "TN",
  Telangana: "TS",
  Tripura: "TR",
  "Uttar Pradesh": "UP",
  Uttarakhand: "UK",
  "West Bengal": "WB",
  "Andaman and Nicobar Islands": "AN",
  Puducherry: "PY",
};

function Checkout() {
  const { customer, refreshCustomer } = useCustomerAuth();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [house, setHouse] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Bettiah");
  const [pinCode, setPinCode] = useState("845438");
  const [state, setState] = useState("Bihar");

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [cartError, setCartError] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCheckoutError, setShowCheckoutError] = useState(false);
  const [showEmptyCartModal, setShowEmptyCartModal] = useState(false);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { cartItems, placeWooOrder } = useCart();

  useEffect(() => {
    if (customer) {
      setName(customer.full_name || customer.first_name || "");
      setEmail(customer.email || "");
      setMobile(customer.phone || "");

      const address = customer.address || {};

      setHouse(address.house || "");
      setStreet(address.street || "");
      setCity(address.city || "");
      setPinCode(address.postcode || "");

      const savedState = Object.keys(INDIA_STATE_CODES).find(
        (stateName) => INDIA_STATE_CODES[stateName] === address.state,
      );

      setState(savedState || "");
    }
  }, [customer]);

  const { subtotal, deliveryCharge, grandTotal } =
    calculateCartTotals(cartItems);

  function validateForm() {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!mobile.trim()) {
      newErrors.mobile = "Mobile number is required";
    } else if (!/^[0-9]{10}$/.test(mobile)) {
      newErrors.mobile = "Enter a valid 10-digit mobile number";
    }
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address";
    }
    if (!house.trim()) {
      newErrors.house = "House Number is required";
    }
    if (!street.trim()) {
      newErrors.street = "Street / Area is required";
    }
    if (!city.trim()) {
      newErrors.city = "City is required";
    }
    if (!state.trim()) {
      newErrors.state = "State is required";
    }
    if (!pinCode.trim()) {
      newErrors.pinCode = "PIN Code is required";
    } else if (!/^[0-9]{6}$/.test(pinCode)) {
      newErrors.pinCode = "Enter a valid 6-digit PIN Code";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    // Prevent checkout when cart is empty
    if (cartItems.length === 0) {
      setCartError("");
      setShowEmptyCartModal(true);
      return;
    }

    setCartError("");

    const invalidCartItem = cartItems.some(
      (item) =>
        !item ||
        item.id == null ||
        !item.name ||
        !Number.isFinite(Number(item.price)) ||
        Number(item.price) < 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0,
    );

    if (invalidCartItem) {
      setCartError(
        "Your cart contains invalid product details. Please review your cart.",
      );
      return;
    }

    if (paymentMethod !== "COD") {
      setCartError("");
      setShowPaymentModal(true);
      return;
    }
    if (validateForm()) {
      const selectedStateCode = INDIA_STATE_CODES[state];

      if (!selectedStateCode) {
        setCartError("Please select a valid State.");
        return;
      }

      const nameParts = name.trim().split(/\s+/);
      const firstName = nameParts[0];
      // const lastName = nameParts.slice(1).join(" ");
      const lastName = nameParts.slice(1).join(" ") || "No Last Name";

      const checkoutData = {
        billing_address: {
          first_name: firstName,
          last_name: lastName,
          address_1: house.trim(),
          address_2: street.trim(),
          city: city.trim(),
          state: selectedStateCode,
          postcode: pinCode.trim(),
          country: "IN",
          email: email.trim(),
          phone: mobile.trim(),
        },
        shipping_address: {
          first_name: firstName,
          last_name: lastName,
          address_1: house.trim(),
          address_2: street.trim(),
          city: city.trim(),
          state: selectedStateCode,
          postcode: pinCode.trim(),
          country: "IN",
        },
        payment_method: "cod",
        payment_data: [],
      };

      setIsSubmitting(true);

      try {
        // Keep a snapshot before WooCommerce clears the cart
        const itemsSnapshot = [...cartItems];

        // Create the real WooCommerce order
        const wooOrder = await placeWooOrder(checkoutData);

        if (!wooOrder?.order_id) {
          throw new Error("WooCommerce did not return an Order ID.");
        }
        // Refresh customer profile after successful order placement.
        try {
          await refreshCustomer();
        } catch (refreshError) {
          console.error("Customer profile refresh failed:", refreshError);
        }
        const orderDate = new Date().toLocaleString("en-IN");

        const statusMap = {
          processing: "Processing",
          completed: "Delivered",
          cancelled: "Cancelled",
        };

        const orderStatus = statusMap[wooOrder.status] || "Order Placed";

        const order = {
          id: String(wooOrder.order_id),
          orderNumber: wooOrder.order_number,
          orderDate,
          status: orderStatus,
          statusHistory: [
            {
              status: orderStatus,
              date: orderDate,
            },
          ],
          paymentMethod: "COD",
          paymentStatus: wooOrder.payment_result?.payment_status || "Pending",
          customer: {
            name,
            mobile,
            email,
          },
          address: {
            house,
            street,
            city,
            state,
            pinCode,
          },
          items: itemsSnapshot,
          subtotal,
          deliveryCharge,
          grandTotal,
        };

        let existingOrders = [];

        try {
          const savedOrders = JSON.parse(
            localStorage.getItem("orders") || "[]",
          );

          existingOrders = Array.isArray(savedOrders) ? savedOrders : [];
        } catch {
          existingOrders = [];
        }

        localStorage.setItem(
          "orders",
          JSON.stringify([...existingOrders, order]),
        );

        setSuccessMessage("Your order has been placed successfully!");

        navigate(`/order-confirmation/${order.id}`, {
          state: { order },
        });
      } catch (error) {
        console.error("WooCommerce Checkout Error:", error);

        const errorMessage =
          error.message || "Unable to place your order. Please try again.";

        const isShippingUnavailable = errorMessage
          .toLowerCase()
          .includes("requires a shipping option");

        setCartError(
          isShippingUnavailable
            ? "Sorry, we currently do not deliver to this PIN code or area. Please check your PIN code or try a different delivery address."
            : errorMessage,
        );

        setShowCheckoutError(true);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      console.log("Please fix the errors.");
    }
  }

  return (
    <PageLayout className="checkout-page ">
      {/* Checkout Banner */}
      <PageBanner
        badge="SECURE CHECKOUT"
        badgeIcon="🔒"
        title="Complete Your Order"
        subtitle="Enter your delivery details and choose your preferred payment method."
        backgroundImage={checkoutBanner}
      >
        <div className="checkout-progress">
          <span className="checkout-progress-step">
            <svg viewBox="0 0 24 24">
              <path d="M1 3h2l2.5 12h13l3-9H5" />
              <circle cx="8" cy="19" r="1.5" />
              <circle cx="18" cy="19" r="1.5" />
            </svg>
            Cart
          </span>

          <span className="checkout-progress-arrow">→</span>

          <span className="checkout-progress-step">
            <svg viewBox="0 0 24 24">
              <path d="M12 22s8-4.5 8-11V5l-8-3-8 3v6c0 6.5 8 11 8 11z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            Delivery Details
          </span>

          <span className="checkout-progress-arrow">→</span>

          <span className="checkout-progress-step">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12 3 3 5-6" />
            </svg>
            Order Confirmation
          </span>
        </div>
      </PageBanner>

      <div className="page-container">
        {/* Checkout form and summary */}
        {successMessage && (
          <div className="checkout-success">{successMessage}</div>
        )}
        {cartError && (
          <div className="checkout-error">
            <span className="checkout-error-icon">⚠️</span>
            <div>
              <strong>Checkout Not Allowed</strong>
              <p>{cartError}</p>
            </div>
          </div>
        )}
        {/* Checkout Form */}
        <form className="checkout-layout" onSubmit={handleSubmit}>
          {/* LEFT COLUMN */}
          <div className="checkout-details">
            {/* Customer Details */}

            {/* Customer Details */}
            <section className="checkout-section customer-details-section">
              <div className="checkout-section-heading">
                <div className="checkout-heading-icon">👤</div>

                <div>
                  <h2>Customer Details</h2>
                  <p>Please provide your contact information</p>
                </div>
              </div>

              <div className="customer-form-grid">
                {/* Full Name */}
                <div className="checkout-field">
                  <label htmlFor="customer-name">Full Name</label>
                  <input
                    id="customer-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(event) => {
                      const value = event.target.value;
                      setName(value);
                      setErrors((prev) => ({
                        ...prev,
                        name: value.trim() ? "" : "Name is required",
                      }));
                    }}
                  />
                  {errors.name && <p>{errors.name}</p>}
                </div>

                {/* Mobile Number */}
                <div className="checkout-field">
                  <label htmlFor="customer-mobile">Mobile Number</label>
                  <input
                    id="customer-mobile"
                    type="tel"
                    placeholder="Enter your mobile number"
                    value={mobile}
                    onChange={(event) => {
                      const value = event.target.value;
                      setMobile(value);
                      setErrors((prev) => ({
                        ...prev,
                        mobile: !value.trim()
                          ? "Mobile number is required"
                          : !/^[0-9]+$/.test(value)
                            ? "Only digits are allowed"
                            : value.length < 10
                              ? "Mobile number must contain 10 digits"
                              : value.length > 10
                                ? "Mobile number cannot exceed 10 digits"
                                : "",
                      }));
                    }}
                  />
                  {errors.mobile && <p>{errors.mobile}</p>}
                </div>

                {/* Email Address */}
                <div className="checkout-field">
                  <label htmlFor="customer-email">Email Address</label>
                  <input
                    id="customer-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(event) => {
                      const value = event.target.value;
                      setEmail(value);
                      setErrors((prev) => ({
                        ...prev,
                        email: !value.trim()
                          ? "Email is required"
                          : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                            ? "Enter a valid email address"
                            : "",
                      }));
                    }}
                  />
                  {errors.email && <p>{errors.email}</p>}
                </div>
              </div>
            </section>

            {/* Delivery Address */}

            {/* Delivery Address */}
            <section className="checkout-section delivery-address-section">
              <div className="checkout-section-heading">
                <div className="checkout-heading-icon">📍</div>

                <div>
                  <h2>Delivery Address</h2>
                  <p>Where should we deliver your order?</p>
                </div>
              </div>

              <div className="customer-form-grid">
                {/* House / Flat Number */}
                <div className="checkout-field">
                  <label htmlFor="delivery-house">House / Flat Number</label>
                  <input
                    id="delivery-house"
                    type="text"
                    placeholder="Enter house or flat number"
                    value={house}
                    onChange={(event) => {
                      const value = event.target.value;
                      setHouse(value);
                      setErrors((prev) => ({
                        ...prev,
                        house: !value.trim() ? "House Number is required" : "",
                      }));
                    }}
                  />
                  {errors.house && <p>{errors.house}</p>}
                </div>

                {/* Street / Area */}
                <div className="checkout-field">
                  <label htmlFor="delivery-street">Street / Area</label>
                  <input
                    id="delivery-street"
                    type="text"
                    placeholder="Enter street or area"
                    value={street}
                    onChange={(event) => {
                      const value = event.target.value;
                      setStreet(value);
                      setErrors((prev) => ({
                        ...prev,
                        street: !value.trim()
                          ? "Street / Area is required"
                          : "",
                      }));
                    }}
                  />
                  {errors.street && <p>{errors.street}</p>}
                </div>

                {/* City */}
                <div className="checkout-field">
                  <label htmlFor="delivery-city">City</label>
                  <input
                    id="delivery-city"
                    type="text"
                    placeholder="Enter city"
                    value={city}
                    onChange={(event) => {
                      const value = event.target.value;
                      setCity(value);
                      setErrors((prev) => ({
                        ...prev,
                        city: !value.trim() ? "City is required" : "",
                      }));
                    }}
                  />
                  {errors.city && <p>{errors.city}</p>}
                </div>

                {/* State */}

                <div className="checkout-field">
                  <label htmlFor="state">State</label>
                  <select
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  >
                    <option value="">Select State</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                    <option value="Assam">Assam</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Chhattisgarh">Chhattisgarh</option>
                    <option value="Goa">Goa</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Haryana">Haryana</option>
                    <option value="Himachal Pradesh">Himachal Pradesh</option>
                    <option value="Jharkhand">Jharkhand</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Manipur">Manipur</option>
                    <option value="Meghalaya">Meghalaya</option>
                    <option value="Mizoram">Mizoram</option>
                    <option value="Nagaland">Nagaland</option>
                    <option value="Odisha">Odisha</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Sikkim">Sikkim</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Tripura">Tripura</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Uttarakhand">Uttarakhand</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Andaman and Nicobar Islands">
                      Andaman and Nicobar Islands
                    </option>
                    <option value="Chandigarh">Chandigarh</option>
                    <option value="Dadra and Nagar Haveli and Daman and Diu">
                      Dadra and Nagar Haveli and Daman and Diu
                    </option>
                    <option value="Delhi">Delhi</option>
                    <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                    <option value="Ladakh">Ladakh</option>
                    <option value="Lakshadweep">Lakshadweep</option>
                    <option value="Puducherry">Puducherry</option>
                  </select>
                  {errors.state && <p>{errors.state}</p>}
                </div>

                {/* PIN Code */}
                <div className="checkout-field">
                  <label htmlFor="delivery-pin">PIN Code</label>
                  <input
                    id="delivery-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit PIN code"
                    value={pinCode}
                    onChange={(event) => {
                      const value = event.target.value;
                      setPinCode(value);
                      setErrors((prev) => ({
                        ...prev,
                        pinCode: !value.trim()
                          ? "PIN Code is required"
                          : !/^[0-9]{6}$/.test(value)
                            ? "Enter a valid 6-digit PIN Code"
                            : "",
                      }));
                    }}
                  />
                  {errors.pinCode && <p>{errors.pinCode}</p>}
                </div>
              </div>
            </section>

            {/* Payment Method */}

            {/* Payment Method */}
            <section className="checkout-section payment-method-section">
              <div className="checkout-section-heading">
                <div className="checkout-heading-icon">💳</div>

                <div>
                  <h2>Payment Method</h2>
                  <p>Choose how you would like to pay</p>
                </div>
              </div>

              <div className="payment-options">
                {/* Cash on Delivery */}
                <label
                  className={`payment-option ${
                    paymentMethod === "COD" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />

                  <div className="payment-option-icon">🚚</div>

                  <div className="payment-option-info">
                    <strong>Cash on Delivery</strong>
                    <span>Pay when your order arrives at your doorstep.</span>
                  </div>

                  <span className="payment-option-tag">COD</span>
                </label>

                {/* UPI Payment */}
                <label
                  className={`payment-option ${
                    paymentMethod === "UPI" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    checked={paymentMethod === "UPI"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />

                  <div className="payment-option-icon">📱</div>

                  <div className="payment-option-info">
                    <strong>UPI Payment</strong>
                    <span>
                      Pay using Google Pay, PhonePe, Paytm or any UPI app.
                    </span>
                  </div>

                  <span className="payment-option-tag">UPI</span>
                </label>

                {/* Card Payment */}
                <label
                  className={`payment-option ${
                    paymentMethod === "CARD" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CARD"
                    checked={paymentMethod === "CARD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />

                  <div className="payment-option-icon">💳</div>

                  <div className="payment-option-info">
                    <strong>Credit / Debit Card</strong>
                    <span>Pay securely using your credit or debit card.</span>
                  </div>

                  <span className="payment-option-tag">CARD</span>
                </label>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}

          {/* RIGHT COLUMN */}
          <aside className="checkout-summary">
            {/* Summary Heading */}
            <div className="checkout-section-heading summary-heading">
              <div className="checkout-heading-icon">🛍️</div>

              <div>
                <h2>Order Summary</h2>
                <p>Review your order before placing it</p>
              </div>
            </div>

            {/* Cart Items */}
            <div className="summary-items">
              {cartItems.map((item) => (
                <div className="summary-product" key={item.id}>
                  <div className="summary-product-info">
                    <strong>{item.name}</strong>
                    <span>
                      Qty: {item.quantity} × ₹{item.price}
                    </span>
                  </div>

                  <strong className="summary-product-price">
                    ₹{item.price * item.quantity}
                  </strong>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="summary-price-details">
              <div className="summary-price-row">
                <span>Subtotal</span>
                <strong>₹{subtotal}</strong>
              </div>

              <div className="summary-price-row">
                <span>Delivery Charge</span>
                <strong>
                  {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
                </strong>
              </div>
            </div>

            {/* Grand Total */}
            <div className="summary-grand-total">
              <span>Grand Total</span>
              <strong>₹{grandTotal}</strong>
            </div>

            {/* Place Order */}
            <button
              type="submit"
              className="place-order-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Processing..." : "Place Order"}
              <span>→</span>
            </button>

            <div className="summary-security-note">
              🔒 Your order details are securely handled.
            </div>
          </aside>
        </form>
      </div>

      {showPaymentModal && (
        <div className="payment-modal-overlay">
          <div
            className="payment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-modal-title"
          >
            <div className="payment-modal-icon">⚠️</div>

            <h2 id="payment-modal-title">Payment Method Unavailable</h2>

            <p>
              UPI and Card payments are coming soon. Please select Cash on
              Delivery to continue.
            </p>

            <div className="payment-modal-actions">
              <button
                type="button"
                className="payment-modal-cod"
                onClick={() => {
                  setPaymentMethod("COD");
                  setShowPaymentModal(false);
                }}
              >
                Select Cash on Delivery
              </button>

              <button
                type="button"
                className="payment-modal-close"
                onClick={() => setShowPaymentModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showEmptyCartModal && (
        <div className="payment-modal-overlay">
          <div
            className="payment-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="empty-cart-modal-title"
          >
            <div className="payment-modal-icon">🛒</div>

            <h2 id="empty-cart-modal-title">Your Cart Is Empty</h2>

            <p>
              Please add some products to your cart before proceeding to
              checkout.
            </p>

            <div className="payment-modal-actions">
              <button
                type="button"
                className="payment-modal-cod"
                onClick={() => {
                  setShowEmptyCartModal(false);
                  navigate("/products");
                }}
              >
                Browse Products
              </button>

              <button
                type="button"
                className="payment-modal-close"
                onClick={() => setShowEmptyCartModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {isSubmitting && (
        <div className="checkout-processing-overlay">
          <div className="checkout-processing-modal">
            <div className="checkout-processing-spinner"></div>

            <h2>Please Wait!</h2>

            <p>
              We're processing your order. Please don't refresh or close this
              page.
            </p>
          </div>
        </div>
      )}
      {showCheckoutError && (
        <div className="checkout-processing-overlay">
          <div className="checkout-error-modal">
            <div className="checkout-error-modal-icon">!</div>

            <h2>Order Could Not Be Placed</h2>

            <p>{cartError}</p>

            <button
              type="button"
              onClick={() => {
                setShowCheckoutError(false);
                setCartError("");
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

export default Checkout;
