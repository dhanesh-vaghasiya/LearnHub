import { createContext, useContext, useEffect, useState } from 'react';

import { api } from '../api/client';
import ToastStack from '../components/ToastStack';
import { DEFAULT_STATS } from '../data/constants';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [libraryVersion, setLibraryVersion] = useState(0);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    let mounted = true;

    api
      .getCurrentUser()
      .then((payload) => {
        if (mounted) {
          setUser(payload.user || null);
        }
      })
      .catch(() => {
        if (mounted) {
          setUser(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    api
      .getStats()
      .then((payload) => {
        if (mounted) {
          setStats({
            ...DEFAULT_STATS,
            ...payload,
            types: {
              ...DEFAULT_STATS.types,
              ...(payload.types || {}),
            },
          });
        }
      })
      .catch(() => {
        if (mounted) {
          setStats(DEFAULT_STATS);
        }
      });

    return () => {
      mounted = false;
    };
  }, [libraryVersion]);

  function notify(message, tone = 'success') {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts((current) => [...current, { id, message, tone }]);

    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }

  async function signOut() {
    try {
      await api.logout();
    } finally {
      setUser(null);
      notify('Signed out successfully.');
    }
  }

  function refreshLibrary() {
    setLibraryVersion((current) => current + 1);
  }

  const contextValue = {
    user,
    setUser,
    stats,
    setStats,
    libraryVersion,
    refreshLibrary,
    notify,
    signOut,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
      <ToastStack toasts={toasts} />
    </AppContext.Provider>
  );
}

export function useApp() {
  const value = useContext(AppContext);

  if (!value) {
    throw new Error('useApp must be used inside AppProvider');
  }

  return value;
}