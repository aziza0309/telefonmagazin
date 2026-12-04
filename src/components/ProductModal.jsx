import { useState } from 'react'
import { useStore } from '../context/storeContextCore'

export function ProductModal() {
    const {
        selectedProduct,
        closeProductModal,
        addToCart,
        addComment,
        deleteComment,
        isAdmin,
    } = useStore()

    const [author, setAuthor] = useState('')
    const [rating, setRating] = useState(5)
    const [text, setText] = useState('')

    if (!selectedProduct) return null

    const handleAddComment = async (e) => {
        e.preventDefault()
        if (!text.trim()) return
        await addComment(selectedProduct.id, { author, rating, text })
        setAuthor('')
        setRating(5)
        setText('')
    }

    return (
        <>
            <style>{`
        .product-modal-box {
          width: 100%;
          max-width: 920px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 28px;
          border-radius: 26px;
          background: linear-gradient(160deg, rgba(16, 22, 48, 0.98), rgba(7, 10, 24, 0.99));
          border: 1px solid rgba(99, 102, 241, 0.36);
          box-shadow: 0 32px 90px rgba(0, 0, 0, 0.72);
          animation: modalPop 0.35s var(--ease-spring) both;
          position: relative;
        }

        .product-modal-grid {
          display: grid;
          grid-template-columns: 1fr 1.15fr;
          gap: 28px;
          align-items: start;
        }

        .product-modal-img {
          width: 100%;
          height: 360px;
          object-fit: cover;
          border-radius: 20px;
          border: 1px solid var(--border-subtle);
          background: #0b1024;
        }

        .spec-chip {
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-subtle);
          font-size: 0.85rem;
        }

        .comment-item {
          padding: 14px 16px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.035);
          border: 1px solid var(--border-subtle);
        }

        @media (max-width: 780px) {
          .product-modal-grid {
            grid-template-columns: 1fr;
          }
          .product-modal-img {
            height: 260px;
          }
        }
      `}</style>

            <div className="modal-backdrop" onClick={closeProductModal}>
                <div className="product-modal-box" onClick={(e) => e.stopPropagation()}>
                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={closeProductModal}
                        aria-label="Закрыть карточку"
                    >
                        ✕
                    </button>

                    <div className="product-modal-grid">
                        <div>
                            <img
                                src={selectedProduct.image}
                                alt={selectedProduct.name}
                                className="product-modal-img"
                                onError={(e) => {
                                    e.currentTarget.src =
                                        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80'
                                }}
                            />
                        </div>

                        <div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                                <span className="badge-pill">{selectedProduct.brand || 'Smartphone'}</span>
                                {selectedProduct.badge && (
                                    <span className="badge-pill" style={{ borderColor: 'rgba(6, 182, 212, 0.45)', color: '#67e8f9' }}>
                                        {selectedProduct.badge}
                                    </span>
                                )}
                            </div>

                            <h2 style={{ margin: '0 0 10px', fontSize: '1.7rem' }}>{selectedProduct.name}</h2>

                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 14 }}>
                                <span className="gradient-text" style={{ fontSize: '2rem', fontWeight: 800 }}>
                                    ${Number(selectedProduct.price).toLocaleString()}
                                </span>
                                {Number(selectedProduct.oldPrice) > Number(selectedProduct.price) && (
                                    <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                                        ${Number(selectedProduct.oldPrice).toLocaleString()}
                                    </span>
                                )}
                            </div>

                            <p style={{ color: 'var(--text-muted)', margin: '0 0 18px', fontSize: '0.95rem' }}>
                                {selectedProduct.description}
                            </p>

                            <div className="grid-2" style={{ gap: 10, marginBottom: 20 }}>
                                <div className="spec-chip">
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Память</div>
                                    <strong>{selectedProduct.storage || '256 GB'} / {selectedProduct.ram || '8 GB'}</strong>
                                </div>
                                <div className="spec-chip">
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Экран</div>
                                    <strong>{selectedProduct.display || 'OLED 120Hz'}</strong>
                                </div>
                                <div className="spec-chip">
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Камера</div>
                                    <strong>{selectedProduct.camera || '50 Мп Pro'}</strong>
                                </div>
                                <div className="spec-chip">
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Батарея</div>
                                    <strong>{selectedProduct.battery || '5000 мАч'}</strong>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={() => addToCart(selectedProduct)}
                            >
                                🛒 Добавить в корзину
                            </button>
                        </div>
                    </div>

                    <div style={{ marginTop: 28, paddingTop: 22, borderTop: '1px solid var(--border-subtle)' }}>
                        <h3 style={{ margin: '0 0 14px', fontSize: '1.2rem' }}>
                            💬 Комментарии покупателей ({selectedProduct.comments?.length || 0})
                        </h3>

                        <form
                            onSubmit={handleAddComment}
                            className="glass-card"
                            style={{ padding: 16, marginBottom: 18, display: 'grid', gap: 10 }}
                        >
                            <div className="grid-2" style={{ gap: 10 }}>
                                <input
                                    className="field-input"
                                    type="text"
                                    placeholder="Ваше имя"
                                    value={author}
                                    onChange={(e) => setAuthor(e.target.value)}
                                />
                                <select
                                    className="field-input"
                                    value={rating}
                                    onChange={(e) => setRating(Number(e.target.value))}
                                >
                                    <option value={5}>★★★★★ (5 / 5)</option>
                                    <option value={4}>★★★★☆ (4 / 5)</option>
                                    <option value={3}>★★★☆☆ (3 / 5)</option>
                                    <option value={2}>★★☆☆☆ (2 / 5)</option>
                                    <option value={1}>★☆☆☆☆ (1 / 5)</option>
                                </select>
                            </div>
                            <textarea
                                className="field-input"
                                rows={2}
                                placeholder="Напишите ваш комментарий о смартфоне..."
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                required
                            />
                            <div>
                                <button type="submit" className="btn btn-primary" style={{ padding: '10px 18px' }}>
                                    Оставить комментарий
                                </button>
                            </div>
                        </form>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {(!selectedProduct.comments || selectedProduct.comments.length === 0) ? (
                                <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                                    Комментариев пока нет. Станьте первым!
                                </p>
                            ) : (
                                selectedProduct.comments.map((comment) => (
                                    <div key={comment.id} className="comment-item">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
                                            <div>
                                                <strong>{comment.author}</strong>{' '}
                                                <span style={{ color: '#fbbf24', marginLeft: 6 }}>
                                                    {'★'.repeat(comment.rating || 5)}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                                                    {comment.date}
                                                </span>
                                                {isAdmin && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-danger"
                                                        style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                                        onClick={() => deleteComment(selectedProduct.id, comment.id)}
                                                    >
                                                        Удалить
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.92rem' }}>
                                            {comment.text}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}