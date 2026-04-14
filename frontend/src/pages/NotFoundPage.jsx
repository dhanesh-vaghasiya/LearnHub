import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="hero hero--compact">
      <div className="hero__panel panel">
        <div className="hero__copy">
          <span className="eyebrow">404</span>
          <h1 className="hero__title">This page does not exist.</h1>
          <p className="hero__text">Go back to the dashboard or open the upload page to continue.</p>
          <div className="hero__actions">
            <Link className="btn btn--primary" to="/">
              Back home
            </Link>
            <Link className="btn btn--secondary" to="/upload">
              Upload resource
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}