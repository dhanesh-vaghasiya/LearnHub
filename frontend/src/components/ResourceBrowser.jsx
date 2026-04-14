import ResourceCard from './ResourceCard';
import { RESOURCE_CATEGORIES, RESOURCE_TYPES } from '../data/constants';
import { formatCount } from '../utils/format';

function getCategoryOptions(stats) {
  const categories = stats?.categories || [];
  if (categories.length > 0) {
    return [{ name: 'All categories', count: stats.total || 0 }, ...categories];
  }

  return [{ name: 'All categories', count: stats.total || 0 }, ...RESOURCE_CATEGORIES.map((name) => ({ name, count: 0 }))];
}

export default function ResourceBrowser({
  title = 'Live library',
  subtitle = 'Search learning resources instantly.',
  resources,
  loading,
  error,
  query,
  onQueryChange,
  category,
  onCategoryChange,
  type,
  onTypeChange,
  canDelete = false,
  onDelete,
  onRefresh,
  stats,
}) {
  const categories = getCategoryOptions(stats);
  const activeCategory = category || 'All categories';
  const activeType = type || 'All';

  return (
    <section className="resource-browser panel">
      <div className="resource-browser__header">
        <div>
          <span className="eyebrow">Live library</span>
          <h2 className="section-title">{title}</h2>
          <p className="section-copy">{subtitle}</p>
        </div>

        <div className="resource-browser__status">
          <strong className="resource-count">{formatCount(stats?.total || resources.length)} resources</strong>
          <span className="status-pill">REST updates enabled</span>
        </div>
      </div>

      <div className="resource-browser__controls">
        <label className="search-shell" htmlFor="resource-search">
          <span className="search-shell__icon">Search</span>
          <input
            id="resource-search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search by title, category, description, or type"
          />
        </label>

        <button type="button" className="btn btn--ghost" onClick={onRefresh}>
          Refresh
        </button>
      </div>

      <div className="resource-browser__filters" aria-label="Type filters">
        {RESOURCE_TYPES.map((option) => {
          const isActive = activeType === option;
          return (
            <button
              key={option}
              type="button"
              className={`badge ${option === 'Paid' ? 'badge--paid' : option === 'Free' ? 'badge--free' : 'badge--category'}${isActive ? ' is-active' : ''}`}
              onClick={() => onTypeChange(option === 'All' ? '' : option)}
              aria-pressed={isActive}
            >
              {option}
            </button>
          );
        })}
      </div>

      <div className="resource-browser__categories" aria-label="Category filters">
        {categories.map((option) => {
          const isActive = activeCategory === option.name;
          return (
            <button
              key={option.name}
              type="button"
              className={`badge badge--category${isActive ? ' is-active' : ''}`}
              onClick={() => onCategoryChange(option.name === 'All categories' ? '' : option.name)}
              aria-pressed={isActive}
            >
              {option.name}
              {typeof option.count === 'number' ? <span className="badge__count">{option.count}</span> : null}
            </button>
          );
        })}
      </div>

      {loading ? <div className="empty-state">Loading resources...</div> : null}
      {!loading && error ? <div className="empty-state empty-state--error">{error}</div> : null}

      {!loading && !error && resources.length > 0 ? (
        <div className="resource-grid">
          {resources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} canDelete={canDelete} onDelete={onDelete} />
          ))}
        </div>
      ) : null}

      {!loading && !error && resources.length === 0 ? (
        <div className="empty-state">
          <h3>No resources found</h3>
          <p>Try a different search or upload the first learning resource.</p>
        </div>
      ) : null}
    </section>
  );
}