
import { Link } from "react-router-dom";

export default function AuthLayout({
  title,
  description,
  children,
  footerText,
  footerLinkText,
  footerLinkTo,
}) {
  return (
    <main className="garis-auth">
      <div className="auth-atmosphere" aria-hidden="true">
        <div className="auth-orb auth-orb-left" />
        <div className="auth-orb auth-orb-right" />

        <div className="auth-wire-sphere">
          <span className="sphere-ring sphere-ring-a" />
          <span className="sphere-ring sphere-ring-b" />
          <span className="sphere-ring sphere-ring-c" />

          <span className="sphere-meridian sphere-meridian-a" />
          <span className="sphere-meridian sphere-meridian-b" />
          <span className="sphere-meridian sphere-meridian-c" />

          <i className="sphere-node node-a" />
          <i className="sphere-node node-b" />
          <i className="sphere-node node-c" />
          <i className="sphere-node node-d" />
          <i className="sphere-node node-e" />
          <i className="sphere-node node-f" />

          <span className="sphere-lightning sphere-lightning-a" />
          <span className="sphere-lightning sphere-lightning-b" />
        </div>

        <div className="auth-electric-streak streak-one" />
        <div className="auth-electric-streak streak-two" />
      </div>

      <section className="auth-card">
        <header className="auth-card-header">
          <div className="auth-logo">
            <span>G</span>
          </div>

          <div className="auth-brand-name">GARIS</div>

          <div className="auth-brand-caption">
            MONITORING PROYEK SUTT &amp; GI
          </div>
        </header>

        <div className="auth-title">
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        {children}

        <footer className="auth-card-footer">
          <span>{footerText}</span>{" "}
          <Link to={footerLinkTo}>
            {footerLinkText}
          </Link>
        </footer>
      </section>

      <div className="auth-bottom-note">
        GARIS • Sistem Monitoring Proyek
      </div>
    </main>
  );
}
