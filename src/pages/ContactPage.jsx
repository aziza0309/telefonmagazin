import { useState } from 'react'
import { useStore } from '../context/storeContextCore'

const FAQ_ITEMS = [
    {
        q: 'Как проверить оригинальность смартфона при получении?',
        a: 'Перед оплатой курьер вскрывает заводскую пломбу вместе с вами. Вы можете проверить IMEI и серийный номер на официальном сайте Apple, Samsung или Xiaomi.',
    },
    {
        q: 'Сколько времени занимает доставка по городу?',
        a: 'Стандартная экспресс-доставка занимает до 2 часов. Также вы можете забрать заказ самовывозом из нашего шоурума.',
    },
    {
        q: 'Можно ли оформить рассрочку или сдать старый телефон?',
        a: 'Да, доступна рассрочка 0% на 6 и 12 месяцев, а также программа Trade-In со скидкой до 70% на новый смартфон.',
    },
]

export function ContactPage() {
    const { showToast } = useStore()
    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [message, setMessage] = useState('')
    const [sent, setSent] = useState(false)
    const [openFaq, setOpenFaq] = useState(0)

    const handleSubmit = (e) => {
        e.preventDefault()
        setSent(true)
        showToast('Сообщение отправлено! Мы перезвоним в течение 15 минут.')
        setName('')
        setPhone('')
        setMessage('')
        setTimeout(() => setSent(false), 3500)
    }

    return (
        <div className="page-motion section-block">
            <style>{`
        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1.15fr;
          gap: 28px;
          margin-top: 28px;
        }

        .info-card {
          padding: 26px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .contact-row {
          padding: 14px 16px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-subtle);
        }

        .faq-item {
          padding: 18px 20px;
          cursor: pointer;
          transition: border-color 0.25s ease, background 0.25s ease;
        }

        .faq-item.open {
          border-color: rgba(6, 182, 212, 0.48);
          background: rgba(20, 28, 56, 0.85);
        }

        @media (max-width: 820px) {
          .contact-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

            <div className="container">
                <span className="badge-pill" style={{ marginBottom: 12 }}>
                    📍 Контакты и сервис
                </span>
                <h1 className="section-title">
                    Свяжитесь с <span className="gradient-text">telefomagazin</span>
                </h1>
                <p className="section-subtitle">
                    Ответим на любые вопросы по выбору смартфона, гарантии, доставке и Trade-In.
                </p>

                <div className="contact-grid">
                    <div className="glass-card info-card">
                        <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Наши шоурумы</h2>

                        <div className="contact-row">
                            <div style={{ color: '#22d3ee', fontWeight: 700, fontSize: '0.85rem' }}>
                                Флагманский центр
                            </div>
                            <strong style={{ display: 'block', margin: '4px 0' }}>
                                ул. Амира Темура, 108 — ТЦ Tech Plaza, 1 этаж
                            </strong>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                                Ежедневно: 09:00 – 22:00
                            </span>
                        </div>

                        <div className="contact-row">
                            <div style={{ color: '#22d3ee', fontWeight: 700, fontSize: '0.85rem' }}>
                                Сервисный центр и выдача
                            </div>
                            <strong style={{ display: 'block', margin: '4px 0' }}>
                                ул. Бунедкор, 42 — Бизнес-парк «Олимп»
                            </strong>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                                Пн–Сб: 10:00 – 20:00
                            </span>
                        </div>

                        <div className="contact-row">
                            <div style={{ color: '#22d3ee', fontWeight: 700, fontSize: '0.85rem' }}>
                                Горячая линия
                            </div>
                            <strong style={{ display: 'block', margin: '4px 0' }}>
                                +998 (90) 123-45-67
                            </strong>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                                support@telefomagazin.uz • Telegram: @telefomagazin
                            </span>
                        </div>
                    </div>

                    <div className="glass-card" style={{ padding: 28 }}>
                        <h2 style={{ margin: '0 0 8px', fontSize: '1.35rem' }}>Написать консультанту</h2>
                        <p style={{ margin: '0 0 18px', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                            Оставьте заявку — поможем подобрать модель под ваши задачи и бюджет.
                        </p>

                        {sent && (
                            <div
                                style={{
                                    padding: '12px 16px',
                                    borderRadius: 12,
                                    background: 'rgba(16, 185, 129, 0.16)',
                                    border: '1px solid rgba(16, 185, 129, 0.4)',
                                    color: '#6ee7b7',
                                    marginBottom: 16,
                                }}
                            >
                                ✅ Заявка успешно отправлена! Ожидайте звонка специалиста.
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <input
                                className="field-input"
                                type="text"
                                placeholder="Ваше имя"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                            <input
                                className="field-input"
                                type="tel"
                                placeholder="Телефон (+998 ...)"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                            <textarea
                                className="field-input"
                                rows={4}
                                placeholder="Какой смартфон вас интересует?"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                required
                            />
                            <button type="submit" className="btn btn-primary" style={{ padding: '13px 22px' }}>
                                Отправить сообщение
                            </button>
                        </form>
                    </div>
                </div>

                <div style={{ marginTop: 52 }}>
                    <h2 className="section-title" style={{ fontSize: '1.85rem', marginBottom: 18 }}>
                        Частые <span className="gradient-text">вопросы</span>
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {FAQ_ITEMS.map((item, idx) => {
                            const isOpen = openFaq === idx
                            return (
                                <div
                                    key={item.q}
                                    className={`glass-card faq-item ${isOpen ? 'open' : ''}`}
                                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                                        <strong style={{ fontSize: '1.03rem' }}>{item.q}</strong>
                                        <span style={{ color: '#22d3ee', fontWeight: 800 }}>{isOpen ? '−' : '+'}</span>
                                    </div>
                                    {isOpen && (
                                        <p style={{ margin: '12px 0 0', color: 'var(--text-muted)', fontSize: '0.94rem' }}>
                                            {item.a}
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
}