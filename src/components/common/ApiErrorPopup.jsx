import "./ApiErrorPopup.css";

function ApiErrorPopup({
  message = "Unable to connect to the server. Please try again.",
  statusCode,
  onRetry,
  onClose,
}) {
  return (
    <div className="api-error-overlay">
      <div
        className="api-error-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="api-error-title"
      >
        <div className="api-error-icon">!</div>

        <h2 id="api-error-title">Something went wrong!</h2>

        <p>{message}</p>

        {statusCode && (
          <span className="api-error-code">API Error: {statusCode}</span>
        )}

        <div className="api-error-actions">
          {onRetry && (
            <button type="button" className="api-error-retry" onClick={onRetry}>
              ↻ Try Again
            </button>
          )}

          {onClose && (
            <button type="button" className="api-error-close" onClick={onClose}>
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ApiErrorPopup;
