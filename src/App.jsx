
import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CartDrawer } from './components/CartDrawer'
import { Footer } from './components/Footer'
import { LoginModal } from './components/LoginModal'
import { Navbar } from './components/Navbar'
import { ProductModal } from './components/ProductModal'
import { StoreProvider } from './context/StoreContext'
import { useStore } from './context/storeContextCore'
import { AboutPage } from './pages/AboutPage'
import { AdminPage } from './pages/AdminPage'
import { CatalogPage } from './pages/CatalogPage'
import { ContactPage } from './pages/ContactPage'
import { DealsPage } from './pages/DealsPage'
import { HomePage } from './pages/HomePage'
import { GlobalStyles } from './styles/GlobalStyles'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname])
  return null
}

function ToastView() {
  const { toast } = useStore()
  if (!toast) return null
  return <div className="toast-banner">✨ {toast.message}</div>
}

function AppShell() {
  const { pathname } = useLocation()
  const isAdminRoute = pathname.startsWith('/admin')

  return (
    <div className="app-shell">
      <GlobalStyles />
      <ScrollToTop />
      {!isAdminRoute && <Navbar />}
      <main
        className="main-content"
        style={isAdminRoute ? { paddingTop: 0 } : undefined}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/deals" element={<DealsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
      <LoginModal />
      <CartDrawer />
      <ProductModal />
      <ToastView />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  )
}