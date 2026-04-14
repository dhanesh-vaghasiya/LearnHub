import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { useApp } from '../context/AppContext';

function navClassName({ isActive }) {
  return `site-nav__link${isActive ? ' is-active' : ''}`;
}

function mobileNavClassName({ isActive }) {
  return `site-mobile-nav__link${isActive ? ' is-active' : ''}`;
}

export default function Layout() {
  const { user, signOut } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  async function handleLogout() {
    await signOut();
    navigate('/');
  }

  return (
    <div className="app-frame">
      <header className="site-header">
        <div className="site-shell site-header__inner">
          <Link to="/" className="site-brand" aria-label="Study Resource Hub home">
            <span className="site-brand__mark">SR</span>
            <span>Study Resource Hub</span>
          </Link>

          <nav className="site-nav" aria-label="Primary navigation">
            <NavLink to="/" end className={navClassName}>
              Home
            </NavLink>
            <NavLink to="/upload" className={navClassName}>
              Upload
            </NavLink>
            <NavLink to="/manage" className={navClassName}>
              Manage
            </NavLink>
            {user ? (
              <>
                <span className="site-nav__chip">Hi, {user.full_name}</span>
                <button type="button" className="site-nav__link site-nav__link--accent" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClassName}>
                  Login
                </NavLink>
                <NavLink to="/register" className={({ isActive }) => `${navClassName({ isActive })} site-nav__link--accent`}>
                  Sign Up
                </NavLink>
              </>
            )}
          </nav>

          <button
            type="button"
            className="site-nav__toggle"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((current) => !current)}
          >
            Menu
          </button>
        </div>

        <div className={`site-mobile-nav${mobileOpen ? ' is-open' : ''}`} id="mobile-navigation" hidden={!mobileOpen}>
          <NavLink to="/" end className={mobileNavClassName}>
            Home
          </NavLink>
          <NavLink to="/upload" className={mobileNavClassName}>
            Upload
          </NavLink>
          <NavLink to="/manage" className={mobileNavClassName}>
            Manage
          </NavLink>
          {user ? (
            <>
              <span className="site-mobile-nav__chip">Hi, {user.full_name}</span>
              <button type="button" className="site-mobile-nav__link site-mobile-nav__link--accent" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={mobileNavClassName}>
                Login
              </NavLink>
              <NavLink to="/register" className={({ isActive }) => `${mobileNavClassName({ isActive })} site-mobile-nav__link--accent`}>
                Sign Up
              </NavLink>
            </>
          )}
        </div>
      </header>

      <main className="site-shell site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-shell site-footer__inner">
          <p>Study Resource Hub</p>
          <p>Upload, search, and organize learning material without reloads.</p>
        </div>
      </footer>
    </div>
  );
}