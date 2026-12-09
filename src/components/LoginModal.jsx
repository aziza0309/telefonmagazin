import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/storeContextCore'

export function LoginModal() {
    const { loginModalOpen, closeLoginModal, login } = useStore()
    const navigate = useNavigate()

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPass, setShowPass] = useState(false)
    const [error, setError] = useState('')
    const [shake, setShake] = useState(false)

    const handleClose = () => {
        setError('')
        setShake(false)
        closeLoginModal()
    }

    useEffect(() => {
        if (!loginModalOpen) return
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setError('')
                setShake(false)
                closeLoginModal()
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [loginModalOpen, closeLoginModal])

    if (!loginModalOpen) return null

    const handleSubmit = (e) => {
        e.preventDefault()
        const result = login(username, password)
        if (result.ok) {
            setUsername('')
            setPassword('')
            setError('')
            navigate('/admin')
        } else {
            setError(result.error || 'Неверный логин или пароль')
            setShake(false)
            requestAnimationFrame(() => setShake(true))
        }
    }

    return (
        <>
            <style>{`
        .modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1500;
          background: rgba(3, 5, 14, 0.76);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          display: grid;
          place-items: center;
          padding: 20px;
        }

        .login-modal-card {
          width: 100%;
          max-width: 430px;
          padding: 32px;
          border-radius: 24px;
          background: linear-gradient(160deg, rgba(19, 26, 54, 0.96), rgba(9, 13, 28, 0.98));
          border: 1px solid rgba(99, 102, 241, 0.4);
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.65);
          animation: modalPop 0.35s var(--ease-spring) both;
          position: relative;
        }

        .login-modal-card.shake {
          animation: shakeError 0.4s ease;
        }

        .modal-close-btn {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: 1px solid var(--border-subtle);
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-muted);
          cursor: pointer;
          font-size: 1rem;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .modal-close-btn:hover {
          background: rgba(255, 255, 255, 0.14);
          color: #fff;
        }

        .pass-wrap {
          position: relative;
        }

        .pass-toggle {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: var(--text-muted);
          cursor: pointer;
          padding: 6px;
          font-size: 0.9rem;
        }

        .login-error-box {
          margin-top: 12px;
          padding: 10px 14px;
          border-radius: 10px;
          background: rgba(244, 63, 94, 0.14);
          border: 1px solid rgba(244, 63, 94, 0.4);
          color: #fda4af;
          font-size: 0.88rem;
        }
      `}</style>

            <div className="modal-backdrop" onClick={handleClose}>
                <div
                    className={`login-modal-card ${shake ? 'shake' : ''}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={handleClose}
                        aria-label="Закрыть окно входа"
                    >
                        ✕
                    </button>

                    <span className="badge-pill" style={{ marginBottom: 14 }}>
                        🔐 Доступ администратора
                    </span>

                    <h2 style={{ margin: '0 0 8px', fontSize: '1.6rem' }}>
                        Вход в <span className="gradient-text">telefomagazinb</span>
                    </h2>
                    <p style={{ margin: '0 0 22px', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                        Введите логин и пароль для управления товарами, ценами и комментариями.
                    </p>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div>
                            <label
                                htmlFor="admin-login"
                                style={{ display: 'block', fontSize: '0.85rem', marginBottom: 6, color: '#cbd5e1' }}
                            >
                                Логин
                            </label>
                            <input
                                id="admin-login"
                                className="field-input"
                                type="text"
                                placeholder="Введите логин"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                autoFocus
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="admin-password"
                                style={{ display: 'block', fontSize: '0.85rem', marginBottom: 6, color: '#cbd5e1' }}
                            >
                                Пароль
                            </label>
                            <div className="pass-wrap">
                                <input
                                    id="admin-password"
                                    className="field-input"
                                    type={showPass ? 'text' : 'password'}
                                    placeholder="Введите пароль"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    style={{ paddingRight: 42 }}
                                    required
                                />
                                <button
                                    type="button"
                                    className="pass-toggle"
                                    onClick={() => setShowPass((prev) => !prev)}
                                    title={showPass ? 'Скрыть пароль' : 'Показать пароль'}
                                >
                                    {showPass ? '🙈' : '👁️'}
                                </button>
                            </div>
                        </div>

                        {error && <div className="login-error-box">⚠️ {error}</div>}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ marginTop: 8, width: '100%', padding: '13px 20px' }}
                        >
                            Войти в панель администратора
                        </button>
                    </form>
                </div>
            </div>
        </>
    )
}