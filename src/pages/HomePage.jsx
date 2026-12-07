import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/storeContextCore'

const BRANDS_TICKER = [
    'APPLE IPHONE',
    'SAMSUNG GALAXY',
    'XIAOMI LEICA',
    'GOOGLE PIXEL',
    'ONEPLUS PRO',
    'NOTHING OS',
    'ОФИЦИАЛЬНАЯ ГАРАНТИЯ',
    'ДОСТАВКА 2 ЧАСА',
]

const ADVANTAGES = [
    {
        icon: '🛡️',
        title: '100% Оригинал и IMEI',
        text: 'Каждый смартфон проходит проверку по официальной базе производителя перед выдачей.',
    },
    {
        icon: '⚡',
        title: 'Экспресс-доставка',
        text: 'Привезем новый смартфон курьером в любую точку города всего за 120 минут.',
    },
    {
        icon: '💎',
        title: 'Гарантия 24 месяца',
        text: 'Собственный сервисный центр и подменный смартфон на время обслуживания.',
    },
    {
        icon: '🔄',
        title: 'Выгодный Trade-In',
        text: 'Оценим ваш текущий телефон за 3 минуты и вычтем стоимость из цены нового.',
    },
]

export function HomePage() {
    const { products, addToCart, openProductModal, t } = useStore()
    const [heroIndex, setHeroIndex] = useState(0)

    const featured = products.slice(0, 4)
    const heroPhone = products[heroIndex] || products[0]
    const allComments = products
        .flatMap((p) => (p.comments || []).map((c) => ({ ...c, phoneName: p.name, phoneId: p.id })))
        .slice(0, 3)

    return (
        <div className="page-motion">
            <style>{`
        .hero-section {
          padding: 46px 0 64px;
          position: relative;
          overflow: hidden;
        }

        .hero-grid {
          display: grid;
          grid-template-columns: 1.15fr 0.95fr;
          gap: 44px;
          align-items: center;
        }

        .hero-title {
          font-size: clamp(2.4rem, 5vw, 4.1rem);
          line-height: 1.08;
          font-weight: 900;
          letter-spacing: -0.03em;
          margin: 18px 0 20px;
        }

        .hero-stats {
          display: flex;
          flex-wrap: wrap;
          gap: 28px;
          margin-top: 34px;
          padding-top: 24px;
          border-top: 1px solid rgba(148, 163, 184, 0.16);
        }

        .hero-visual-wrap {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .hero-aura {
          position: absolute;
          width: 340px;
          height: 340px;
          border-radius: 999px;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.45), rgba(6, 182, 212, 0.12) 60%, transparent 75%);
          filter: blur(28px);
          animation: pulseGlow 4.5s ease-in-out infinite;
          z-index: 0;
        }

        .hero-device-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 410px;
          padding: 20px;
          border-radius: 28px;
          background: linear-gradient(155deg, rgba(24, 33, 66, 0.9), rgba(10, 14, 31, 0.92));
          border: 1px solid rgba(99, 102, 241, 0.42);
          box-shadow: 0 30px 70px rgba(0, 0, 0, 0.55);
          transition: transform 0.45s var(--ease-spring);
        }

        .hero-device-card:hover {
          transform: translateY(-8px) rotate(-1deg) scale(1.01);
        }

        .hero-device-img {
          width: 100%;
          height: 330px;
          object-fit: cover;
          border-radius: 20px;
          display: block;
          margin-bottom: 16px;
        }

        .hero-switcher {
          display: flex;
          gap: 8px;
          margin-top: 16px;
          position: relative;
          z-index: 1;
        }

        .switch-dot {
          padding: 7px 14px;
          border-radius: 999px;
          border: 1px solid var(--border-subtle);
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-muted);
          cursor: pointer;
          font-size: 0.8rem;
          font-weight: 600;
          transition: all 0.25s ease;
        }

        .switch-dot.active {
          background: linear-gradient(135deg, var(--accent), var(--accent-2));
          color: #fff;
          border-color: transparent;
        }

        .ticker-wrap {
          overflow: hidden;
          border-top: 1px solid rgba(148, 163, 184, 0.14);
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
          background: rgba(12, 17, 36, 0.65);
          padding: 16px 0;
        }

        .ticker-item {
          font-size: 0.9rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #94a3b8;
          white-space: nowrap;
        }

        .phone-card {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .phone-card:hover {
          transform: translateY(-8px);
        }

        .phone-img-box {
          position: relative;
          overflow: hidden;
          border-radius: 16px;
          height: 220px;
          background: #0b1024;
          cursor: pointer;
        }

        .phone-img-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.55s var(--ease-spring);
        }

        .phone-card:hover .phone-img-box img {
          transform: scale(1.07);
        }

        .phone-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          padding: 5px 10px;
          border-radius: 999px;
          background: rgba(6, 8, 19, 0.78);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(99, 102, 241, 0.45);
          font-size: 0.74rem;
          font-weight: 700;
          color: #c7d2fe;
        }

        @media (max-width: 920px) {
          .hero-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

            <section className="hero-section">
                <div className="container hero-grid">
                    <div className="stagger-item">
                        <span className="badge-pill">✨ {t('heroBadge')}</span>
                        <h1 className="hero-title">
                            {t('heroTitle')} — <span className="gradient-text">telefomagazin</span>
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: 560, margin: '0 0 28px' }}>
                            Премиальный магазин смартфонов нового поколения. Официальные устройства Apple, Samsung,
                            Xiaomi, Google и OnePlus с проверкой по IMEI, честными отзывами и доставкой за 2 часа.
                        </p>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                            <Link to="/catalog" className="btn btn-primary" style={{ padding: '14px 26px', fontSize: '1rem' }}>
                                {t('openCatalog')} →
                            </Link>
                            <Link to="/deals" className="btn btn-ghost" style={{ padding: '14px 26px', fontSize: '1rem' }}>
                                🔥 Акции и Trade-In
                            </Link>
                        </div>

                        <div className="hero-stats">
                            <div>
                                <div className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800 }}>15 000+</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Довольных клиентов</div>
                            </div>
                            <div>
                                <div className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800 }}>24 мес.</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Официальной гарантии</div>
                            </div>
                            <div>
                                <div className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800 }}>120 мин</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Экспресс-доставка</div>
                            </div>
                        </div>
                    </div>

                    {heroPhone && (
                        <div className="hero-visual-wrap">
                            <div className="hero-aura" />
                            <div className="hero-device-card float-motion">
                                <img
                                    src={heroPhone.image}
                                    alt={heroPhone.name}
                                    className="hero-device-img"
                                    onClick={() => openProductModal(heroPhone.id)}
                                    style={{ cursor: 'pointer' }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                                    <div>
                                        <div style={{ color: '#22d3ee', fontSize: '0.8rem', fontWeight: 700 }}>
                                            {heroPhone.brand} • {heroPhone.storage}
                                        </div>
                                        <h3 style={{ margin: '2px 0 0', fontSize: '1.15rem' }}>{heroPhone.name}</h3>
                                    </div>
                                    <div className="gradient-text" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                                        ${Number(heroPhone.price).toLocaleString()}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        style={{ flex: 1 }}
                                        onClick={() => addToCart(heroPhone)}
                                    >
                                        {t('addCart')}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-ghost"
                                        onClick={() => openProductModal(heroPhone.id)}
                                    >
                                        💬 {heroPhone.comments?.length || 0}
                                    </button>
                                </div>
                            </div>

                            <div className="hero-switcher">
                                {products.slice(0, 3).map((item, idx) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        className={`switch-dot ${idx === heroIndex ? 'active' : ''}`}
                                        onClick={() => setHeroIndex(idx)}
                                    >
                                        {item.brand}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <div className="ticker-wrap">
                <div className="ticker-track">
                    {[...BRANDS_TICKER, ...BRANDS_TICKER].map((label, idx) => (
                        <span key={idx} className="ticker-item">
                            ◆ {label}
                        </span>
                    ))}
                </div>
            </div>

            <section className="section-block">
                <div className="container">
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 32 }}>
                        <div>
                            <h2 className="section-title">{t('popular')} <span className="gradient-text">{t('smartphones')}</span></h2>
                            <p className="section-subtitle">
                                Самые востребованные модели недели. Нажмите на карточку, чтобы прочитать комментарии покупателей.
                            </p>
                        </div>
                        <Link to="/catalog" className="btn btn-ghost">
                            Смотреть все ({products.length}) →
                        </Link>
                    </div>

                    <div className="grid-4">
                        {featured.map((phone, idx) => (
                            <article
                                key={phone.id}
                                className="glass-card phone-card stagger-item"
                                style={{ animationDelay: `${idx * 0.08}s` }}
                            >
                                <div className="phone-img-box" onClick={() => openProductModal(phone.id)}>
                                    <img src={phone.image} alt={phone.name} />
                                    {phone.badge && <span className="phone-badge">{phone.badge}</span>}
                                </div>

                                <div>
                                    <div style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600 }}>{phone.brand}</div>
                                    <h3 style={{ margin: '4px 0', fontSize: '1.05rem', cursor: 'pointer' }} onClick={() => openProductModal(phone.id)}>
                                        {phone.name}
                                    </h3>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                    <div>
                                        <span className="gradient-text" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                                            ${Number(phone.price).toLocaleString()}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-ghost"
                                        style={{ padding: '6px 10px', fontSize: '0.82rem' }}
                                        onClick={() => openProductModal(phone.id)}
                                    >
                                        💬 {phone.comments?.length || 0}
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    style={{ width: '100%' }}
                                    onClick={() => addToCart(phone)}
                                >
                                    Добавить в корзину
                                </button>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="section-block" style={{ paddingTop: 20 }}>
                <div className="container">
                    <h2 className="section-title">Почему выбирают <span className="gradient-text">telefomagazin</span></h2>
                    <p className="section-subtitle" style={{ marginBottom: 30 }}>
                        Продуманный сервис на каждом шаге — от подбора модели до постгарантийной поддержки.
                    </p>

                    <div className="grid-4">
                        {ADVANTAGES.map((adv, idx) => (
                            <div
                                key={adv.title}
                                className="glass-card stagger-item"
                                style={{ padding: 24, animationDelay: `${idx * 0.08}s` }}
                            >
                                <div style={{ fontSize: '2rem', marginBottom: 12 }}>{adv.icon}</div>
                                <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>{adv.title}</h3>
                                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>{adv.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {allComments.length > 0 && (
                <section className="section-block" style={{ paddingTop: 10 }}>
                    <div className="container">
                        <h2 className="section-title">Свежие <span className="gradient-text">комментарии</span></h2>
                        <p className="section-subtitle" style={{ marginBottom: 28 }}>
                            Реальные отзывы покупателей прямо из карточек товаров.
                        </p>
                        <div className="grid-3">
                            {allComments.map((item) => (
                                <div
                                    key={item.id}
                                    className="glass-card"
                                    style={{ padding: 22, cursor: 'pointer' }}
                                    onClick={() => openProductModal(item.phoneId)}
                                >
                                    <div style={{ color: '#fbbf24', marginBottom: 8 }}>{'★'.repeat(item.rating || 5)}</div>
                                    <p style={{ margin: '0 0 14px', color: '#e2e8f0', fontSize: '0.95rem' }}>
                                        «{item.text}»
                                    </p>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                                        <strong>{item.author}</strong>
                                        <span style={{ color: '#22d3ee' }}>{item.phoneName}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    )
}