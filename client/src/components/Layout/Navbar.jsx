import { NavLink, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, logout, isAdmin } = useAuth();

  const changeLang = (lng) => i18n.changeLanguage(lng);

  return (
    <>
      <div className="tricolor-bar" />
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="navbar-brand">
            <span className="flag-icon">🇮🇳</span>
            <span>{t('app.title')}</span>
          </Link>

          <div className="navbar-links">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              {t('nav.search')}
            </NavLink>
            <NavLink to="/map" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {t('nav.map')}
            </NavLink>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {t('nav.dashboard')}
            </NavLink>
            {isAdmin && (
              <>
                <NavLink to="/students" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  {t('nav.students')}
                </NavLink>
                <NavLink to="/teachers" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  {t('nav.teachers')}
                </NavLink>
              </>
            )}
          </div>

          <div className="auth-actions">
            <div className="lang-toggle">
              <button className={`lang-btn ${i18n.language === 'en' ? 'active' : ''}`} onClick={() => changeLang('en')}>EN</button>
              <button className={`lang-btn ${i18n.language === 'hi' ? 'active' : ''}`} onClick={() => changeLang('hi')}>हिं</button>
            </div>

            {user ? (
              <>
                <span className="nav-link" style={{ cursor: 'default', color: 'var(--text-secondary)' }}>
                  {t('nav.welcome')}, {user.name}
                </span>
                <button className="btn btn-ghost btn-sm" onClick={logout}>{t('nav.logout')}</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">{t('nav.login')}</Link>
                <Link to="/register" className="btn btn-primary btn-sm">{t('nav.register')}</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <div className="mobile-nav">
        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
          🔍 {t('nav.search')}
        </NavLink>
        <NavLink to="/map" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          🗺️ {t('nav.map')}
        </NavLink>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          📊 {t('nav.dashboard')}
        </NavLink>
        {user ? (
          <button className="nav-link" onClick={logout} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
            🚪 {t('nav.logout')}
          </button>
        ) : (
          <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            🔐 {t('nav.login')}
          </NavLink>
        )}
      </div>
    </>
  );
}
