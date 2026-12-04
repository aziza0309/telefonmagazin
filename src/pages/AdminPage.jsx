import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/storeContextCore'

const EMPTY_FORM = {
  name: '',
  brand: 'Apple',
  price: '',
  oldPrice: '',
  badge: 'В наличии',
  image: '',
  storage: '256 GB',
  ram: '8 GB',
  display: '6.7" AMOLED 120Hz',
  camera: '50 Мп Pro',
  battery: '5000 мАч',
  description: '',
  initialComment: '',
}

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=70'

export function AdminPage() {
  const {
    products,
    isAdmin,
    apiMode,
    openLoginModal,
    logout,
    addProduct,
    updateProduct,
    deleteProduct,
    addComment,
    deleteComment,
  } = useStore()

  const [section, setSection] = useState('inventory')
  const [darkTheme, setDarkTheme] = useState(false)
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('Все')
  const [sortOrder, setSortOrder] = useState('newest')

  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const [inlinePriceId, setInlinePriceId] = useState(null)
  const [inlinePriceValue, setInlinePriceValue] = useState('')
  const [expandedCommentsId, setExpandedCommentsId] = useState(null)
  const [rowCommentText, setRowCommentText] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const [commentFilterPhone, setCommentFilterPhone] = useState('all')
  const [hubCommentPhoneId, setHubCommentPhoneId] = useState(products[0]?.id || '')
  const [hubCommentText, setHubCommentText] = useState('')

  const brands = useMemo(
    () => ['Все', ...Array.from(new Set(products.map((p) => p.brand).filter(Boolean)))],
    [products]
  )

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = products.filter((p) => {
      const okBrand = brandFilter === 'Все' || p.brand === brandFilter
      const okSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q)
      return okBrand && okSearch
    })

    if (sortOrder === 'price-asc') {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price))
    }
    if (sortOrder === 'price-desc') {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price))
    }
    return list
  }, [products, search, brandFilter, sortOrder])

  const allComments = useMemo(
    () =>
      products.flatMap((p) =>
        (p.comments || []).map((c) => ({
          ...c,
          productId: p.id,
          productName: p.name,
          productImage: p.image,
        }))
      ),
    [products]
  )

  const brandBreakdown = useMemo(() => {
    const counts = {}
    products.forEach((p) => {
      const key = p.brand || 'Другое'
      counts[key] = (counts[key] || 0) + 1
    })
    const max = Math.max(1, ...Object.values(counts))
    return Object.entries(counts)
      .map(([brand, count]) => ({
        brand,
        count,
        width: Math.round((count / max) * 100),
      }))
      .sort((a, b) => b.count - a.count)
  }, [products])

  if (!isAdmin) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: 24,
          background: '#f1f5f9',
          color: '#0f172a',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 440,
            background: '#ffffff',
            borderRadius: 20,
            padding: 36,
            border: '1px solid #e2e8f0',
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.08)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2.6rem', marginBottom: 12 }}>🔐</div>
          <h1 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#0f172a' }}>
            telefomagazin Studio
          </h1>
          <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '0.95rem' }}>
            Для входа в панель управления авторизуйтесь через модальное окно.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              onClick={openLoginModal}
              style={{
                padding: '12px 20px',
                borderRadius: 12,
                border: 'none',
                background: '#0f172a',
                color: '#fff',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.95rem',
              }}
            >
              Войти в админ-панель
            </button>
            <Link
              to="/"
              style={{
                padding: '11px 20px',
                borderRadius: 12,
                border: '1px solid #cbd5e1',
                color: '#334155',
                fontWeight: 600,
                fontSize: '0.92rem',
              }}
            >
              ← Вернуться в магазин
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const totalValue = products.reduce((sum, p) => sum + Number(p.price || 0), 0)
  const avgPrice = products.length ? Math.round(totalValue / products.length) : 0

  const openNewModal = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setEditorOpen(true)
  }

  const openEditModal = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name || '',
      brand: product.brand || 'Apple',
      price: String(product.price ?? ''),
      oldPrice: String(product.oldPrice ?? ''),
      badge: product.badge || '',
      image: product.image || '',
      storage: product.storage || '256 GB',
      ram: product.ram || '8 GB',
      display: product.display || '',
      camera: product.camera || '',
      battery: product.battery || '',
      description: product.description || '',
      initialComment: '',
    })
    setEditorOpen(true)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmitForm = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.price) return

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim() || 'Smartphone',
      price: Number(form.price),
      oldPrice: Number(form.oldPrice) || 0,
      badge: form.badge.trim(),
      image: form.image.trim() || FALLBACK_IMG,
      storage: form.storage.trim(),
      ram: form.ram.trim(),
      display: form.display.trim(),
      camera: form.camera.trim(),
      battery: form.battery.trim(),
      description: form.description.trim(),
    }

    if (editingId) {
      await updateProduct(editingId, payload)
    } else {
      const comments = form.initialComment.trim()
        ? [
            {
              id: `c-${Date.now()}`,
              author: 'salom',
              rating: 5,
              date: new Date().toISOString().slice(0, 10),
              text: form.initialComment.trim(),
            },
          ]
        : []
      await addProduct({ ...payload, comments })
    }

    setEditorOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  const saveInlinePrice = async (id) => {
    const numeric = Number(inlinePriceValue)
    if (numeric > 0) {
      await updateProduct(id, { price: numeric })
    }
    setInlinePriceId(null)
  }

  const submitRowComment = async (productId) => {
    if (!rowCommentText.trim()) return
    await addComment(productId, {
      author: 'salom (Админ)',
      rating: 5,
      text: rowCommentText.trim(),
    })
    setRowCommentText('')
  }

  const submitHubComment = async (e) => {
    e.preventDefault()
    const targetId = hubCommentPhoneId || products[0]?.id
    if (!targetId || !hubCommentText.trim()) return
    await addComment(targetId, {
      author: 'salom (Админ)',
      rating: 5,
      text: hubCommentText.trim(),
    })
    setHubCommentText('')
  }

  const visibleHubComments =
    commentFilterPhone === 'all'
      ? allComments
      : allComments.filter((c) => c.productId === commentFilterPhone)

  return (
    <div className={`studio-root ${darkTheme ? 'studio-dark' : ''}`}>
      <style>{`
        .studio-root {
          --st-bg: #f3f5f9;
          --st-surface: #ffffff;
          --st-surface-alt: #f8fafc;
          --st-border: #e2e8f0;
          --st-text: #0f172a;
          --st-muted: #64748b;
          --st-primary: #2563eb;
          --st-primary-soft: #eff6ff;
          --st-emerald: #059669;
          --st-danger: #dc2626;
          min-height: 100vh;
          background: var(--st-bg);
          color: var(--st-text);
          transition: background 0.25s ease, color 0.25s ease;
        }

        .studio-root.studio-dark {
          --st-bg: #0e1116;
          --st-surface: #161b22;
          --st-surface-alt: #1c222b;
          --st-border: #2a323d;
          --st-text: #f1f5f9;
          --st-muted: #94a3b8;
          --st-primary: #3b82f6;
          --st-primary-soft: rgba(59, 130, 246, 0.16);
          --st-emerald: #10b981;
          --st-danger: #f43f5e;
        }

        .studio-topbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: var(--st-surface);
          border-bottom: 1px solid var(--st-border);
        }

        .studio-topbar-inner {
          max-width: 1320px;
          margin: 0 auto;
          padding: 12px 24px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
        }

        .studio-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 800;
          font-size: 1.08rem;
          color: var(--st-text);
        }

        .studio-tag {
          padding: 3px 9px;
          border-radius: 6px;
          background: var(--st-text);
          color: var(--st-surface);
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.06em;
        }

        .studio-seg {
          display: inline-flex;
          padding: 4px;
          border-radius: 10px;
          background: var(--st-bg);
          border: 1px solid var(--st-border);
          gap: 4px;
        }

        .studio-seg-btn {
          padding: 8px 14px;
          border-radius: 7px;
          border: none;
          background: transparent;
          color: var(--st-muted);
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .studio-seg-btn.active {
          background: var(--st-surface);
          color: var(--st-text);
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
        }

        .studio-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 15px;
          border-radius: 9px;
          border: 1px solid var(--st-border);
          background: var(--st-surface);
          color: var(--st-text);
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
          transition: transform 0.18s ease, background 0.2s ease, border-color 0.2s ease;
        }

        .studio-btn:hover {
          background: var(--st-surface-alt);
          transform: translateY(-1px);
        }

        .studio-btn-primary {
          background: var(--st-primary);
          border-color: var(--st-primary);
          color: #ffffff;
        }

        .studio-btn-primary:hover {
          background: #1d4ed8;
        }

        .studio-btn-danger {
          color: var(--st-danger);
          border-color: rgba(220, 38, 38, 0.25);
        }

        .studio-btn-danger:hover {
          background: rgba(220, 38, 38, 0.08);
        }

        .studio-main {
          max-width: 1320px;
          margin: 0 auto;
          padding: 26px 24px 64px;
        }

        .studio-kpis {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 22px;
        }

        .studio-card {
          background: var(--st-surface);
          border: 1px solid var(--st-border);
          border-radius: 14px;
          padding: 18px 20px;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }

        .studio-input {
          width: 100%;
          padding: 10px 13px;
          border-radius: 9px;
          border: 1px solid var(--st-border);
          background: var(--st-surface-alt);
          color: var(--st-text);
          font-size: 0.92rem;
          outline: none;
        }

        .studio-input:focus {
          border-color: var(--st-primary);
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
        }

        .studio-list-row {
          display: grid;
          grid-template-columns: 74px 1.6fr 1fr 140px auto;
          gap: 18px;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid var(--st-border);
          transition: background 0.18s ease;
        }

        .studio-list-row:hover {
          background: var(--st-surface-alt);
        }

        .studio-list-row:last-child {
          border-bottom: none;
        }

        .studio-thumb {
          width: 74px;
          height: 74px;
          border-radius: 10px;
          object-fit: cover;
          border: 1px solid var(--st-border);
          background: var(--st-bg);
        }

        .studio-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.76rem;
          font-weight: 700;
          background: var(--st-primary-soft);
          color: var(--st-primary);
        }

        .studio-modal-bg {
          position: fixed;
          inset: 0;
          z-index: 2000;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
          display: grid;
          place-items: center;
          padding: 20px;
        }

        .studio-modal {
          width: 100%;
          max-width: 620px;
          max-height: 90vh;
          overflow-y: auto;
          background: var(--st-surface);
          color: var(--st-text);
          border: 1px solid var(--st-border);
          border-radius: 18px;
          padding: 26px;
          box-shadow: 0 30px 70px rgba(15, 23, 42, 0.25);
          animation: modalPop 0.28s var(--ease-spring) both;
        }

        @media (max-width: 980px) {
          .studio-kpis {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .studio-list-row {
            grid-template-columns: 64px 1fr;
            gap: 12px;
          }
        }

        @media (max-width: 560px) {
          .studio-kpis {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header className="studio-topbar">
        <div className="studio-topbar-inner">
          <div className="studio-brand">
            <span>📱 telefomagazin</span>
            <span className="studio-tag">ADMIN STUDIO</span>
            <span
              style={{
                fontSize: '0.78rem',
                color: 'var(--st-emerald)',
                fontWeight: 700,
                marginLeft: 6,
              }}
            >
              ● {apiMode === 'localhost' ? 'localhost' : 'local'}
            </span>
          </div>

          <div className="studio-seg">
            <button
              type="button"
              className={`studio-seg-btn ${section === 'inventory' ? 'active' : ''}`}
              onClick={() => setSection('inventory')}
            >
              📦 Товары ({products.length})
            </button>
            <button
              type="button"
              className={`studio-seg-btn ${section === 'comments' ? 'active' : ''}`}
              onClick={() => setSection('comments')}
            >
              💬 Комментарии ({allComments.length})
            </button>
            <button
              type="button"
              className={`studio-seg-btn ${section === 'stats' ? 'active' : ''}`}
              onClick={() => setSection('stats')}
            >
              📈 Аналитика
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="studio-btn"
              onClick={() => setDarkTheme((prev) => !prev)}
              title="Переключить тему админки"
            >
              {darkTheme ? '☀️ Светлая' : '🌙 Тёмная'}
            </button>
            <Link to="/" className="studio-btn">
              🏪 В магазин
            </Link>
            <button type="button" className="studio-btn studio-btn-primary" onClick={openNewModal}>
              + Добавить товар
            </button>
            <button type="button" className="studio-btn studio-btn-danger" onClick={logout}>
              Выйти (salom)
            </button>
          </div>
        </div>
      </header>

      <main className="studio-main">
        <div className="studio-kpis">
          <div className="studio-card">
            <div style={{ color: 'var(--st-muted)', fontSize: '0.82rem', fontWeight: 600 }}>
              Всего смартфонов
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: 4 }}>
              {products.length}
            </div>
          </div>

          <div className="studio-card">
            <div style={{ color: 'var(--st-muted)', fontSize: '0.82rem', fontWeight: 600 }}>
              Стоимость каталога
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: 4, color: 'var(--st-primary)' }}>
              ${totalValue.toLocaleString()}
            </div>
          </div>

          <div className="studio-card">
            <div style={{ color: 'var(--st-muted)', fontSize: '0.82rem', fontWeight: 600 }}>
              Средняя цена
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: 4, color: 'var(--st-emerald)' }}>
              ${avgPrice.toLocaleString()}
            </div>
          </div>

          <div className="studio-card">
            <div style={{ color: 'var(--st-muted)', fontSize: '0.82rem', fontWeight: 600 }}>
              Комментарии покупателей
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: 4 }}>
              {allComments.length}
            </div>
          </div>
        </div>

        {section === 'inventory' && (
          <div className="page-motion">
            <div
              className="studio-card"
              style={{
                marginBottom: 16,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, flex: 1 }}>
                <input
                  className="studio-input"
                  style={{ maxWidth: 310 }}
                  type="text"
                  placeholder="🔍 Найти по названию или бренду..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="studio-input"
                  style={{ maxWidth: 180 }}
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                >
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      Бренд: {b}
                    </option>
                  ))}
                </select>
                <select
                  className="studio-input"
                  style={{ maxWidth: 200 }}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="newest">Сначала новые</option>
                  <option value="price-asc">Цена: по возрастанию</option>
                  <option value="price-desc">Цена: по убыванию</option>
                </select>
              </div>

              <button type="button" className="studio-btn studio-btn-primary" onClick={openNewModal}>
                ➕ Добавить смартфон
              </button>
            </div>

            <div className="studio-card" style={{ padding: 0, overflow: 'hidden' }}>
              {filteredProducts.length === 0 ? (
                <div style={{ padding: 48, textAlign: 'center', color: 'var(--st-muted)' }}>
                  Товары не найдены. Нажмите «+ Добавить товар», чтобы создать карточку.
                </div>
              ) : (
                filteredProducts.map((p) => {
                  const isExpanded = expandedCommentsId === p.id
                  return (
                    <div key={p.id}>
                      <div className="studio-list-row">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="studio-thumb"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMG
                          }}
                        />

                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                            <strong style={{ fontSize: '1.03rem' }}>{p.name}</strong>
                            <span className="studio-chip">{p.brand}</span>
                            {p.badge && (
                              <span
                                style={{
                                  fontSize: '0.75rem',
                                  padding: '3px 8px',
                                  borderRadius: 6,
                                  background: 'var(--st-bg)',
                                  border: '1px solid var(--st-border)',
                                  color: 'var(--st-muted)',
                                }}
                              >
                                {p.badge}
                              </span>
                            )}
                          </div>
                          <div style={{ color: 'var(--st-muted)', fontSize: '0.86rem' }}>
                            {p.storage || '256 GB'} • {p.ram || '8 GB'} • {p.description?.slice(0, 75)}
                            {(p.description?.length || 0) > 75 ? '…' : ''}
                          </div>
                        </div>

                        <div>
                          {inlinePriceId === p.id ? (
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <input
                                className="studio-input"
                                type="number"
                                style={{ width: 95, padding: '6px 8px' }}
                                value={inlinePriceValue}
                                onChange={(e) => setInlinePriceValue(e.target.value)}
                                autoFocus
                              />
                              <button
                                type="button"
                                className="studio-btn studio-btn-primary"
                                style={{ padding: '6px 10px' }}
                                onClick={() => saveInlinePrice(p.id)}
                              >
                                ✓
                              </button>
                            </div>
                          ) : (
                            <div
                              onClick={() => {
                                setInlinePriceId(p.id)
                                setInlinePriceValue(String(p.price))
                              }}
                              title="Нажмите, чтобы быстро изменить цену"
                              style={{ cursor: 'pointer' }}
                            >
                              <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--st-primary)' }}>
                                ${Number(p.price).toLocaleString()}
                              </div>
                              {Number(p.oldPrice) > Number(p.price) && (
                                <div style={{ fontSize: '0.8rem', color: 'var(--st-muted)', textDecoration: 'line-through' }}>
                                  ${Number(p.oldPrice).toLocaleString()}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div>
                          <button
                            type="button"
                            className="studio-btn"
                            style={{ width: '100%' }}
                            onClick={() =>
                              setExpandedCommentsId(isExpanded ? null : p.id)
                            }
                          >
                            💬 {p.comments?.length || 0} комм.
                          </button>
                        </div>

                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="studio-btn"
                            onClick={() => openEditModal(p)}
                          >
                            ✏️ Редактировать
                          </button>
                          {confirmDeleteId === p.id ? (
                            <button
                              type="button"
                              className="studio-btn"
                              style={{ background: 'var(--st-danger)', color: '#fff', borderColor: 'var(--st-danger)' }}
                              onClick={() => {
                                deleteProduct(p.id)
                                setConfirmDeleteId(null)
                              }}
                            >
                              Подтвердить
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="studio-btn studio-btn-danger"
                              onClick={() => setConfirmDeleteId(p.id)}
                            >
                              Удалить
                            </button>
                          )}
                        </div>
                      </div>

                      {isExpanded && (
                        <div
                          style={{
                            padding: '16px 24px 20px',
                            background: 'var(--st-surface-alt)',
                            borderBottom: '1px solid var(--st-border)',
                          }}
                        >
                          <div style={{ fontWeight: 700, marginBottom: 10, fontSize: '0.92rem' }}>
                            Комментарии для {p.name}:
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                            {(p.comments || []).length === 0 ? (
                              <span style={{ color: 'var(--st-muted)', fontSize: '0.88rem' }}>
                                Пока нет комментариев.
                              </span>
                            ) : (
                              p.comments.map((c) => (
                                <div
                                  key={c.id}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: 12,
                                    padding: '10px 14px',
                                    borderRadius: 10,
                                    background: 'var(--st-surface)',
                                    border: '1px solid var(--st-border)',
                                  }}
                                >
                                  <div style={{ fontSize: '0.9rem' }}>
                                    <strong>{c.author}:</strong> {c.text}
                                  </div>
                                  <button
                                    type="button"
                                    className="studio-btn studio-btn-danger"
                                    style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                                    onClick={() => deleteComment(p.id, c.id)}
                                  >
                                    Удалить
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: 10 }}>
                            <input
                              className="studio-input"
                              type="text"
                              placeholder="Добавить комментарий..."
                              value={rowCommentText}
                              onChange={(e) => setRowCommentText(e.target.value)}
                            />
                            <button
                              type="button"
                              className="studio-btn studio-btn-primary"
                              onClick={() => submitRowComment(p.id)}
                            >
                              Отправить
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {section === 'comments' && (
          <div className="page-motion" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <form
              onSubmit={submitHubComment}
              className="studio-card"
              style={{ display: 'grid', gridTemplateColumns: '250px 1fr auto', gap: 12 }}
            >
              <select
                className="studio-input"
                value={hubCommentPhoneId || products[0]?.id || ''}
                onChange={(e) => setHubCommentPhoneId(e.target.value)}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <input
                className="studio-input"
                type="text"
                placeholder="Написать комментарий администратора..."
                value={hubCommentText}
                onChange={(e) => setHubCommentText(e.target.value)}
                required
              />
              <button type="submit" className="studio-btn studio-btn-primary">
                Опубликовать
              </button>
            </form>

            <div className="studio-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
                  Модерация комментариев ({visibleHubComments.length})
                </h2>
                <select
                  className="studio-input"
                  style={{ maxWidth: 260 }}
                  value={commentFilterPhone}
                  onChange={(e) => setCommentFilterPhone(e.target.value)}
                >
                  <option value="all">Все модели</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {visibleHubComments.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 14,
                      padding: 14,
                      borderRadius: 12,
                      background: 'var(--st-surface-alt)',
                      border: '1px solid var(--st-border)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.84rem', marginBottom: 4 }}>
                        <strong>{c.author}</strong>{' '}
                        <span style={{ color: 'var(--st-muted)' }}>• {c.productName} • {c.date}</span>
                      </div>
                      <div style={{ fontSize: '0.94rem' }}>{c.text}</div>
                    </div>
                    <button
                      type="button"
                      className="studio-btn studio-btn-danger"
                      onClick={() => deleteComment(c.productId, c.id)}
                    >
                      Удалить
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'stats' && (
          <div className="page-motion grid-2">
            <div className="studio-card">
              <h2 style={{ margin: '0 0 18px', fontSize: '1.15rem' }}>Количество моделей по брендам</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {brandBreakdown.map((item) => (
                  <div key={item.brand}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 6 }}>
                      <strong>{item.brand}</strong>
                      <span style={{ color: 'var(--st-muted)' }}>{item.count} шт.</span>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: 'var(--st-bg)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${item.width}%`,
                          height: '100%',
                          background: 'var(--st-primary)',
                          borderRadius: 999,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="studio-card">
              <h2 style={{ margin: '0 0 18px', fontSize: '1.15rem' }}>Топ самых дорогих флагманов</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[...products]
                  .sort((a, b) => Number(b.price) - Number(a.price))
                  .slice(0, 5)
                  .map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: 10,
                        borderRadius: 10,
                        background: 'var(--st-surface-alt)',
                        border: '1px solid var(--st-border)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img
                          src={p.image}
                          alt={p.name}
                          style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMG
                          }}
                        />
                        <span style={{ fontWeight: 600 }}>{p.name}</span>
                      </div>
                      <strong style={{ color: 'var(--st-primary)' }}>
                        ${Number(p.price).toLocaleString()}
                      </strong>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {editorOpen && (
        <div className="studio-modal-bg" onClick={() => setEditorOpen(false)}>
          <div className="studio-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ margin: 0, fontSize: '1.3rem' }}>
                {editingId ? 'Редактировать смартфон' : 'Добавить новый смартфон'}
              </h2>
              <button type="button" className="studio-btn" onClick={() => setEditorOpen(false)}>
                ✕
              </button>
            </div>

            <div
              style={{
                height: 170,
                borderRadius: 12,
                border: '1px dashed var(--st-border)',
                background: 'var(--st-surface-alt)',
                overflow: 'hidden',
                display: 'grid',
                placeItems: 'center',
                marginBottom: 14,
              }}
            >
              {form.image ? (
                <img src={form.image} alt="Превью" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ color: 'var(--st-muted)', fontSize: '0.88rem' }}>
                  Предпросмотр фото товара
                </span>
              )}
            </div>

            <form onSubmit={handleSubmitForm} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="studio-input"
                type="text"
                placeholder="Название модели *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />

              <div className="grid-2" style={{ gap: 10 }}>
                <input
                  className="studio-input"
                  type="text"
                  placeholder="Бренд (Apple, Samsung...)"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                />
                <input
                  className="studio-input"
                  type="text"
                  placeholder="Статус / бейдж"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                />
              </div>

              <div className="grid-2" style={{ gap: 10 }}>
                <input
                  className="studio-input"
                  type="number"
                  min="1"
                  placeholder="Цена ($) *"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
                <input
                  className="studio-input"
                  type="number"
                  min="0"
                  placeholder="Старая цена ($)"
                  value={form.oldPrice}
                  onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                />
              </div>

              <input
                className="studio-input"
                type="text"
                placeholder="URL изображения (https://...)"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />

              <label className="studio-btn" style={{ width: '100%' }}>
                🖼️ Загрузить изображение с компьютера
                <input type="file" accept="image/*" hidden onChange={handleFileUpload} />
              </label>

              <div className="grid-2" style={{ gap: 10 }}>
                <input
                  className="studio-input"
                  type="text"
                  placeholder="Память (256 GB)"
                  value={form.storage}
                  onChange={(e) => setForm({ ...form, storage: e.target.value })}
                />
                <input
                  className="studio-input"
                  type="text"
                  placeholder="ОЗУ (8 GB)"
                  value={form.ram}
                  onChange={(e) => setForm({ ...form, ram: e.target.value })}
                />
              </div>

              <textarea
                className="studio-input"
                rows={3}
                placeholder="Описание и характеристики..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />

              {!editingId && (
                <input
                  className="studio-input"
                  type="text"
                  placeholder="Стартовый комментарий (необязательно)"
                  value={form.initialComment}
                  onChange={(e) => setForm({ ...form, initialComment: e.target.value })}
                />
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="studio-btn" onClick={() => setEditorOpen(false)}>
                  Отмена
                </button>
                <button type="submit" className="studio-btn studio-btn-primary">
                  {editingId ? 'Сохранить изменения' : 'Добавить смартфон'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
