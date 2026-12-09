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

const FALLBACK_IMG = '/images/phone-1.jpg'

function formatPrice(value) {
  return `$${Number(value || 0).toLocaleString('ru-RU')}`
}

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

  const [section, setSection] = useState('overview')
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('Все бренды')
  const [sortOrder, setSortOrder] = useState('newest')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [commentText, setCommentText] = useState('')
  const [commentProductId, setCommentProductId] = useState(products[0]?.id || '')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const brands = useMemo(
    () => ['Все бренды', ...Array.from(new Set(products.map((product) => product.brand).filter(Boolean)))],
    [products]
  )

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = products.filter((product) => {
      const matchesBrand = brandFilter === 'Все бренды' || product.brand === brandFilter
      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        product.brand?.toLowerCase().includes(query)
      return matchesBrand && matchesSearch
    })

    if (sortOrder === 'price-asc') return [...list].sort((a, b) => Number(a.price) - Number(b.price))
    if (sortOrder === 'price-desc') return [...list].sort((a, b) => Number(b.price) - Number(a.price))
    return list
  }, [products, search, brandFilter, sortOrder])

  const allComments = useMemo(
    () =>
      products.flatMap((product) =>
        (product.comments || []).map((comment) => ({
          ...comment,
          productId: product.id,
          productName: product.name,
        }))
      ),
    [products]
  )

  const totalValue = products.reduce((sum, product) => sum + Number(product.price || 0), 0)
  const averagePrice = products.length ? Math.round(totalValue / products.length) : 0
  const recentProducts = [...products].slice(0, 4)
  const brandBreakdown = useMemo(() => {
    const counts = products.reduce((result, product) => {
      const brand = product.brand || 'Без бренда'
      result[brand] = (result[brand] || 0) + 1
      return result
    }, {})
    const largestGroup = Math.max(1, ...Object.values(counts))
    return Object.entries(counts)
      .map(([brand, count]) => ({ brand, count, width: Math.round((count / largestGroup) * 100) }))
      .sort((a, b) => b.count - a.count)
  }, [products])
  const priceBands = [
    { label: 'До $500', count: products.filter((product) => Number(product.price) < 500).length },
    { label: '$500–$999', count: products.filter((product) => Number(product.price) >= 500 && Number(product.price) < 1000).length },
    { label: '$1 000 и выше', count: products.filter((product) => Number(product.price) >= 1000).length },
  ]
  const topPricedProducts = [...products]
    .sort((a, b) => Number(b.price) - Number(a.price))
    .slice(0, 5)
  const pageTitles = {
    overview: 'Обзор',
    catalog: 'Каталог товаров',
    comments: 'Отзывы покупателей',
    analytics: 'Аналитика',
  }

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

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((previous) => ({ ...previous, image: reader.result }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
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
        ? [{
            id: `c-${Date.now()}`,
            author: 'Администратор',
            rating: 5,
            date: new Date().toISOString().slice(0, 10),
            text: form.initialComment.trim(),
          }]
        : []
      await addProduct({ ...payload, comments })
    }
    setEditorOpen(false)
  }

  const setPage = (nextSection) => {
    setSection(nextSection)
    setSearch('')
  }

  if (!isAdmin) {
    return (
      <div className="tb-auth">
        <style>{adminStyles}</style>
        <div className="tb-auth-card">
          <div className="tb-logo">t<span>.</span></div>
          <p className="tb-kicker">TELEFOMAGAZINB / CONTROL DESK</p>
          <h1>Панель управления магазином</h1>
          <p className="tb-auth-copy">Войдите в аккаунт администратора, чтобы управлять каталогом и отзывами.</p>
          <button type="button" className="tb-button tb-button-primary" onClick={openLoginModal}>Войти в панель</button>
          <Link className="tb-auth-link" to="/">Вернуться в магазин</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="tb-admin">
      <style>{adminStyles}</style>

      <aside className="tb-sidebar">
        <Link className="tb-wordmark" to="/">
          <span className="tb-logo">t<span>.</span></span>
          <span><strong>telefomagazinb</strong><small>ADMIN WORKSPACE</small></span>
        </Link>

        <div className="tb-nav-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="tb-nav" aria-label="Разделы панели">
          <button type="button" className={section === 'overview' ? 'active' : ''} onClick={() => setPage('overview')}>
            <span className="tb-nav-icon">01</span>Обзор
          </button>
          <button type="button" className={section === 'catalog' ? 'active' : ''} onClick={() => setPage('catalog')}>
            <span className="tb-nav-icon">02</span>Каталог <span className="tb-nav-count">{products.length}</span>
          </button>
          <button type="button" className={section === 'comments' ? 'active' : ''} onClick={() => setPage('comments')}>
            <span className="tb-nav-icon">03</span>Отзывы <span className="tb-nav-count">{allComments.length}</span>
          </button>
          <button type="button" className={section === 'analytics' ? 'active' : ''} onClick={() => setPage('analytics')}>
            <span className="tb-nav-icon">04</span>Аналитика
          </button>
        </nav>

        <div className="tb-sidebar-spacer" />
        <div className="tb-connection">
          <span className="tb-connection-dot" />
          <span><strong>Хранилище активно</strong><small>{apiMode === 'localhost' ? 'Синхронизация с сервером' : 'Локальное сохранение'}</small></span>
        </div>
        <Link className="tb-sidebar-link" to="/">← Открыть витрину</Link>
        <button type="button" className="tb-logout" onClick={logout}>Выйти из аккаунта</button>
      </aside>

      <main className="tb-workspace">
        <header className="tb-topbar">
          <div>
            <div className="tb-breadcrumb">TELEFOMAGAZINB <span>/</span> УПРАВЛЕНИЕ</div>
            <h1>{pageTitles[section]}</h1>
          </div>
          <div className="tb-topbar-actions">
            <label className="tb-global-search">
              <span>⌕</span>
              <input value={search} onChange={(event) => { setSearch(event.target.value); if (section !== 'catalog') setSection('catalog') }} placeholder="Найти товар..." />
            </label>
            <div className="tb-admin-avatar" title="Администратор">A</div>
          </div>
        </header>

        <div className="tb-content">
          {section === 'overview' && (
            <div className="tb-overview">
              <section className="tb-welcome">
                <div>
                  <p className="tb-kicker">ПАНЕЛЬ МАГАЗИНА</p>
                  <h2>Всё под контролем.</h2>
                  <p>Управляйте ассортиментом и держите каталог telefomagazinb в порядке.</p>
                </div>
                <button type="button" className="tb-button tb-button-primary" onClick={openNewModal}>
                  <span>＋</span> Добавить товар
                </button>
                <div className="tb-welcome-orbit" aria-hidden="true" />
              </section>

              <section className="tb-metrics" aria-label="Сводка магазина">
                <article className="tb-metric">
                  <span className="tb-metric-label">Товаров в каталоге</span>
                  <strong>{products.length}</strong>
                  <span className="tb-metric-note">активных позиций</span>
                  <span className="tb-metric-mark">P</span>
                </article>
                <article className="tb-metric">
                  <span className="tb-metric-label">Средняя стоимость</span>
                  <strong>{formatPrice(averagePrice)}</strong>
                  <span className="tb-metric-note">по текущему каталогу</span>
                  <span className="tb-metric-mark">$</span>
                </article>
                <article className="tb-metric">
                  <span className="tb-metric-label">Отзывы</span>
                  <strong>{allComments.length}</strong>
                  <span className="tb-metric-note">от покупателей</span>
                  <span className="tb-metric-mark">R</span>
                </article>
                <article className="tb-metric">
                  <span className="tb-metric-label">Сумма цен каталога</span>
                  <strong>{formatPrice(totalValue)}</strong>
                  <span className="tb-metric-note">без учёта наличия</span>
                  <span className="tb-metric-mark">Σ</span>
                </article>
              </section>

              <section className="tb-overview-grid">
                <div className="tb-panel tb-recent-panel">
                  <div className="tb-panel-heading">
                    <div><p className="tb-kicker">АССОРТИМЕНТ</p><h2>Последние товары</h2></div>
                    <button type="button" className="tb-text-button" onClick={() => setPage('catalog')}>Весь каталог <span>→</span></button>
                  </div>
                  {recentProducts.length ? (
                    <div className="tb-recent-list">
                      {recentProducts.map((product) => (
                        <article className="tb-recent-item" key={product.id}>
                          <img src={product.image || FALLBACK_IMG} alt="" onError={(event) => { event.currentTarget.src = FALLBACK_IMG }} />
                          <div className="tb-recent-info"><strong>{product.name}</strong><span>{product.brand || 'Без бренда'} · {product.storage || '—'}</span></div>
                          <strong className="tb-recent-price">{formatPrice(product.price)}</strong>
                          <button type="button" className="tb-edit-link" onClick={() => openEditModal(product)}>Изменить</button>
                        </article>
                      ))}
                    </div>
                  ) : <p className="tb-empty">Каталог пока пуст. Добавьте первый товар.</p>}
                </div>

                <div className="tb-side-panels">
                  <section className="tb-panel tb-shortcuts">
                    <p className="tb-kicker">БЫСТРЫЕ ДЕЙСТВИЯ</p>
                    <h2>Что нужно сделать?</h2>
                    <button type="button" onClick={openNewModal}><span className="tb-shortcut-icon">＋</span><span><strong>Новый товар</strong><small>Добавить смартфон в каталог</small></span><b>→</b></button>
                    <button type="button" onClick={() => setPage('comments')}><span className="tb-shortcut-icon">↗</span><span><strong>Проверить отзывы</strong><small>{allComments.length} отзывов в магазине</small></span><b>→</b></button>
                  </section>
                  <section className="tb-sync-card">
                    <div className="tb-sync-icon">✓</div>
                    <div><strong>Данные сохранены</strong><p>{apiMode === 'localhost' ? 'Изменения синхронизируются с сервером.' : 'Изменения сохраняются в этом браузере.'}</p></div>
                  </section>
                </div>
              </section>
            </div>
          )}

          {section === 'catalog' && (
            <section className="tb-catalog">
              <div className="tb-page-intro">
                <div><p className="tb-kicker">УПРАВЛЕНИЕ АССОРТИМЕНТОМ</p><h2>Каталог товаров</h2><p>Добавляйте модели, обновляйте цены и редактируйте карточки.</p></div>
                <button type="button" className="tb-button tb-button-primary" onClick={openNewModal}><span>＋</span> Добавить товар</button>
              </div>
              <div className="tb-filter-bar">
                <label className="tb-filter-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Название или бренд" /></label>
                <select value={brandFilter} onChange={(event) => setBrandFilter(event.target.value)}>{brands.map((brand) => <option key={brand}>{brand}</option>)}</select>
                <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                  <option value="newest">Сначала новые</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option>
                </select>
                <span className="tb-result-count">{filteredProducts.length} поз.</span>
              </div>
              <div className="tb-table-wrap">
                <table className="tb-product-table">
                  <thead><tr><th>ТОВАР</th><th>БРЕНД</th><th>ЦЕНА</th><th>ОТЗЫВЫ</th><th /></tr></thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td><div className="tb-table-product"><img src={product.image || FALLBACK_IMG} alt="" onError={(event) => { event.currentTarget.src = FALLBACK_IMG }} /><span><strong>{product.name}</strong><small>{product.storage || '—'} · {product.ram || '—'}</small></span></div></td>
                        <td><span className="tb-brand-pill">{product.brand || 'Другое'}</span></td>
                        <td><strong className="tb-table-price">{formatPrice(product.price)}</strong></td>
                        <td><span className="tb-review-count">{product.comments?.length || 0}</span></td>
                        <td><div className="tb-row-actions">
                          <button type="button" onClick={() => openEditModal(product)}>Изменить</button>
                          {confirmDeleteId === product.id
                            ? <button type="button" className="danger" onClick={() => { deleteProduct(product.id); setConfirmDeleteId(null) }}>Подтвердить</button>
                            : <button type="button" className="danger" onClick={() => setConfirmDeleteId(product.id)}>Удалить</button>}
                        </div></td>
                      </tr>
                    ))}
                    {!filteredProducts.length && <tr><td colSpan="5"><p className="tb-empty">Ничего не найдено. Измените фильтр или добавьте товар.</p></td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'comments' && (
            <section className="tb-comments">
              <div className="tb-page-intro">
                <div><p className="tb-kicker">ОБРАТНАЯ СВЯЗЬ</p><h2>Отзывы покупателей</h2><p>Читайте отзывы и отвечайте от имени магазина.</p></div>
              </div>
              <form className="tb-reply-form" onSubmit={async (event) => {
                event.preventDefault()
                if (!commentProductId || !commentText.trim()) return
                await addComment(commentProductId, { author: 'Администратор', rating: 5, text: commentText.trim() })
                setCommentText('')
              }}>
                <select value={commentProductId} onChange={(event) => setCommentProductId(event.target.value)}>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                </select>
                <input value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Написать ответ..." />
                <button type="submit" className="tb-button tb-button-primary">Опубликовать ответ</button>
              </form>
              <div className="tb-review-list">
                {allComments.map((comment) => (
                  <article className="tb-review" key={comment.id}>
                    <div className="tb-review-avatar">{comment.author?.charAt(0) || 'П'}</div>
                    <div className="tb-review-body"><div><strong>{comment.author}</strong><span>{comment.productName} · {comment.date}</span></div><p>{comment.text}</p></div>
                    <button type="button" className="tb-review-delete" onClick={() => deleteComment(comment.productId, comment.id)}>Удалить</button>
                  </article>
                ))}
                {!allComments.length && <p className="tb-empty">Пока нет отзывов.</p>}
              </div>
            </section>
          )}

          {section === 'analytics' && (
            <section className="tb-analytics">
              <div className="tb-page-intro">
                <div>
                  <p className="tb-kicker">ДАННЫЕ КАТАЛОГА</p>
                  <h2>Аналитика ассортимента</h2>
                  <p>Сводка основана на товарах и ценах, которые сейчас сохранены в каталоге.</p>
                </div>
              </div>
              <div className="tb-analytics-grid">
                <article className="tb-panel tb-chart-panel">
                  <div className="tb-panel-heading"><div><p className="tb-kicker">БРЕНДЫ</p><h2>Модели по брендам</h2></div><span className="tb-chart-total">{products.length} товаров</span></div>
                  {brandBreakdown.length ? (
                    <div className="tb-chart-list">
                      {brandBreakdown.map((item) => (
                        <div className="tb-chart-item" key={item.brand}>
                          <div><strong>{item.brand}</strong><span>{item.count} {item.count === 1 ? 'модель' : 'модели'}</span></div>
                          <div className="tb-chart-track"><span style={{ width: `${item.width}%` }} /></div>
                        </div>
                      ))}
                    </div>
                  ) : <p className="tb-empty">Добавьте товары, чтобы увидеть распределение.</p>}
                </article>

                <article className="tb-panel tb-chart-panel">
                  <div className="tb-panel-heading"><div><p className="tb-kicker">ЦЕНЫ</p><h2>Ценовые сегменты</h2></div></div>
                  <div className="tb-price-bands">
                    {priceBands.map((band, index) => (
                      <div className="tb-price-band" key={band.label}>
                        <span className={`tb-band-mark band-${index}`} />
                        <span>{band.label}</span>
                        <strong>{band.count}</strong>
                      </div>
                    ))}
                    <p>Количество моделей в каждом ценовом диапазоне.</p>
                  </div>
                </article>

                <article className="tb-panel tb-highlights">
                  <div className="tb-panel-heading"><div><p className="tb-kicker">ЦЕНОВОЙ ОБЗОР</p><h2>Самые дорогие модели</h2></div></div>
                  {topPricedProducts.length ? topPricedProducts.map((product, index) => (
                    <div className="tb-highlight-row" key={product.id}>
                      <span className="tb-highlight-rank">{String(index + 1).padStart(2, '0')}</span>
                      <img src={product.image || FALLBACK_IMG} alt="" onError={(event) => { event.currentTarget.src = FALLBACK_IMG }} />
                      <span className="tb-highlight-name"><strong>{product.name}</strong><small>{product.brand || 'Без бренда'}</small></span>
                      <strong className="tb-table-price">{formatPrice(product.price)}</strong>
                    </div>
                  )) : <p className="tb-empty">Каталог пока пуст.</p>}
                </article>
              </div>
            </section>
          )}
        </div>
      </main>

      {editorOpen && (
        <div className="tb-modal-backdrop" onMouseDown={() => setEditorOpen(false)}>
          <section className="tb-modal" role="dialog" aria-modal="true" aria-labelledby="tb-modal-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="tb-modal-heading">
              <div><p className="tb-kicker">КАРТОЧКА ТОВАРА</p><h2 id="tb-modal-title">{editingId ? 'Редактировать товар' : 'Новый товар'}</h2></div>
              <button type="button" aria-label="Закрыть" onClick={() => setEditorOpen(false)}>×</button>
            </div>
            <form className="tb-product-form" onSubmit={handleSubmit}>
              <div className="tb-form-grid">
                <label>Название *<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required placeholder="Например, iPhone 16 Pro" /></label>
                <label>Бренд<input value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} /></label>
                <label>Цена, $ *<input type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label>
                <label>Старая цена, $<input type="number" min="0" value={form.oldPrice} onChange={(event) => setForm({ ...form, oldPrice: event.target.value })} /></label>
                <label>Память<input value={form.storage} onChange={(event) => setForm({ ...form, storage: event.target.value })} /></label>
                <label>Оперативная память<input value={form.ram} onChange={(event) => setForm({ ...form, ram: event.target.value })} /></label>
                <label className="tb-form-wide">Изображение<input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="URL изображения" /></label>
                <label className="tb-form-wide tb-file-field">Или загрузите файл<input type="file" accept="image/*" onChange={handleFileUpload} /></label>
                <label className="tb-form-wide">Описание<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows="3" /></label>
              </div>
              <div className="tb-modal-actions">
                <button type="button" className="tb-button tb-button-secondary" onClick={() => setEditorOpen(false)}>Отмена</button>
                <button type="submit" className="tb-button tb-button-primary">{editingId ? 'Сохранить изменения' : 'Добавить в каталог'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

const adminStyles = `
  .tb-admin,.tb-auth{--tb-bg:#f3f5f8;--tb-surface:#fff;--tb-ink:#17212b;--tb-muted:#7b8793;--tb-line:#e4e9ee;--tb-sidebar:#14232e;--tb-accent:#44d0ad;--tb-accent-deep:#146b5d;min-height:100vh;color:var(--tb-ink);background:var(--tb-bg);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
  .tb-admin{display:flex}
  .tb-sidebar{position:fixed;inset:0 auto 0 0;width:248px;display:flex;flex-direction:column;padding:25px 16px 18px;background:var(--tb-sidebar);color:#eaf1f3;z-index:20}
  .tb-wordmark{display:flex;align-items:center;gap:11px;padding:0 6px 32px;color:inherit;text-decoration:none}
  .tb-logo{width:37px;height:37px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:var(--tb-accent);color:#12242e;font-size:23px;font-weight:900;letter-spacing:-.08em}
  .tb-logo span{color:#fff}
  .tb-wordmark strong{display:block;font-size:14px;letter-spacing:-.03em}
  .tb-wordmark small{display:block;margin-top:4px;color:#8da2ac;font-size:9px;font-weight:800;letter-spacing:.13em}
  .tb-nav-label,.tb-kicker{color:#8796a2;font-size:9px;font-weight:800;letter-spacing:.13em}
  .tb-nav-label{padding:0 10px 10px}
  .tb-nav{display:grid;gap:5px}
  .tb-nav button{height:43px;display:flex;align-items:center;gap:12px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:#9eafb8;text-align:left;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer}
  .tb-nav button.active{background:#203640;color:#fff;box-shadow:inset 3px 0 var(--tb-accent)}
  .tb-nav-icon{width:24px;color:#7e9a9f;font-size:9px;font-weight:800}
  .tb-nav button.active .tb-nav-icon{color:var(--tb-accent)}
  .tb-nav-count{margin-left:auto;color:#93a5ac;font-size:10px}
  .tb-sidebar-spacer{flex:1}
  .tb-connection{display:flex;align-items:center;gap:10px;padding:12px 9px;border:1px solid rgba(255,255,255,.09);border-radius:10px;background:rgba(255,255,255,.035)}
  .tb-connection-dot{width:8px;height:8px;border-radius:50%;background:var(--tb-accent);box-shadow:0 0 0 4px rgba(68,208,173,.12)}
  .tb-connection strong,.tb-connection small{display:block}
  .tb-connection strong{font-size:11px}.tb-connection small{margin-top:4px;color:#8fa3ac;font-size:9px}
  .tb-sidebar-link,.tb-logout{padding:13px 10px;color:#b8c5cb;text-decoration:none;font-family:inherit;font-size:11px;font-weight:600}
  .tb-logout{border:0;background:transparent;text-align:left;cursor:pointer;color:#a6b0b6}
  .tb-workspace{width:calc(100% - 248px);min-height:100vh;margin-left:248px}
  .tb-topbar{position:sticky;top:0;z-index:10;min-height:84px;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:15px 34px;border-bottom:1px solid var(--tb-line);background:rgba(255,255,255,.94);backdrop-filter:blur(12px)}
  .tb-breadcrumb{color:#9aa5ae;font-size:9px;font-weight:800;letter-spacing:.13em}.tb-breadcrumb span{padding:0 6px;color:#c6cdd2}
  .tb-topbar h1{margin:5px 0 0;font-size:20px;letter-spacing:-.04em}
  .tb-topbar-actions{display:flex;align-items:center;gap:14px}
  .tb-global-search{width:min(280px,30vw);height:37px;display:flex;align-items:center;gap:8px;padding:0 10px;border:1px solid var(--tb-line);border-radius:8px;background:#f9fafb;color:#9aa5ae}
  .tb-global-search>span,.tb-filter-search>span{font-size:20px;line-height:1}
  .tb-global-search input,.tb-filter-search input{width:100%;border:0;outline:0;background:transparent;color:var(--tb-ink);font-family:inherit;font-size:12px}
  .tb-admin-avatar{width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#c9f3e8;color:#146b5d;font-size:12px;font-weight:800}
  .tb-content{max-width:1450px;margin:auto;padding:28px 34px 60px}
  .tb-welcome{position:relative;min-height:154px;display:flex;align-items:center;justify-content:space-between;gap:24px;overflow:hidden;padding:28px 32px;border-radius:14px;background:#1a3440;color:#fff}
  .tb-welcome .tb-kicker{color:#8adbc9}.tb-welcome h2{position:relative;z-index:1;margin:7px 0;font-size:25px;letter-spacing:-.05em}.tb-welcome p:not(.tb-kicker){position:relative;z-index:1;margin:0;color:#b3c7cc;font-size:12px}
  .tb-welcome .tb-button{position:relative;z-index:1;flex-shrink:0}
  .tb-welcome-orbit{position:absolute;width:270px;height:270px;right:11%;top:-180px;border:1px solid rgba(68,208,173,.24);border-radius:50%;box-shadow:0 0 0 28px rgba(68,208,173,.035),0 0 0 58px rgba(68,208,173,.025)}
  .tb-button{min-height:38px;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 14px;border:1px solid transparent;border-radius:8px;font-size:11px;font-weight:750;text-decoration:none;cursor:pointer;transition:transform .15s,background .15s}
  .tb-button:hover{transform:translateY(-1px)}
  .tb-button-primary{background:var(--tb-accent);color:#102a31}.tb-button-primary:hover{background:#69dfc1}
  .tb-button-primary>span{font-size:17px}
  .tb-button-secondary{border-color:var(--tb-line);background:#fff;color:#53616c}
  .tb-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin:17px 0}
  .tb-metric{position:relative;min-height:112px;overflow:hidden;padding:17px 18px;border:1px solid var(--tb-line);border-radius:11px;background:var(--tb-surface)}
  .tb-metric-label,.tb-metric-note{display:block;color:var(--tb-muted);font-size:10px}
  .tb-metric>strong{display:block;margin:10px 0 3px;font-size:23px;letter-spacing:-.05em}
  .tb-metric-note{font-size:9px}
  .tb-metric-mark{position:absolute;right:17px;top:15px;width:28px;height:28px;display:grid;place-items:center;border-radius:8px;background:#e8f8f3;color:#16836e;font-size:11px;font-weight:900}
  .tb-overview-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(250px,.8fr);gap:14px}
  .tb-panel{border:1px solid var(--tb-line);border-radius:11px;background:var(--tb-surface)}
  .tb-recent-panel{padding:19px}
  .tb-panel-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
  .tb-panel-heading .tb-kicker{margin:0 0 5px}.tb-panel-heading h2,.tb-shortcuts h2{margin:0;font-size:15px;letter-spacing:-.03em}
  .tb-text-button{border:0;background:transparent;color:#17836d;font-size:10px;font-weight:750;cursor:pointer}.tb-text-button span{padding-left:4px}
  .tb-recent-item{min-height:66px;display:flex;align-items:center;gap:11px;border-top:1px solid #edf0f2}
  .tb-recent-item img{width:42px;height:42px;object-fit:cover;border-radius:8px;background:#eef2f4}
  .tb-recent-info{min-width:0;flex:1}.tb-recent-info strong,.tb-recent-info span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .tb-recent-info strong{font-size:11px}.tb-recent-info span{margin-top:4px;color:var(--tb-muted);font-size:9px}
  .tb-recent-price{font-size:11px;white-space:nowrap}
  .tb-edit-link{border:0;background:transparent;color:#16836e;font-size:9px;font-weight:700;cursor:pointer}
  .tb-side-panels{display:grid;align-content:start;gap:12px}
  .tb-shortcuts{padding:18px}.tb-shortcuts .tb-kicker{margin:0 0 6px}
  .tb-shortcuts>button{width:100%;display:flex;align-items:center;gap:10px;padding:12px 0;border:0;border-top:1px solid #edf0f2;background:transparent;text-align:left;cursor:pointer}
  .tb-shortcuts h2{margin-bottom:13px}
  .tb-shortcut-icon{width:30px;height:30px;display:grid;place-items:center;border-radius:8px;background:#e8f8f3;color:#16836e;font-size:17px}
  .tb-shortcuts button>span:nth-child(2){flex:1}.tb-shortcuts strong,.tb-shortcuts small{display:block}
  .tb-shortcuts strong{font-size:10px}.tb-shortcuts small{margin-top:4px;color:var(--tb-muted);font-size:9px}.tb-shortcuts button>b{color:#89959c}
  .tb-sync-card{display:flex;align-items:center;gap:11px;padding:13px;border:1px solid #d5eee7;border-radius:10px;background:#effaf6}
  .tb-sync-icon{width:26px;height:26px;display:grid;place-items:center;border-radius:50%;background:#d7f4e9;color:#138469;font-size:12px;font-weight:900}
  .tb-sync-card strong{font-size:10px}.tb-sync-card p{margin:4px 0 0;color:#69827a;font-size:9px}
  .tb-page-intro{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:3px 0 20px}
  .tb-page-intro .tb-kicker{margin:0 0 7px}.tb-page-intro h2{margin:0;font-size:24px;letter-spacing:-.05em}.tb-page-intro p:not(.tb-kicker){margin:6px 0 0;color:var(--tb-muted);font-size:11px}
  .tb-filter-bar{display:flex;align-items:center;gap:9px;margin-bottom:12px}
  .tb-filter-search{height:38px;max-width:310px;display:flex;align-items:center;gap:8px;flex:1;padding:0 10px;border:1px solid var(--tb-line);border-radius:8px;background:#fff;color:#9aa5ae}
  .tb-filter-bar select,.tb-reply-form select,.tb-reply-form input{height:38px;padding:0 10px;border:1px solid var(--tb-line);border-radius:8px;background:#fff;color:var(--tb-ink);font-family:inherit;font-size:11px;outline:none}
  .tb-filter-bar select{min-width:135px}
  .tb-result-count{margin-left:auto;color:var(--tb-muted);font-size:10px}
  .tb-table-wrap{overflow:auto;border:1px solid var(--tb-line);border-radius:11px;background:#fff}
  .tb-product-table{width:100%;border-collapse:collapse;text-align:left}
  .tb-product-table th{height:40px;padding:0 14px;border-bottom:1px solid var(--tb-line);color:#8e9aa4;font-size:9px;letter-spacing:.08em;font-weight:800}
  .tb-product-table td{height:67px;padding:8px 14px;border-bottom:1px solid #edf0f2}
  .tb-product-table tr:last-child td{border-bottom:0}
  .tb-table-product{display:flex;align-items:center;gap:10px;min-width:220px}
  .tb-table-product img{width:42px;height:42px;object-fit:cover;border-radius:7px;background:#eef2f4}
  .tb-table-product strong,.tb-table-product small{display:block}.tb-table-product strong{font-size:10px}.tb-table-product small{margin-top:4px;color:var(--tb-muted);font-size:9px}
  .tb-brand-pill{padding:5px 8px;border-radius:999px;background:#f1f5f5;color:#596a71;font-size:9px}
  .tb-table-price{font-size:11px}.tb-review-count{color:#65737c;font-size:10px}
  .tb-row-actions{display:flex;justify-content:flex-end;gap:5px}
  .tb-row-actions button,.tb-review-delete{padding:6px 8px;border:1px solid var(--tb-line);border-radius:6px;background:#fff;color:#52616a;font-size:9px;cursor:pointer}
  .tb-row-actions button.danger,.tb-review-delete{border-color:#f1dddd;color:#be5b5b}
  .tb-reply-form{display:grid;grid-template-columns:minmax(180px,250px) 1fr auto;gap:8px;padding:13px;border:1px solid var(--tb-line);border-radius:10px;background:#fff}
  .tb-review-list{display:grid;gap:8px;margin-top:12px}
  .tb-review{display:flex;align-items:flex-start;gap:11px;padding:14px;border:1px solid var(--tb-line);border-radius:10px;background:#fff}
  .tb-review-avatar{width:31px;height:31px;flex-shrink:0;display:grid;place-items:center;border-radius:50%;background:#e8f8f3;color:#16836e;font-size:11px;font-weight:800}
  .tb-review-body{flex:1}.tb-review-body>div{display:flex;align-items:center;gap:9px}.tb-review-body strong{font-size:10px}.tb-review-body span{color:var(--tb-muted);font-size:9px}
  .tb-review-body p{margin:7px 0 0;color:#56646e;font-size:11px;line-height:1.55}
  .tb-analytics-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}
  .tb-chart-panel,.tb-highlights{padding:18px}
  .tb-chart-total{padding:5px 8px;border-radius:6px;background:#f2f6f5;color:#6b7b81;font-size:9px}
  .tb-chart-list{display:grid;gap:15px;margin-top:18px}
  .tb-chart-item>div:first-child{display:flex;justify-content:space-between;margin-bottom:6px}
  .tb-chart-item strong{font-size:10px}.tb-chart-item>div:first-child span{color:var(--tb-muted);font-size:9px}
  .tb-chart-track{height:6px;overflow:hidden;border-radius:9px;background:#edf2f2}
  .tb-chart-track span{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#35bd9b,#83dfc4)}
  .tb-price-bands{display:grid;gap:0;margin-top:12px}
  .tb-price-band{min-height:44px;display:flex;align-items:center;gap:9px;border-bottom:1px solid #edf0f2;color:#56646e;font-size:10px}
  .tb-price-band strong{margin-left:auto;color:var(--tb-ink);font-size:11px}
  .tb-band-mark{width:8px;height:8px;border-radius:3px;background:#50c9a8}.tb-band-mark.band-1{background:#80a9e3}.tb-band-mark.band-2{background:#e8b764}
  .tb-price-bands>p{margin:12px 0 0;color:var(--tb-muted);font-size:9px}
  .tb-highlights{grid-column:1/-1}
  .tb-highlight-row{min-height:58px;display:flex;align-items:center;gap:11px;border-top:1px solid #edf0f2}
  .tb-highlight-rank{color:#a7b0b6;font-size:9px;font-weight:800}
  .tb-highlight-row img{width:34px;height:34px;object-fit:cover;border-radius:7px;background:#eef2f4}
  .tb-highlight-name{min-width:0;flex:1}.tb-highlight-name strong,.tb-highlight-name small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .tb-highlight-name strong{font-size:10px}.tb-highlight-name small{margin-top:3px;color:var(--tb-muted);font-size:9px}
  .tb-empty{padding:24px;text-align:center;color:var(--tb-muted);font-size:11px}
  .tb-modal-backdrop{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:18px;background:rgba(17,30,38,.56);backdrop-filter:blur(4px)}
  .tb-modal{width:min(610px,100%);max-height:92vh;overflow:auto;padding:23px;border:1px solid var(--tb-line);border-radius:14px;background:#fff;box-shadow:0 25px 80px rgba(13,30,38,.25)}
  .tb-modal-heading{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:20px}.tb-modal-heading .tb-kicker{margin:0 0 5px}.tb-modal-heading h2{margin:0;font-size:20px;letter-spacing:-.04em}
  .tb-modal-heading>button{width:28px;height:28px;border:0;border-radius:7px;background:#f1f4f5;color:#64727a;font-size:21px;cursor:pointer}
  .tb-product-form{display:grid;gap:18px}
  .tb-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}
  .tb-form-grid label{display:grid;gap:6px;color:#63717b;font-size:10px;font-weight:700}
  .tb-form-grid input,.tb-form-grid textarea{width:100%;min-height:37px;padding:9px 10px;border:1px solid var(--tb-line);border-radius:7px;background:#fbfcfc;color:var(--tb-ink);font-family:inherit;font-size:11px;outline:none}
  .tb-form-grid textarea{resize:vertical}.tb-form-grid input:focus,.tb-form-grid textarea:focus{border-color:#55c7a8}
  .tb-form-wide{grid-column:1/-1}.tb-file-field input{padding:6px}
  .tb-modal-actions{display:flex;justify-content:flex-end;gap:8px;padding-top:14px;border-top:1px solid var(--tb-line)}
  .tb-auth{display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 20% 20%,#e0f6ee,transparent 35%),var(--tb-bg)}
  .tb-auth-card{width:min(420px,100%);padding:36px;border:1px solid var(--tb-line);border-radius:16px;background:#fff;box-shadow:0 25px 75px rgba(26,52,64,.1)}
  .tb-auth-card .tb-logo{margin-bottom:24px}.tb-auth-card .tb-kicker{color:#16836e}
  .tb-auth-card h1{margin:9px 0;font-size:25px;letter-spacing:-.05em}.tb-auth-copy{margin:0 0 20px;color:var(--tb-muted);font-size:12px;line-height:1.6}
  .tb-auth-card .tb-button{width:100%}.tb-auth-link{display:block;margin-top:15px;color:#63717b;text-align:center;text-decoration:none;font-size:11px}
  @media(max-width:1050px){.tb-sidebar{width:210px}.tb-workspace{width:calc(100% - 210px);margin-left:210px}.tb-content{padding-inline:22px}.tb-topbar{padding-inline:22px}.tb-overview-grid{grid-template-columns:1fr}.tb-side-panels{grid-template-columns:1fr 1fr}.tb-sync-card{align-self:start}.tb-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:720px){.tb-admin{display:block}.tb-sidebar{position:static;width:auto;min-height:auto;padding:12px 14px}.tb-wordmark{padding:0}.tb-nav-label,.tb-sidebar-spacer,.tb-connection,.tb-sidebar-link,.tb-logout{display:none}.tb-nav{display:flex;margin-top:13px}.tb-nav button{height:36px;flex:1;justify-content:center;padding:0 5px;font-size:10px}.tb-nav-icon{display:none}.tb-nav-count{margin-left:4px}.tb-workspace{width:100%;margin:0}.tb-topbar{position:static;min-height:68px;padding:12px 15px}.tb-topbar h1{font-size:17px}.tb-global-search{width:38px;padding:0 9px}.tb-global-search input{display:none}.tb-topbar-actions{gap:8px}.tb-content{padding:17px 14px 35px}.tb-welcome{min-height:140px;padding:20px;align-items:flex-start;flex-direction:column;gap:13px}.tb-welcome h2{font-size:21px}.tb-welcome p:not(.tb-kicker){max-width:260px;line-height:1.5}.tb-welcome-orbit{right:-150px;top:-160px}.tb-metrics{grid-template-columns:1fr;gap:8px}.tb-metric{min-height:90px}.tb-metric>strong{margin:5px 0;font-size:20px}.tb-side-panels{grid-template-columns:1fr}.tb-page-intro{align-items:flex-start;flex-direction:column}.tb-page-intro h2{font-size:21px}.tb-filter-bar{flex-wrap:wrap}.tb-filter-search{max-width:none;flex-basis:100%}.tb-filter-bar select{flex:1;min-width:0}.tb-result-count{display:none}.tb-product-table{min-width:700px}.tb-reply-form{grid-template-columns:1fr}.tb-form-grid{grid-template-columns:1fr}.tb-form-wide{grid-column:auto}.tb-modal{padding:17px}.tb-review-body>div{align-items:flex-start;flex-direction:column;gap:3px}.tb-analytics-grid{grid-template-columns:1fr}.tb-highlights{grid-column:auto}}
`
