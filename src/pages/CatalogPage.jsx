import { useMemo, useState } from 'react'
import { useStore } from '../context/storeContextCore'

export function CatalogPage() {
    const { products, addToCart, openProductModal } = useStore()
    const [search, setSearch] = useState('')
    const [brand, setBrand] = useState('Все')
    const [sortBy, setSortBy] = useState('default')

    const brands = useMemo(() => {
        const unique = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)))
        return ['Все', ...unique]
    }, [products])

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()
        const list = products.filter((p) => {
            const matchBrand = brand === 'Все' || p.brand === brand
            const matchSearch =
                !query ||
                p.name.toLowerCase().includes(query) ||
                (p.brand || '').toLowerCase().includes(query) ||
                (p.description || '').toLowerCase().includes(query)
            return matchBrand && matchSearch
        })

        if (sortBy === 'price-asc') {
            return [...list].sort((a, b) => Number(a.price) - Number(b.price))
        }
        if (sortBy === 'price-desc') {
            return [...list].sort((a, b) => Number(b.price) - Number(a.price))
        }
        if (sortBy === 'comments') {
            return [...list].sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0))
        }
        return list
    }, [products, search, brand, sortBy])

    return (
        <div className="page-motion section-block">
            <style>{`
        .catalog-toolbar {
          padding: 20px;
          margin: 28px 0 30px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .toolbar-top {
          display: grid;
          grid-template-columns: 1.6fr 0.7fr;
          gap: 14px;
        }

        .brand-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .brand-chip {
          padding: 8px 16px;
          border-radius: 999px;
          border: 1px solid var(--border-subtle);
          background: rgba(255, 255, 255, 0.04);
          color: var(--text-muted);
          cursor: pointer;
          font-size: 0.88rem;
          font-weight: 600;
          transition: all 0.25s ease;
        }

        .brand-chip:hover {
          color: #fff;
          border-color: var(--border-glow);
        }

        .brand-chip.active {
          background: linear-gradient(135deg, var(--accent), var(--accent-2));
          color: #fff;
          border-color: transparent;
          box-shadow: 0 8px 22px rgba(99, 102, 241, 0.45);
        }

        .catalog-card {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .catalog-card:hover {
          transform: translateY(-7px);
        }

        .catalog-img-wrap {
          position: relative;
          height: 230px;
          border-radius: 16px;
          overflow: hidden;
          cursor: pointer;
          background: #0b1024;
        }

        .catalog-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s var(--ease-spring);
        }

        .catalog-card:hover .catalog-img-wrap img {
          transform: scale(1.07);
        }

        .comment-preview {
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.035);
          border: 1px solid rgba(148, 163, 184, 0.12);
          font-size: 0.83rem;
          color: #cbd5e1;
        }

        @media (max-width: 720px) {
          .toolbar-top {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

            <div className="container">
                <span className="badge-pill" style={{ marginBottom: 12 }}>
                    📱 Официальный каталог
                </span>
                <h1 className="section-title">
                    Все смартфоны <span className="gradient-text">telefomagazin</span>
                </h1>
                <p className="section-subtitle">
                    Найдено моделей: {filtered.length}. Все товары синхронизируются с панелью администратора.
                </p>

                <div className="glass-card catalog-toolbar">
                    <div className="toolbar-top">
                        <input
                            className="field-input"
                            type="text"
                            placeholder="🔍 Поиск по названию, бренду или описанию..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select
                            className="field-input"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="default">Сортировка: По умолчанию</option>
                            <option value="price-asc">Сначала дешевле</option>
                            <option value="price-desc">Сначала дороже</option>
                            <option value="comments">Больше комментариев</option>
                        </select>
                    </div>

                    <div className="brand-chips">
                        {brands.map((item) => (
                            <button
                                key={item}
                                type="button"
                                className={`brand-chip ${brand === item ? 'active' : ''}`}
                                onClick={() => setBrand(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>🔎</div>
                        <h3 style={{ margin: '0 0 8px' }}>Ничего не найдено</h3>
                        <p style={{ color: 'var(--text-muted)', margin: '0 0 18px' }}>
                            Попробуйте изменить поисковый запрос или выбрать другой бренд.
                        </p>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => {
                                setSearch('')
                                setBrand('Все')
                            }}
                        >
                            Сбросить фильтры
                        </button>
                    </div>
                ) : (
                    <div className="grid-3">
                        {filtered.map((phone, idx) => {
                            const firstComment = phone.comments?.[0]
                            return (
                                <article
                                    key={phone.id}
                                    className="glass-card catalog-card stagger-item"
                                    style={{ animationDelay: `${Math.min(idx, 8) * 0.06}s` }}
                                >
                                    <div className="catalog-img-wrap" onClick={() => openProductModal(phone.id)}>
                                        <img
                                            src={phone.image}
                                            alt={phone.name}
                                            onError={(e) => {
                                                e.currentTarget.src =
                                                    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80'
                                            }}
                                        />
                                        {phone.badge && (
                                            <span
                                                className="badge-pill"
                                                style={{
                                                    position: 'absolute',
                                                    top: 10,
                                                    left: 10,
                                                    background: 'rgba(6, 8, 19, 0.82)',
                                                }}
                                            >
                                                {phone.badge}
                                            </span>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ color: '#22d3ee', fontSize: '0.82rem', fontWeight: 700 }}>
                                            {phone.brand} • {phone.storage || '256 GB'}
                                        </span>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                                            💬 {phone.comments?.length || 0} отз.
                                        </span>
                                    </div>

                                    <h3
                                        style={{ margin: 0, fontSize: '1.18rem', cursor: 'pointer' }}
                                        onClick={() => openProductModal(phone.id)}
                                    >
                                        {phone.name}
                                    </h3>

                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                        {phone.description}
                                    </p>

                                    {firstComment && (
                                        <div className="comment-preview">
                                            <strong style={{ color: '#fff' }}>{firstComment.author}:</strong>{' '}
                                            «{firstComment.text}»
                                        </div>
                                    )}

                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 'auto', paddingTop: 6 }}>
                                        <span className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                                            ${Number(phone.price).toLocaleString()}
                                        </span>
                                        {Number(phone.oldPrice) > Number(phone.price) && (
                                            <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.92rem' }}>
                                                ${Number(phone.oldPrice).toLocaleString()}
                                            </span>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', gap: 10 }}>
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            style={{ flex: 1 }}
                                            onClick={() => addToCart(phone)}
                                        >
                                            🛒 В корзину
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-ghost"
                                            onClick={() => openProductModal(phone.id)}
                                        >
                                            Комментарии
                                        </button>
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}