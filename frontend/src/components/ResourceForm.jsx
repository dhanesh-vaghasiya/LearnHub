import { useEffect, useMemo, useState } from 'react';

import { RESOURCE_CATEGORIES } from '../data/constants';

const INITIAL_FORM = {
  title: '',
  description: '',
  link: '',
  type: 'Free',
  category: RESOURCE_CATEGORIES[0],
};

export default function ResourceForm({ onSubmit, busy = false, submitLabel = 'Upload Resource' }) {
  const [values, setValues] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const attachmentLabel = useMemo(() => attachmentFile?.name || '', [attachmentFile]);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] || null;

    setImageFile(file);

    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    setImagePreview(file ? URL.createObjectURL(file) : '');
  }

  function handleAttachmentChange(event) {
    const file = event.target.files?.[0] || null;
    setAttachmentFile(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!values.link && !attachmentFile) {
      setError('Add a link or attach a file.');
      return;
    }

    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('description', values.description);
    formData.append('link', values.link);
    formData.append('type', values.type);
    formData.append('category', values.category);

    if (imageFile) {
      formData.append('image', imageFile);
    }

    if (attachmentFile) {
      formData.append('attachment', attachmentFile);
    }

    try {
      setSubmitting(true);
      await onSubmit(formData);
      setValues(INITIAL_FORM);
      setImageFile(null);
      setAttachmentFile(null);
      setImagePreview('');
      event.target.reset();
    } catch (submitError) {
      setError(submitError.message || 'Unable to upload resource.');
    } finally {
      setSubmitting(false);
    }
  }

  const disabled = busy || submitting;

  return (
    <form className="resource-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="resource-title">Title</label>
        <input
          id="resource-title"
          type="text"
          value={values.title}
          onChange={(event) => updateField('title', event.target.value)}
          placeholder="e.g. Python for Everybody"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="resource-description">Description</label>
        <textarea
          id="resource-description"
          rows="4"
          value={values.description}
          onChange={(event) => updateField('description', event.target.value)}
          placeholder="Short summary of the resource"
          required
        />
      </div>

      <div className="field-grid field-grid--two">
        <div className="field">
          <label htmlFor="resource-link">Resource link</label>
          <input
            id="resource-link"
            type="url"
            value={values.link}
            onChange={(event) => updateField('link', event.target.value)}
            placeholder="https://example.com"
          />
          <p className="field__hint">Optional if you attach a downloadable file.</p>
        </div>

        <div className="field">
          <label htmlFor="resource-type">Type</label>
          <select id="resource-type" value={values.type} onChange={(event) => updateField('type', event.target.value)}>
            <option value="Free">Free</option>
            <option value="Paid">Paid</option>
          </select>
        </div>
      </div>

      <div className="field-grid field-grid--two">
        <div className="field">
          <label htmlFor="resource-image">Thumbnail image</label>
          <input id="resource-image" type="file" accept="image/*" onChange={handleImageChange} />
          {imagePreview ? (
            <div className="preview-box">
              <p className="preview-box__name">Selected image</p>
              <img className="preview-box__image" src={imagePreview} alt="Selected thumbnail preview" />
            </div>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="resource-attachment">Attachment file</label>
          <input id="resource-attachment" type="file" onChange={handleAttachmentChange} />
          {attachmentLabel ? (
            <div className="preview-box">
              <p className="preview-box__name">{attachmentLabel}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="field-grid field-grid--two">
        <div className="field">
          <label htmlFor="resource-category">Category</label>
          <select
            id="resource-category"
            value={values.category}
            onChange={(event) => updateField('category', event.target.value)}
          >
            {RESOURCE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="resource-note">Need a tip?</label>
          <div className="form-note" id="resource-note">
            Add a thumbnail for scanning, then include a file or link for the actual study material.
          </div>
        </div>
      </div>

      {error ? <div className="flash-message flash-message--error">{error}</div> : null}

      <button type="submit" className="btn btn--primary btn--block" disabled={disabled}>
        {disabled ? 'Uploading...' : submitLabel}
      </button>
    </form>
  );
}