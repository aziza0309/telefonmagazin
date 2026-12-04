import { Link } from 'react-router-dom'

const TIMELINE = [
    {
        year: '2021',
        title: 'Открытие первого шоурума',
        text: 'Мы начали как небольшой бутик оригинальных смартфонов с акцентом на честную проверку каждого устройства.',
    },
    {
        year: '2023',
        title: 'Собственный сервис-центр и Trade-In',
        text: 'Запустили экспресс-оценку устройств и гарантийное обслуживание в день обращения.',
    },
    {
        year: '2025',
        title: 'Экспресс-доставка за 2 часа',
        text: 'Собственная курьерская сеть позволила доставлять заказы быстрее, чем успевает сесть батарея.',
    },
    {
        year: '2026',
        title: 'Платформа telefomagazin Next',
        text: 'Запустили обновленный онлайн-магазин с мгновенным управлением каталогом и отзывами.',
    },
]

const METRICS = [
    { value: '99.4%', label: 'Положительных отзывов' },
    { value: '15 000+', label: 'Проданных смартфонов' },
    { value: '100%', label: 'Официальный IMEI' },
    { value: '24 мес.', label: 'Гарантийная защита' },
]

export function AboutPage() {
    return (
        <div className="page-motion section-block">
            <style>{`
        .about-hero {
          padding: 38px;
          margin-bottom: 42px;
          background: linear-gradient(145deg, rgba(19, 26, 54, 0.88), rgba(8, 12, 28, 0.94));
        }

        .timeline-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-top: 24px;
        }

        .timeline-card {
          padding: 24px;
          position: relative;
          overflow: hidden;
        }

        .timeline-year {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(6, 182, 212, 0.16);
          border: 1px solid rgba(6, 182, 212, 0.4);
          color: #67e8f9;
          font-weight: 800;
          font-size: 0.85rem;
          margin-bottom: 12px;
        }

        @media (max-width: 720px) {
          .timeline-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

            <div className="container">
                <div className="glass-card about-hero">
                    <span className="badge-pill" style={{ marginBottom: 14 }}>
                        🏢 О компании telefomagazin
                    </span>
                    <h1 className="section-title">
                        Магазин смартфонов, которому <span className="gradient-text">доверяют</span>
                    </h1>
                    <p className="section-subtitle" style={{ maxWidth: 760, marginBottom: 24 }}>
                        telefomagazin — это команда инженеров, экспертов по мобильной технике и сервиса. Мы
                        отбираем только проверенные флагманы, помогаем с переносом данных, наклеиваем защитные
                        стекла и сопровождаем клиента весь срок службы смартфона.
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                        <Link to="/catalog" className="btn btn-primary">
                            Перейти в каталог
                        </Link>
                        <Link to="/contact" className="btn btn-ghost">
                            Связаться с нами
                        </Link>
                    </div>
                </div>

                <div className="grid-4" style={{ marginBottom: 52 }}>
                    {METRICS.map((item, idx) => (
                        <div
                            key={item.label}
                            className="glass-card stagger-item"
                            style={{ padding: 24, textAlign: 'center', animationDelay: `${idx * 0.08}s` }}
                        >
                            <div className="gradient-text" style={{ fontSize: '2.1rem', fontWeight: 900 }}>
                                {item.value}
                            </div>
                            <div style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: '0.92rem' }}>
                                {item.label}
                            </div>
                        </div>
                    ))}
                </div>

                <h2 className="section-title">Наш путь <span className="gradient-text">развития</span></h2>
                <p className="section-subtitle">
                    От небольшого магазина энтузиастов до современной экосистемы мобильных гаджетов.
                </p>

                <div className="timeline-grid">
                    {TIMELINE.map((step, idx) => (
                        <div
                            key={step.year}
                            className="glass-card timeline-card stagger-item"
                            style={{ animationDelay: `${idx * 0.09}s` }}
                        >
                            <span className="timeline-year">{step.year}</span>
                            <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>{step.title}</h3>
                            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.94rem' }}>
                                {step.text}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}