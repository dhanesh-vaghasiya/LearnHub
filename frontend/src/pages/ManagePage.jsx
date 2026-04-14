import { Link } from 'react-router-dom';

import ResourceBrowser from '../components/ResourceBrowser';
import { useApp } from '../context/AppContext';
import { useLibrary } from '../hooks/useLibrary';
import { formatCount } from '../utils/format';

export default function ManagePage() {
  const { stats, user } = useApp();
  const library = useLibrary();

  return (
    <div className="page-stack">
      <section className="hero hero--compact">
        <div className="hero__panel panel">
          <div className="hero__copy">
            <span className="eyebrow">Resource dashboard</span>
            <h1 className="hero__title">Manage the library in one fast workspace.</h1>
            <p className="hero__text">
              Search, delete, and reorganize learning material instantly while keeping the collection synchronized.
            </p>
          </div>

          <div className="hero__metrics">
            <div className="metric-card">
              <strong className="metric-card__value">{formatCount(stats.total)}</strong>
              <span className="metric-card__label">Total resources</span>
            </div>
            <div className="metric-card">
              <strong className="metric-card__value">{formatCount(stats.categories.length)}</strong>
              <span className="metric-card__label">Categories in use</span>
            </div>
            <div className="panel info-card hero__feature">
              <span className="eyebrow">Management tips</span>
              <ul className="info-list">
                <li>Use search and filters to narrow the list quickly.</li>
                <li>Delete buttons remove the resource from the database and static storage.</li>
                <li>Refresh pulls the latest API state without reloading the page.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {!user ? (
        <section className="panel info-card">
          <span className="eyebrow">Session required</span>
          <h2 className="section-title">Login to manage your private library.</h2>
          <p className="section-copy">Uploads, deletes, and search results are scoped to your session on the backend.</p>
        </section>
      ) : null}

      <ResourceBrowser
        title="Manage resources"
        subtitle="Review and clean up the library with instant delete actions."
        resources={library.resources}
        loading={library.loading}
        error={library.error}
        query={library.query}
        onQueryChange={library.setQuery}
        category={library.category}
        onCategoryChange={library.setCategory}
        type={library.type}
        onTypeChange={library.setType}
        canDelete={true}
        onDelete={library.deleteResource}
        onRefresh={library.refreshLibrary}
        stats={stats}
      />
    </div>
  );
}