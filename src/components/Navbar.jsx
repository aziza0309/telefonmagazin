import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../context/storeContextCore'

const NAV_ITEMS = [
    { to: '/', labelKey: 'home' },
    { to: '/catalog', labelKey: 'catalog' },
    { to: '/deals', labelKey: 'deals' },
    { to: '/about', labelKey: 'about' },
    { to: '/contact', labelKey: 'contact' },
]

export function Navbar() {
    const { isAdmin, logout, openLoginModal, openCart, cartCount, theme, setTheme, language, setLanguage, t } = useStore()
    const [mobileOpen, setMobileOpen] = useState(false)
    const navigate = useNavigate()

    const handleAdminClick = () => {
        setMobileOpen(false)
        if (isAdmin) {
            navigate('/admin')
        } else {
            openLoginModal()
        }
    }

    return (
        <>
            <style>{`
        .nav-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: rgba(6, 8, 19, 0.78);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        }

        .nav-inner {
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
        }

        .brand-logo {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-weight: 800;
          font-size: 1.25rem;
          letter-spacing: -0.02em;
        }

        .brand-icon {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #6366f1, #06b6d4);
          box-shadow: 0 8px 24px rgba(99, 102, 241, 0.45);
          font-size: 1.1rem;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .nav-link-item {
          padding: 9px 15px;
          border-radius: 10px;
          font-size: 0.94rem;
          font-weight: 500;
          color: var(--text-muted);
          transition: color 0.25s ease, background 0.25s ease, transform 0.25s ease;
        }

        .nav-link-item:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.06);
          transform: translateY(-1px);
        }

        .nav-link-item.active {
          color: #fff;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.24), rgba(6, 182, 212, 0.2));
          border: 1px solid rgba(99, 102, 241, 0.4);
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .cart-btn {
          position: relative;
          padding: 10px 14px;
        }

        .cart-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          min-width: 21px;
          height: 21px;
          padding: 0 6px;
          border-radius: 999px;
          background: linear-gradient(135deg, #06b6d4, #6366f1);
          color: #fff;
          font-size: 0.72rem;
          font-weight: 700;
          display: grid;
          place-items: center;
          box-shadow: 0 4px 14px rgba(6, 182, 212, 0.55);
          animation: modalPop 0.3s var(--ease-spring);
        }

        .burger-btn {
          display: none;
          padding: 10px 12px;
        }

        .preference-controls {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .theme-btn,
        .language-select {
          height: 40px;
          border: 1px solid var(--border-subtle);
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-main);
          border-radius: 10px;
        }

        .theme-btn {
          width: 40px;
          cursor: pointer;
          font-size: 1rem;
        }

        .language-select {
          padding: 0 8px;
          cursor: pointer;
          font-weight: 700;
        }

        .language-select option {
          background: var(--bg-secondary);
          color: var(--text-main);
        }

        .mobile-menu {
          display: none;
          flex-direction: column;
          gap: 8px;
          padding: 14px 20px 20px;
          border-top: 1px solid rgba(148, 163, 184, 0.14);
          animation: fadeSlideUp 0.28s var(--ease-spring);
        }

        @media (max-width: 960px) {
          .nav-links,
          .desktop-only-action {
            display: none;
          }

          .burger-btn {
            display: inline-flex;
          }

          .mobile-menu.open {
            display: flex;
          }
        }
      `}</style>

            <header className="nav-header">
                <div className="container nav-inner">
                    <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
                        <span className="brand-icon">📱</span>
                        <span className="gradient-text">telefomagazinb</span>
                    </Link>

                    <nav className="nav-links" aria-label="Основная навигация">
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === '/'}
                                className={({ isActive }) =>
                                    `nav-link-item ${isActive ? 'active' : ''}`
                                }
                            >
                                {t(item.labelKey)}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="nav-actions">
                        <div className="preference-controls">
                            <button
                                type="button"
                                className="theme-btn"
                                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
                                title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                            >
                                {theme === 'dark' ? '☀️' : '🌙'}
                            </button>
                            <select
                                className="language-select"
                                value={language}
                                onChange={(event) => setLanguage(event.target.value)}
                                aria-label="Language"
                            >
                                <option value="ru">RU</option>
                                <option value="en">EN</option>
                                <option value="uz">UZ</option>
                            </select>
                        </div>
                        <button
                            type="button"
                            className="btn btn-ghost cart-btn"
                            onClick={openCart}
                            aria-label="Открыть корзину"
                        >
                            🛒 <span className="desktop-only-action">{t('cart')}</span>
                            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                        </button>

                        {isAdmin ? (
                            <>
                                <button
                                    type="button"
                                    className="btn btn-primary desktop-only-action"
                                    onClick={() => navigate('/admin')}
                                >
                                    ⚙️ Админ-панель
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger desktop-only-action"
                                    onClick={logout}
                                >
                                    Выйти
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                className="btn btn-primary desktop-only-action"
                                onClick={openLoginModal}
                            >
                                🔐 Войти
                            </button>
                        )}

                        <button
                            type="button"
                            className="btn btn-ghost burger-btn"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            aria-label="Меню"
                        >
                            {mobileOpen ? '✕' : '☰'}
                        </button>
                    </div>
                </div>

                <div className={`mobile-menu ${mobileOpen ? 'open' : ''}`}>
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/'}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) =>
                                `nav-link-item ${isActive ? 'active' : ''}`
                            }
                        >
                            {t(item.labelKey)}
                        </NavLink>
                    ))}

                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleAdminClick}
                    >
                        {isAdmin ? '⚙️ Админ-панель' : '🔐 Вход для администратора'}
                    </button>

                    {isAdmin && (
                        <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => {
                                logout()
                                setMobileOpen(false)
                            }}
                        >
                            Выйти из админки
                        </button>
                    )}
                </div>
            </header>
        </>
    )
}