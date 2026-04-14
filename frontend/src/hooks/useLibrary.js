import { useDeferredValue, useEffect, useState } from 'react';

import { api } from '../api/client';
import { useApp } from '../context/AppContext';

export function useLibrary() {
  const { libraryVersion, refreshLibrary, notify } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    let mounted = true;

    async function loadResources() {
      setLoading(true);
      setError('');

      try {
        const payload = await api.listResources({
          q: deferredQuery,
          category,
          type,
        });

        if (mounted) {
          setResources(payload.resources || []);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError.message || 'Unable to load resources.');
          setResources([]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadResources();

    return () => {
      mounted = false;
    };
  }, [deferredQuery, category, type, libraryVersion]);

  async function createResource(formData) {
    const payload = await api.createResource(formData);
    notify('Resource uploaded successfully.');
    refreshLibrary();
    return payload.resource;
  }

  async function deleteResource(resourceId) {
    await api.deleteResource(resourceId);
    notify('Resource deleted successfully.');
    refreshLibrary();
  }

  return {
    resources,
    loading,
    error,
    query,
    setQuery,
    category,
    setCategory,
    type,
    setType,
    refreshLibrary,
    createResource,
    deleteResource,
  };
}