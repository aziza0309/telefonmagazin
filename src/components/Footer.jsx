import { Link } from 'react-router-dom'
import { useStore } from '../context/storeContextCore'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
    const { isAdmin, openLoginModal } = useStore()

    return (
        <>
            <style>{`
        .site-footer {
          margin-top: 80px;
          border-top: 1px solid rgba(148, 163, 184, 0.14);
          background: rgba(6, 8, 19, 0.9);
          padding: 56px 0 28px;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
          gap: 32px;
          margin-bottom: 42px;
        }

        .footer-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #fff;
          margin: 0 0 14px;
        }

        .footer-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
          color: var(--text-muted);
          font-size: 0.92rem;
        }

        .footer-list a:hover {
          color: #22d3ee;
        }

        .footer-bottom {
          padding-top: 24px;
          border-top: 1px solid rgba(148, 163, 184, 0.12);
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          color: var(--text-muted);
          font-size: 0.86rem;
        }

        @media (max-width: 900px) {
          .footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 560px) {
          .footer-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

            <footer className="site-footer">
                <div className="container">
                    <div className="footer-grid">
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                                <span className="brand-icon">📱</span>
                                <strong style={{ fontSize: '1.2rem' }} className="gradient-text">
                                    telefomagazin
                                </strong>
                            </div>
                            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.92rem', maxWidth: 320 }}>
                                Официальные флагманские смартфоны, проверка по IMEI, гарантия 24 месяца и быстрая доставка по городу.
                            </p>
                        </div>

                        <div>
                            <h4 className="footer-title">Навигация</h4>
                            <ul className="footer-list">
                                <li><Link to="/">Главная</Link></li>
                                <li><Link to="/catalog">Каталог смартфонов</Link></li>
                                <li><Link to="/deals">Акции и Trade-In</Link></li>
                                <li><Link to="/about">О магазине</Link></li>
                                <li><Link to="/contact">Контакты</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="footer-title">Сервис</h4>
                            <ul className="footer-list">
                                <li>Гарантия 24 месяца</li>
                                <li>Экспресс-доставка за 2 часа</li>
                                <li>Рассрочка 0% без переплат</li>
                                <li>Обмен старого смартфона</li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="footer-title">Управление</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0 0 14px' }}>
                                Работает на localhost. Доступ для администратора магазина:
                            </p>
                            {isAdmin ? (
                                <Link to="/admin" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                                    ⚙️ Открыть админ-панель
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={openLoginModal}
                                    style={{ padding: '10px 16px' }}
                                >
                                    🔐 Вход администратора
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <span>© {CURRENT_YEAR} telefomagazin. Все права защищены.</span>
                        <span>Поддержка: +998 (90) 123-45-67 • Ежедневно 09:00 – 22:00</span>
                    </div>
                </div>
            </footer>
        </>
    )
}