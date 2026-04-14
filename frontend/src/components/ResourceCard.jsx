import { useState } from 'react';

import { DEFAULT_RESOURCE_IMAGE } from '../data/constants';
import { formatDate, normalizeType } from '../utils/format';

export default function ResourceCard({ resource, canDelete = false, onDelete }) {
  const [imageError, setImageError] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const imageSrc = imageError || !resource.image ? DEFAULT_RESOURCE_IMAGE : resource.image;
  const type = normalizeType(resource.type);
  const resourceHref = resource.resource_url || resource.link || '#';
  const attachmentHref = resource.attachment || '';
  const hasAttachment = Boolean(attachmentHref && attachmentHref !== resourceHref);

  async function handleDelete() {
    if (!onDelete) {
      return;
    }

    const confirmed = window.confirm('Delete this resource permanently?');
    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);
      await onDelete(resource.id);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <article className="resource-card">
      <div className="resource-card__media">
        <img src={imageSrc} alt={`${resource.title} thumbnail`} onError={() => setImageError(true)} loading="lazy" />
        <span className="badge badge--category">{resource.category || 'General'}</span>
      </div>

      <div className="resource-card__body">
        <div>
          <h3 className="resource-card__title">{resource.title}</h3>
          <p className="resource-card__description">{resource.description}</p>
        </div>

        <div className="resource-card__meta">
          <span className={`badge ${type === 'Paid' ? 'badge--paid' : 'badge--free'}`}>{type}</span>
          {resource.attachment_name ? <span className="badge badge--file">{resource.attachment_name}</span> : null}
          <span>{formatDate(resource.created_at)}</span>
        </div>

        <div className="resource-card__actions">
          <a className="btn btn--secondary" href={resourceHref} target="_blank" rel="noreferrer">
            Open
          </a>
          {hasAttachment ? (
            <a className="btn btn--ghost" href={attachmentHref} download>
              Download
            </a>
          ) : null}
          {canDelete ? (
            <button type="button" className="btn btn--danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}