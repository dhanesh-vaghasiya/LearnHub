import { Link } from 'react-router-dom';

import ResourceCard from '../components/ResourceCard';
import ResourceForm from '../components/ResourceForm';
import { useApp } from '../context/AppContext';
import { useLibrary } from '../hooks/useLibrary';
import { formatCount } from '../utils/format';

export default function UploadPage() {
  const { stats, user } = useApp();
  const library = useLibrary();

  async function handleUpload(formData) {
    await library.createResource(formData);
  }

  return (
    <div className="page-stack">
      <section className="hero hero--compact">
        <div className="hero__panel panel">
          <div className="hero__copy">
            <span className="eyebrow">Add content</span>
            <h1 className="hero__title">Upload links, files, and thumbnails in one place.</h1>
            <p className="hero__text">
              The form accepts either a learning link or a downloadable file, then updates the library instantly.
            </p>
          </div>

          <div className="hero__metrics">
            <div className="metric-card">
              <strong className="metric-card__value">{formatCount(stats.total)}</strong>
              <span className="metric-card__label">Resources in the library</span>
            </div>
            <div className="metric-card">
              <strong className="metric-card__value">Fast</strong>
              <span className="metric-card__label">Single submission flow</span>
            </div>
            <div className="metric-card">
              <strong className="metric-card__value">Flexible</strong>
              <span className="metric-card__label">Files or external links</span>
            </div>
          </div>
        </div>
      </section>

      <section className="page-grid page-grid--upload">
        <article className="panel form-card">
          <div className="section-heading">
            <span className="eyebrow">Upload form</span>
            <h2 className="section-title">Add a new learning resource</h2>
            <p className="section-copy">Choose a thumbnail, attach a file, or add a link. The dashboard updates automatically.</p>
          </div>

          {user ? (
            <ResourceForm onSubmit={handleUpload} />
          ) : (
            <div className="empty-state">
              <h3>Login required</h3>
              <p>Your uploads are attached to your session on the backend, so you need to sign in first.</p>
              <div className="hero__actions">
                <Link className="btn btn--primary" to="/login">
                  Login
                </Link>
                <Link className="btn btn--secondary" to="/register">
                  Create account
                </Link>
              </div>
            </div>
          )}
        </article>

        <aside className="panel info-card">
          <span className="eyebrow">What happens next</span>
          <ul className="info-list">
            <li>The resource is saved to the Flask API and stored in PostgreSQL.</li>
            <li>The list and stats refresh without a page reload.</li>
            <li>Files and thumbnails remain accessible through the backend static route.</li>
          </ul>

          <div>
            <span className="eyebrow">Recent uploads</span>
            <div className="resource-grid resource-grid--compact">
              {library.resources.slice(0, 3).map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}