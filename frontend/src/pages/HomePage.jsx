import { Link } from 'react-router-dom';

import ResourceBrowser from '../components/ResourceBrowser';
import { useApp } from '../context/AppContext';
import { useLibrary } from '../hooks/useLibrary';
import { formatCount } from '../utils/format';

export default function HomePage() {
  const { stats, user } = useApp();
  const library = useLibrary();

  return (
    <div className="page-stack">
      <section className="hero">
        <div className="hero__panel panel panel--hero">
          <div className="hero__copy">
            <span className="eyebrow">Learning library</span>
            <h1 className="hero__title">One place to collect, search, and share learning resources.</h1>
            <p className="hero__text">
              Upload study links, documents, and reference material, then search the whole library instantly without page reloads.
            </p>

            <div className="hero__actions">
              <Link className="btn btn--primary" to="/upload">
                Add a resource
              </Link>
              <Link className="btn btn--secondary" to="/manage">
                Open dashboard
              </Link>
            </div>
          </div>

          <div className="hero__metrics">
            <div className="metric-card">
              <strong className="metric-card__value">{formatCount(stats.total)}</strong>
              <span className="metric-card__label">Live resources</span>
            </div>
            <div className="metric-card">
              <strong className="metric-card__value">{formatCount(stats.types.Free)}</strong>
              <span className="metric-card__label">Free resources</span>
            </div>
            <div className="metric-card">
              <strong className="metric-card__value">{formatCount(stats.types.Paid)}</strong>
              <span className="metric-card__label">Paid resources</span>
            </div>
            <div className="panel info-card hero__feature">
              <span className="eyebrow">Latest addition</span>
              {stats.latest ? (
                <>
                  <h2 className="section-title">{stats.latest.title}</h2>
                  <p className="section-copy">{stats.latest.description}</p>
                  <div className="resource-card__meta">
                    <span className="badge badge--category">{stats.latest.category}</span>
                    <span className={`badge ${String(stats.latest.type || 'Free').toLowerCase() === 'paid' ? 'badge--paid' : 'badge--free'}`}>
                      {stats.latest.type}
                    </span>
                  </div>
                  <a className="btn btn--ghost" href={stats.latest.resource_url || stats.latest.link} target="_blank" rel="noreferrer">
                    Open latest
                  </a>
                </>
              ) : (
                <p className="section-copy">Upload the first resource to populate the library.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {!user ? (
        <section className="panel info-card">
          <span className="eyebrow">Private session</span>
          <h2 className="section-title">Sign in to see your own resources.</h2>
          <p className="section-copy">
            The backend binds every resource to the logged-in user, so each account sees only its own library.
          </p>
          <div className="hero__actions">
            <Link className="btn btn--primary" to="/login">
              Login
            </Link>
            <Link className="btn btn--secondary" to="/register">
              Create account
            </Link>
          </div>
        </section>
      ) : null}

      <ResourceBrowser
        title="Search the library"
        subtitle="Browse links, files, and study material without refreshing the page."
        resources={library.resources}
        loading={library.loading}
        error={library.error}
        query={library.query}
        onQueryChange={library.setQuery}
        category={library.category}
        onCategoryChange={library.setCategory}
        type={library.type}
        onTypeChange={library.setType}
        canDelete={false}
        onRefresh={library.refreshLibrary}
        stats={stats}
      />
    </div>
  );
}