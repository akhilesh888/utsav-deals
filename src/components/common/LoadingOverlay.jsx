import "./LoadingOverlay.css";

function LoadingOverlay({ message = "Please wait..." }) {
  return (
    <div className="global-loading-overlay" role="status" aria-live="polite">
      <div className="global-loading-modal">
        <div className="global-loading-spinner"></div>
        <h2>{message}</h2>
        <p>Please wait while we process your request.</p>
      </div>
    </div>
  );
}

export default LoadingOverlay;
