import { useEffect, useState } from "react";
import "./Notification.css";

function Notification({
  message,
  type = "info",
  loading = false,
  delay = 400,
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!loading) {
      setVisible(true);
      return;
    }

    const timer = setTimeout(() => {
      setVisible(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [loading, delay]);

  if (!visible) return null;

  return (
    <div
      className={`ud-notification ud-notification-${type}`}
      role="status"
      aria-live="polite"
    >
      {loading && <span className="ud-notification-spinner" />}
      <span>{message}</span>
    </div>
  );
}

export default Notification;
