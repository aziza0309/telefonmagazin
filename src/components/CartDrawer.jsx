import { useState } from 'react'
import { useStore } from '../context/storeContextCore'

export function CartDrawer() {
    const {
        cart,
        cartOpen,
        cartTotal,
        closeCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        showToast,
    } = useStore()

    const [customerPhone, setCustomerPhone] = useState('')
    const [ordered, setOrdered] = useState(false)

    if (!cartOpen) return null

    const handleCheckout = (e) => {
        e.preventDefault()
        if (cart.length === 0) return
        clearCart()
        setOrdered(true)
        showToast('Заказ успешно оформлен! Менеджер скоро свяжется с вами.')
        setTimeout(() => {
            setOrdered(false)
            setCustomerPhone('')
            closeCart()
        }, 1800)
    }

    return (
        <>
            <style>{`
        .drawer-overlay {
          position: fixed;
          inset: 0;
          z-index: 1600;
          background: rgba(3, 5, 14, 0.72);
          backdrop-filter: blur(8px);
          display: flex;
          justify-content: flex-end;
        }

        .drawer-panel {
          width: 100%;
          max-width: 430px;
          height: 100%;
          background: linear-gradient(180deg, #0b1024 0%, #060813 100%);
          border-left: 1px solid rgba(99, 102, 241, 0.3);
          padding: 24px;
          display: flex;
          flex-direction: column;
          animation: drawerSlide 0.34s var(--ease-spring) both;
        }

        .drawer-items {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin: 18px 0;
          padding-right: 4px;
        }

        .cart-row {
          display: flex;
          gap: 12px;
          padding: 12px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-subtle);
          align-items: center;
        }

        .cart-thumb {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          object-fit: cover;
          background: #0f172a;
        }

        .qty-btn {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: 1px solid var(--border-subtle);
          background: rgba(255, 255, 255, 0.06);
          color: #fff;
          cursor: pointer;
          font-weight: 700;
        }

        .qty-btn:hover {
          background: rgba(99, 102, 241, 0.35);
        }
      `}</style>

            <div className="drawer-overlay" onClick={closeCart}>
                <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h2 style={{ margin: 0, fontSize: '1.35rem' }}>🛒 Ваша корзина</h2>
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={closeCart}
                            style={{ padding: '8px 12px' }}
                        >
                            ✕
                        </button>
                    </div>

                    <div className="drawer-items">
                        {ordered ? (
                            <div className="glass-card" style={{ padding: 28, textAlign: 'center', marginTop: 30 }}>
                                <div style={{ fontSize: '2.4rem', marginBottom: 10 }}>✅</div>
                                <h3 style={{ margin: '0 0 8px' }}>Заказ принят!</h3>
                                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                                    Курьер telefomagazin свяжется с вами в течение 10 минут.
                                </p>
                            </div>
                        ) : cart.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 16px', color: 'var(--text-muted)' }}>
                                <div style={{ fontSize: '2.4rem', marginBottom: 12 }}>📱</div>
                                <p style={{ margin: 0 }}>Корзина пока пуста. Добавьте понравившийся смартфон из каталога.</p>
                            </div>
                        ) : (
                            cart.map((item) => (
                                <div key={item.id} className="cart-row">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="cart-thumb"
                                        onError={(e) => {
                                            e.currentTarget.src =
                                                'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=300&q=60'
                                        }}
                                    />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.94rem', marginBottom: 4 }}>
                                            {item.name}
                                        </div>
                                        <div style={{ color: '#22d3ee', fontWeight: 700 }}>
                                            ${(item.price * item.qty).toLocaleString()}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                                            <button
                                                type="button"
                                                className="qty-btn"
                                                onClick={() => updateCartQty(item.id, -1)}
                                            >
                                                −
                                            </button>
                                            <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 600 }}>
                                                {item.qty}
                                            </span>
                                            <button
                                                type="button"
                                                className="qty-btn"
                                                onClick={() => updateCartQty(item.id, 1)}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        onClick={() => removeFromCart(item.id)}
                                        style={{ padding: '7px 10px', fontSize: '0.82rem' }}
                                    >
                                        🗑
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    {cart.length > 0 && !ordered && (
                        <form
                            onSubmit={handleCheckout}
                            style={{
                                borderTop: '1px solid var(--border-subtle)',
                                paddingTop: 16,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 12,
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Итого:</span>
                                <strong className="gradient-text" style={{ fontSize: '1.35rem' }}>
                                    ${cartTotal.toLocaleString()}
                                </strong>
                            </div>
                            <input
                                className="field-input"
                                type="tel"
                                placeholder="Ваш номер телефона (+998 ...)"
                                value={customerPhone}
                                onChange={(e) => setCustomerPhone(e.target.value)}
                                required
                            />
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                Оформить заказ сейчас
                            </button>
                        </form>
                    )}
                </aside>
            </div>
        </>
    )
}