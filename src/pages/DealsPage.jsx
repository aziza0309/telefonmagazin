import { useEffect, useState } from 'react'
import { useStore } from '../context/storeContextCore'

const TRADE_IN_BASE = {
    'iPhone 15 Pro': 680,
    'iPhone 14 Pro': 520,
    'iPhone 13': 340,
    'Samsung S24 Ultra': 620,
    'Samsung S23': 370,
    'Xiaomi 14': 390,
}

const CONDITION_MULTIPLIER = {
    ideal: { label: 'Идеальное (как новый)', rate: 1 },
    good: { label: 'Хорошее (мелкие следы)', rate: 0.85 },
    fair: { label: 'Рабочее (есть потертости)', rate: 0.65 },
}

export function DealsPage() {
    const { products, addToCart, openProductModal, showToast } = useStore()
    const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18)

    const [oldModel, setOldModel] = useState('iPhone 15 Pro')
    const [condition, setCondition] = useState('ideal')
    const [targetId, setTargetId] = useState(products[0]?.id || '')

    useEffect(() => {
        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 5 * 3600 + 42 * 60))
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0')
    const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0')
    const secs = String(secondsLeft % 60).padStart(2, '0')

    const discounted = products.filter((p) => Number(p.oldPrice) > Number(p.price))
    const tradeValue = Math.round(
        (TRADE_IN_BASE[oldModel] || 350) * (CONDITION_MULTIPLIER[condition]?.rate || 1)
    )
    const targetPhone = products.find((p) => p.id === targetId) || products[0]
    const finalWithTrade = targetPhone ? Math.max(0, Number(targetPhone.price) - tradeValue) : 0

    return (
        <div className="page-motion section-block">
            <style>{`
        .deal-banner {
          padding: 34px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.24), rgba(6, 182, 212, 0.16));
          border: 1px solid rgba(99, 102, 241, 0.45);
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 42px;
        }

        .timer-boxes {
          display: flex;
          gap: 12px;
        }

        .timer-unit {
          min-width: 72px;
          padding: 12px 14px;
          border-radius: 16px;
          background: rgba(6, 8, 19, 0.8);
          border: 1px solid rgba(6, 182, 212, 0.4);
          text-align: center;
        }

        .timer-num {
          font-size: 1.7rem;
          font-weight: 800;
          line-height: 1.1;
        }

        .tradein-box {
          padding: 28px;
          margin-top: 52px;
        }

        .discount-pill {
          position: absolute;
          top: 10px;
          right: 10px;
          padding: 5px 10px;
          border-radius: 999px;
          background: linear-gradient(135deg, #f43f5e, #f59e0b);
          color: #fff;
          font-weight: 800;
          font-size: 0.78rem;
        }
      `}</style>

            <div className="container">
                <div className="glass-card deal-banner">
                    <div>
                        <span className="badge-pill" style={{ marginBottom: 12 }}>
                            🔥 Кибер-неделя telefomagazin
                        </span>
                        <h1 className="section-title" style={{ marginBottom: 8 }}>
                            Скидки до <span className="gradient-text">-20% на флагманы</span>
                        </h1>
                        <p className="section-subtitle">
                            Успейте забрать смартфон по специальной цене с подарком и бесплатной доставкой.
                        </p>
                    </div>

                    <div className="timer-boxes">
                        <div className="timer-unit">
                            <div className="timer-num gradient-text">{hrs}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Часов</div>
                        </div>
                        <div className="timer-unit">
                            <div className="timer-num gradient-text">{mins}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Минут</div>
                        </div>
                        <div className="timer-unit">
                            <div className="timer-num gradient-text">{secs}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Секунд</div>
                        </div>
                    </div>
                </div>

                <h2 className="section-title" style={{ fontSize: '1.9rem', marginBottom: 22 }}>
                    Товары по акции ({discounted.length})
                </h2>

                <div className="grid-3">
                    {discounted.map((phone, idx) => {
                        const discountPercent = Math.round(
                            ((Number(phone.oldPrice) - Number(phone.price)) / Number(phone.oldPrice)) * 100
                        )
                        return (
                            <article
                                key={phone.id}
                                className="glass-card stagger-item"
                                style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, animationDelay: `${idx * 0.07}s` }}
                            >
                                <div
                                    style={{ position: 'relative', height: 220, borderRadius: 16, overflow: 'hidden', cursor: 'pointer' }}
                                    onClick={() => openProductModal(phone.id)}
                                >
                                    <img
                                        src={phone.image}
                                        alt={phone.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    <span className="discount-pill">-{discountPercent}%</span>
                                </div>

                                <div>
                                    <div style={{ color: '#22d3ee', fontSize: '0.8rem', fontWeight: 700 }}>{phone.brand}</div>
                                    <h3 style={{ margin: '4px 0', fontSize: '1.12rem' }}>{phone.name}</h3>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                                    <span className="gradient-text" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                                        ${Number(phone.price).toLocaleString()}
                                    </span>
                                    <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                                        ${Number(phone.oldPrice).toLocaleString()}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
                                    <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={() => addToCart(phone)}>
                                        Забрать со скидкой
                                    </button>
                                    <button type="button" className="btn btn-ghost" onClick={() => openProductModal(phone.id)}>
                                        💬 {phone.comments?.length || 0}
                                    </button>
                                </div>
                            </article>
                        )
                    })}
                </div>

                <div className="glass-card tradein-box">
                    <div className="grid-2" style={{ alignItems: 'center', gap: 28 }}>
                        <div>
                            <span className="badge-pill" style={{ marginBottom: 12 }}>🔄 Калькулятор Trade-In</span>
                            <h2 className="section-title" style={{ fontSize: '1.9rem' }}>
                                Обменяй старый телефон <span className="gradient-text">с доплатой</span>
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
                                Выберите вашу текущую модель и состояние, чтобы сразу узнать размер скидки на новый смартфон.
                            </p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <select className="field-input" value={oldModel} onChange={(e) => setOldModel(e.target.value)}>
                                    {Object.keys(TRADE_IN_BASE).map((m) => (
                                        <option key={m} value={m}>Ваш смартфон: {m}</option>
                                    ))}
                                </select>

                                <select className="field-input" value={condition} onChange={(e) => setCondition(e.target.value)}>
                                    {Object.entries(CONDITION_MULTIPLIER).map(([key, info]) => (
                                        <option key={key} value={key}>Состояние: {info.label}</option>
                                    ))}
                                </select>

                                {products.length > 0 && (
                                    <select className="field-input" value={targetPhone?.id || ''} onChange={(e) => setTargetId(e.target.value)}>
                                        {products.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                Новый смартфон: {p.name} (${p.price})
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        </div>

                        <div className="glass-card" style={{ padding: 26, background: 'rgba(6, 8, 19, 0.72)' }}>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 6 }}>
                                Оценочная выгода по Trade-In:
                            </div>
                            <div style={{ fontSize: '2.1rem', fontWeight: 800, color: '#10b981', marginBottom: 16 }}>
                                − ${tradeValue.toLocaleString()}
                            </div>

                            {targetPhone && (
                                <>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                        К доплате за <strong>{targetPhone.name}</strong>:
                                    </div>
                                    <div className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 900, margin: '6px 0 18px' }}>
                                        ${finalWithTrade.toLocaleString()}
                                    </div>
                                </>
                            )}

                            <button
                                type="button"
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={() => showToast(`Заявка на Trade-In (${oldModel} → скидка $${tradeValue}) оформлена!`)}
                            >
                                Зафиксировать оценку Trade-In
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}