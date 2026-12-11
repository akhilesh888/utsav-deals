import "./PageBanner.css";

function PageBanner({
  badge,
  badgeIcon,
  title,
  subtitle,
  backgroundImage,
  children,
}) {
  return (
    <section
      className="page-banner"
      style={{
        backgroundImage: `
          linear-gradient(
            90deg,
            rgba(13, 66, 44, 0.92) 0%,
            rgba(13, 66, 44, 0.75) 48%,
            rgba(13, 66, 44, 0.25) 100%
          ),
          url("${backgroundImage}")
        `,
      }}
    >
      <div className="page-banner-content">
        {badge && (
          <div className="page-banner-badge">
            {badgeIcon && <span>{badgeIcon}</span>}
            {badge}
          </div>
        )}

        <h1>{title}</h1>

        {subtitle && <p>{subtitle}</p>}

        {children && <div className="page-banner-extra">{children}</div>}
      </div>
    </section>
  );
}

export default PageBanner;
