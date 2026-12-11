import { useEffect, useState } from "react";
import enquiryApi from "../services/api/enquiryApi.js";
import "./Contact.css";

const serviceOptions = [
  "Order-related enquiry",
  "Product availability",
  "Product information",
  "Delivery-related enquiry",
  "Payment-related enquiry",
  "Return or refund",
  "Bulk order enquiry",
  "Other",
];

const initialForm = {
  customer_name: "",
  mobile: "",
  email: "",
  service_interest: "",
  message: "",
  website: "",
};

function Contact() {
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [confettiShown, setConfettiShown] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  // Automatically hide the success notification after 6 seconds.
  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => {
      setSuccess(null);
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [success]);

  // Remove the confetti after its animation finishes.
  useEffect(() => {
    if (!showConfetti) return;

    const timer = window.setTimeout(() => {
      setShowConfetti(false);
    }, 3600);

    return () => window.clearTimeout(timer);
  }, [showConfetti]);

  function ContactConfetti() {
    const pieces = Array.from({ length: 80 }, (_, index) => {
      const fromLeft = index % 2 === 0;

      const distance = 30 + ((index * 17) % 65);
      const fallDistance = 45 + ((index * 13) % 50);

      return {
        id: index,
        side: fromLeft ? "left" : "right",
        shape: ["rectangle", "square", "circle"][index % 3],
        style: {
          "--travel-x": `${fromLeft ? distance : -distance}vw`,
          "--travel-y": `${fallDistance}vh`,
          "--spin": `${540 + ((index * 97) % 900)}deg`,
          "--delay": `${(index * 19) % 250}ms`,
          "--duration": `${2.4 + ((index * 7) % 9) / 10}s`,
          top: `${25 + ((index * 11) % 35)}%`,
        },
      };
    });

    return (
      <div className="contact-confetti" aria-hidden="true">
        {pieces.map((piece) => (
          <span
            key={piece.id}
            className={`confetti-piece ${piece.side} ${piece.shape}`}
            style={piece.style}
          />
        ))}
      </div>
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess(null);

    if (formData.customer_name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.mobile.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!serviceOptions.includes(formData.service_interest)) {
      setError("Please select what you need help with.");
      return;
    }

    if (formData.message.trim().length < 10) {
      setError("Please enter a message of at least 10 characters.");
      return;
    }

    // Reserve a new tab for WhatsApp before the API request.
    // This helps prevent browser popup blocking.
    let whatsappWindow = window.open("about:blank", "_blank");

    if (whatsappWindow) {
      whatsappWindow.opener = null;
    }

    setLoading(true);

    try {
      const response = await enquiryApi.submit({
        ...formData,
        customer_name: formData.customer_name.trim(),
        mobile: formData.mobile.trim(),
        email: formData.email.trim(),
        message: formData.message.trim(),
      });

      const enquiryId = response.enquiry_id;

      const whatsappMessage = [
        "Hello UtsavDeals Support,",
        "",
        "I have submitted an enquiry through your website.",
        "",
        `Enquiry ID: #${enquiryId}`,
        `Name: ${formData.customer_name.trim()}`,
        `Mobile: ${formData.mobile.trim()}`,
        `Email: ${formData.email.trim()}`,
        `Category: ${formData.service_interest}`,
        "",
        "Message:",
        formData.message.trim(),
      ].join("\n");

      const whatsappUrl = `https://wa.me/919599503510?text=${encodeURIComponent(whatsappMessage)}`;

      // Open WhatsApp only after the enquiry API succeeds.
      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
      }

      setSuccess({
        enquiryId,
        emailSent: response.email_sent === true,
        whatsappUrl,
      });

      if (!confettiShown) {
        setConfettiShown(true);
        setShowConfetti(true);
      }

      setFormData(initialForm);
    } catch (err) {
      // Close the reserved blank tab if enquiry submission fails.
      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.close();
      }

      setError(
        err.message || "Unable to submit your enquiry. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="contact-page">
      {showConfetti && <ContactConfetti />}
      {/* Hero Section */}

      <section
        className="contact-hero"
        aria-label="Contact UtsavDeals"
      ></section>

      {/* Main Contact Section */}
      <section className="contact-main">
        <div className="contact-layout">
          {/* Contact Information */}
          <aside className="contact-info">
            <div className="contact-info-heading">
              <h3>Get in touch</h3>
              <p>Choose your preferred way to contact UtsavDeals.</p>
            </div>

            <a href="tel:+919599503510" className="contact-info-card">
              <span className="contact-info-icon">☎</span>
              <span>
                <strong>Call Us</strong>
                <small>+91 9599503510</small>
              </span>
            </a>

            <a
              href="https://wa.me/919599503510"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-info-card"
            >
              <span className="contact-info-icon">◉</span>
              <span>
                <strong>WhatsApp</strong>
                <small>Chat with our support team</small>
              </span>
            </a>

            <a
              href="mailto:utsavTrader@gmail.com"
              className="contact-info-card"
            >
              <span className="contact-info-icon">✉</span>
              <span>
                <strong>Email Us</strong>
                <small>utsavTrader@gmail.com</small>
              </span>
            </a>

            <div className="contact-info-card">
              <span className="contact-info-icon">⌖</span>
              <span>
                <strong>Our Address</strong>
                <small>
                  Subash Nagar, Near K R School, Bettiah, Bihar, India
                </small>
              </span>
            </div>

            <div className="contact-info-note">
              <strong>We're happy to help!</strong>
              <p>Send us your enquiry and our team will get back to you.</p>
            </div>
          </aside>

          {/* Enquiry Form */}
          <div className="contact-form-wrapper">
            <div className="contact-form-heading">
              <h3>Send us an enquiry</h3>
              <p>Fill in the details below and we'll receive your enquiry.</p>
            </div>

            {success && (
              <div className="contact-toast" role="status" aria-live="polite">
                <span className="contact-toast-db-icon">✓</span>

                <div className="contact-toast-content">
                  <strong>Enquiry submitted successfully!</strong>
                  <small>Enquiry ID: #{success.enquiryId}</small>
                </div>

                <span
                  className={`contact-toast-email-icon ${
                    success.emailSent ? "is-sent" : "is-failed"
                  }`}
                  title={
                    success.emailSent
                      ? "Email accepted for sending"
                      : "Email sending failed"
                  }
                >
                  {success.emailSent ? "✓✓" : "⚠"}
                </span>

                <button
                  type="button"
                  className="contact-toast-close"
                  onClick={() => setSuccess(null)}
                  aria-label="Close notification"
                >
                  ×
                </button>
              </div>
            )}

            {error && (
              <div className="contact-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Name and Mobile - 50/50 */}
              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="customer_name">
                    Your Name <span>*</span>
                  </label>

                  <input
                    id="customer_name"
                    type="text"
                    name="customer_name"
                    placeholder="Enter your full name"
                    value={formData.customer_name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="mobile">
                    Mobile Number <span>*</span>
                  </label>

                  <input
                    id="mobile"
                    type="tel"
                    name="mobile"
                    placeholder="10-digit mobile number"
                    value={formData.mobile}
                    onChange={handleChange}
                    maxLength={10}
                    inputMode="numeric"
                    required
                  />
                </div>
              </div>

              {/* Email and Category - 50/50 */}
              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="email">
                    Email Address <span>*</span>
                  </label>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="service_interest">
                    What do you need help with? <span>*</span>
                  </label>

                  <select
                    id="service_interest"
                    name="service_interest"
                    value={formData.service_interest}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select an enquiry category</option>

                    {serviceOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Message */}
              <div className="contact-field">
                <label htmlFor="message">
                  Your Message <span>*</span>
                </label>

                <textarea
                  id="message"
                  name="message"
                  placeholder="Please describe your enquiry..."
                  value={formData.message}
                  onChange={handleChange}
                  maxLength={5000}
                  rows={3}
                  required
                />
              </div>

              {/* Honeypot spam protection */}
              <div className="contact-honeypot" aria-hidden="true">
                <input
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  tabIndex="-1"
                  autoComplete="off"
                />
              </div>

              <button
                type="submit"
                className={`contact-submit-btn ${success ? "is-success" : ""}`}
                disabled={loading || !!success}
              >
                {loading ? (
                  <>
                    <span className="submit-spinner"></span>
                    Submitting...
                  </>
                ) : success ? (
                  <>
                    <span className="submit-success-icon">✓</span>
                    Submitted
                  </>
                ) : (
                  <>
                    Submit Enquiry <span>→</span>
                  </>
                )}
              </button>

              <p className="contact-form-footnote">
                Your information will be used to respond to your enquiry.
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Contact;
