export function GlobalStyles() {
    return (
        <style>{`
      :root {
        --bg-primary: #060813;
        --bg-secondary: #0c1124;
        --bg-card: rgba(17, 23, 46, 0.72);
        --bg-card-hover: rgba(24, 33, 66, 0.88);
        --border-subtle: rgba(148, 163, 184, 0.16);
        --border-glow: rgba(99, 102, 241, 0.45);
        --text-main: #f8fafc;
        --text-muted: #94a3b8;
        --accent: #6366f1;
        --accent-2: #06b6d4;
        --accent-3: #a855f7;
        --success: #10b981;
        --danger: #f43f5e;
        --warning: #f59e0b;
        --radius-lg: 22px;
        --radius-md: 14px;
        --shadow-glow: 0 20px 60px -15px rgba(99, 102, 241, 0.35);
        --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
      }

      :root[data-theme='light'] {
        --bg-primary: #eef2ff;
        --bg-secondary: #ffffff;
        --bg-card: rgba(255, 255, 255, 0.86);
        --bg-card-hover: rgba(248, 250, 252, 0.98);
        --border-subtle: rgba(71, 85, 105, 0.18);
        --border-glow: rgba(99, 102, 241, 0.55);
        --text-main: #0f172a;
        --text-muted: #64748b;
        --shadow-glow: 0 20px 60px -15px rgba(99, 102, 241, 0.22);
      }

      :root[data-theme='light'] .nav-header {
        background: rgba(255, 255, 255, 0.82);
        border-bottom-color: rgba(71, 85, 105, 0.12);
      }

      :root[data-theme='light'] .app-shell {
        background:
          radial-gradient(circle at 12% 10%, rgba(99, 102, 241, 0.12), transparent 36%),
          radial-gradient(circle at 88% 18%, rgba(6, 182, 212, 0.10), transparent 34%),
          radial-gradient(circle at 50% 85%, rgba(168, 85, 247, 0.08), transparent 40%),
          var(--bg-primary);
      }

      :root[data-theme='light'] .gradient-text {
        background: linear-gradient(135deg, #1e1b4b 0%, #4f46e5 48%, #0891b2 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      :root[data-theme='light'] .field-input,
      :root[data-theme='light'] .language-select,
      :root[data-theme='light'] .theme-btn {
        background: rgba(255, 255, 255, 0.82);
      }

      *, *::before, *::after {
        box-sizing: border-box;
      }

      html {
        scroll-behavior: smooth;
      }

      body {
        margin: 0;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background-color: var(--bg-primary);
        color: var(--text-main);
        overflow-x: hidden;
        line-height: 1.6;
        -webkit-font-smoothing: antialiased;
      }

      a {
        color: inherit;
        text-decoration: none;
      }

      button, input, textarea, select {
        font-family: inherit;
      }

      .app-shell {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        position: relative;
        background:
          radial-gradient(circle at 12% 10%, rgba(99, 102, 241, 0.16), transparent 36%),
          radial-gradient(circle at 88% 18%, rgba(6, 182, 212, 0.14), transparent 34%),
          radial-gradient(circle at 50% 85%, rgba(168, 85, 247, 0.12), transparent 40%),
          var(--bg-primary);
      }

      .container {
        width: 100%;
        max-width: 1240px;
        margin: 0 auto;
        padding: 0 20px;
      }

      .main-content {
        flex: 1;
        padding-top: 88px;
      }

      .page-motion {
        animation: pageEnter 0.55s var(--ease-spring) both;
      }

      .glass-card {
        background: var(--bg-card);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        transition: transform 0.38s var(--ease-spring), border-color 0.3s ease, box-shadow 0.38s ease, background 0.3s ease;
      }

      .glass-card:hover {
        border-color: var(--border-glow);
        background: var(--bg-card-hover);
        box-shadow: var(--shadow-glow);
      }

      .gradient-text {
        background: linear-gradient(135deg, #ffffff 0%, #a5b4fc 45%, #22d3ee 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px 22px;
        border-radius: 12px;
        border: 1px solid transparent;
        font-weight: 600;
        font-size: 0.95rem;
        cursor: pointer;
        transition: transform 0.25s var(--ease-spring), box-shadow 0.25s ease, background 0.25s ease, border-color 0.25s ease;
        position: relative;
        overflow: hidden;
      }

      .btn:active {
        transform: scale(0.97);
      }

      .btn-primary {
        background: linear-gradient(135deg, var(--accent), var(--accent-2));
        color: #fff;
        box-shadow: 0 10px 30px -8px rgba(99, 102, 241, 0.65);
      }

      .btn-primary:hover {
        transform: translateY(-2px);
        box-shadow: 0 16px 36px -8px rgba(6, 182, 212, 0.7);
      }

      .btn-ghost {
        background: rgba(255, 255, 255, 0.05);
        border-color: var(--border-subtle);
        color: var(--text-main);
      }

      .btn-ghost:hover {
        background: rgba(255, 255, 255, 0.11);
        border-color: var(--border-glow);
        transform: translateY(-2px);
      }

      .btn-danger {
        background: rgba(244, 63, 94, 0.14);
        border-color: rgba(244, 63, 94, 0.35);
        color: #fda4af;
      }

      .btn-danger:hover {
        background: rgba(244, 63, 94, 0.28);
        color: #fff;
      }

      .badge-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 14px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        background: rgba(99, 102, 241, 0.16);
        border: 1px solid rgba(99, 102, 241, 0.38);
        color: #c7d2fe;
      }

      .field-input {
        width: 100%;
        padding: 12px 15px;
        border-radius: 12px;
        border: 1px solid var(--border-subtle);
        background: rgba(6, 8, 19, 0.75);
        color: var(--text-main);
        font-size: 0.95rem;
        outline: none;
        transition: border-color 0.25s ease, box-shadow 0.25s ease;
      }

      .field-input:focus {
        border-color: var(--accent-2);
        box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.18);
      }

      .grid-2 {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px;
      }

      .grid-3 {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;
      }

      .grid-4 {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 22px;
      }

      .section-block {
        padding: 64px 0;
      }

      .section-title {
        font-size: clamp(1.8rem, 3.2vw, 2.6rem);
        font-weight: 800;
        letter-spacing: -0.02em;
        margin: 0 0 12px;
      }

      .section-subtitle {
        color: var(--text-muted);
        max-width: 640px;
        margin: 0;
        font-size: 1.03rem;
      }

      .stagger-item {
        animation: fadeSlideUp 0.6s var(--ease-spring) both;
      }

      .float-motion {
        animation: floatSlow 5.5s ease-in-out infinite;
      }

      .ticker-track {
        display: flex;
        width: max-content;
        gap: 42px;
        animation: tickerScroll 26s linear infinite;
      }

      .ticker-wrap:hover .ticker-track {
        animation-play-state: paused;
      }

      .toast-banner {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 2000;
        padding: 14px 20px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.94);
        border: 1px solid rgba(6, 182, 212, 0.45);
        color: #f8fafc;
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(14px);
        animation: modalPop 0.35s var(--ease-spring) both;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 500;
      }

      @keyframes pageEnter {
        from {
          opacity: 0;
          transform: translateY(18px) scale(0.99);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes fadeSlideUp {
        from {
          opacity: 0;
          transform: translateY(24px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes floatSlow {
        0%, 100% {
          transform: translateY(0px) rotate(0deg);
        }
        50% {
          transform: translateY(-14px) rotate(1.2deg);
        }
      }

      @keyframes modalPop {
        from {
          opacity: 0;
          transform: translateY(14px) scale(0.94);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes drawerSlide {
        from {
          opacity: 0;
          transform: translateX(48px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }

      @keyframes shakeError {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-8px); }
        40% { transform: translateX(8px); }
        60% { transform: translateX(-5px); }
        80% { transform: translateX(5px); }
      }

      @keyframes tickerScroll {
        from { transform: translateX(0); }
        to { transform: translateX(-50%); }
      }

      @keyframes pulseGlow {
        0%, 100% { opacity: 0.55; transform: scale(1); }
        50% { opacity: 0.95; transform: scale(1.06); }
      }

      @media (max-width: 1024px) {
        .grid-4 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .grid-3 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 720px) {
        .grid-2, .grid-3, .grid-4 {
          grid-template-columns: 1fr;
        }
        .section-block {
          padding: 44px 0;
        }
      }
    `}</style>
    )
}