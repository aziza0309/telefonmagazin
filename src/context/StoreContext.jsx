import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_PRODUCTS } from '../data/defaultProducts'
import { StoreContext } from './storeContextCore'
import { getTranslation } from '../i18n'

const STORAGE_KEY = 'telefomagazin_products_v1'
const CART_KEY = 'telefomagazin_cart_v1'
const AUTH_KEY = 'telefomagazin_admin_session'

function readLocalProducts() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return DEFAULT_PRODUCTS
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRODUCTS
    } catch {
        return DEFAULT_PRODUCTS
    }
}

function saveLocalProducts(products) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
    } catch {
        // Игнорируем ошибку квоты localStorage
    }
}

export function StoreProvider({ children }) {
    const [products, setProducts] = useState(readLocalProducts)
    const [apiMode, setApiMode] = useState('checking')
    const [loading, setLoading] = useState(true)
    const [theme, setThemeState] = useState(() => localStorage.getItem('telefomagazin_theme') || 'dark')
    const [language, setLanguageState] = useState(() => localStorage.getItem('telefomagazin_language') || 'ru')

    useEffect(() => {
        document.documentElement.dataset.theme = theme
        document.documentElement.lang = language
        localStorage.setItem('telefomagazin_theme', theme)
        localStorage.setItem('telefomagazin_language', language)
    }, [theme, language])

    const setTheme = useCallback((nextTheme) => {
        setThemeState(nextTheme)
    }, [])

    const setLanguage = useCallback((nextLanguage) => {
        setLanguageState(nextLanguage)
    }, [])

    const t = useCallback((key) => getTranslation(language, key), [language])

    const [isAdmin, setIsAdmin] = useState(() => {
        try {
            return sessionStorage.getItem(AUTH_KEY) === 'salom'
        } catch {
            return false
        }
    })

    const [loginModalOpen, setLoginModalOpen] = useState(false)
    const [cartOpen, setCartOpen] = useState(false)
    const [selectedProductId, setSelectedProductId] = useState(null)
    const [toast, setToast] = useState(null)

    const [cart, setCart] = useState(() => {
        try {
            const raw = localStorage.getItem(CART_KEY)
            return raw ? JSON.parse(raw) : []
        } catch {
            return []
        }
    })

    const showToast = useCallback((message) => {
        const id = Date.now()
        setToast({ id, message })
        setTimeout(() => {
            setToast((prev) => (prev && prev.id === id ? null : prev))
        }, 3200)
    }, [])

    useEffect(() => {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart))
        } catch {
            // Игнорируем ошибку записи корзины
        }
    }, [cart])

    useEffect(() => {
        let active = true

        async function syncWithLocalhost() {
            try {
                const res = await fetch('/api/products')
                if (!res.ok) throw new Error('API unavailable')
                const data = await res.json()

                if (!active) return

                if (Array.isArray(data.products)) {
                    setProducts(data.products)
                    saveLocalProducts(data.products)
                } else {
                    const seed = readLocalProducts()
                    await fetch('/api/products', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ products: seed }),
                    })
                    setProducts(seed)
                    saveLocalProducts(seed)
                }
                setApiMode('localhost')
            } catch {
                if (!active) return
                setApiMode('localStorage')
            } finally {
                if (active) setLoading(false)
            }
        }

        syncWithLocalhost()
        return () => {
            active = false
        }
    }, [])

    const login = useCallback(
        (username, password) => {
            if (username.trim() === 'salom' && password === '2015') {
                setIsAdmin(true)
                try {
                    sessionStorage.setItem(AUTH_KEY, 'salom')
                } catch {
                    // ignore
                }
                setLoginModalOpen(false)
                showToast('Добро пожаловать в админ-панель, salom!')
                return { ok: true }
            }
            return { ok: false, error: 'Неверный логин или пароль' }
        },
        [showToast]
    )

    const logout = useCallback(() => {
        setIsAdmin(false)
        try {
            sessionStorage.removeItem(AUTH_KEY)
        } catch {
            // ignore
        }
        showToast('Вы вышли из панели администратора')
    }, [showToast])

    const addProduct = useCallback(
        async (productData) => {
            const newProduct = {
                ...productData,
                id: `phone-${Date.now()}`,
                price: Number(productData.price) || 0,
                oldPrice: Number(productData.oldPrice) || 0,
                comments: Array.isArray(productData.comments) ? productData.comments : [],
            }

            setProducts((prev) => {
                const next = [newProduct, ...prev]
                saveLocalProducts(next)
                return next
            })

            try {
                const res = await fetch('/api/products', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newProduct),
                })
                if (res.ok) {
                    const data = await res.json()
                    if (Array.isArray(data.products)) {
                        setProducts(data.products)
                        saveLocalProducts(data.products)
                    }
                }
            } catch {
                // Уже сохранено локально
            }

            showToast(`Товар «${newProduct.name}» добавлен`)
            return newProduct
        },
        [showToast]
    )

    const updateProduct = useCallback(
        async (id, patch) => {
            const normalizedPatch = {
                ...patch,
                price: patch.price !== undefined ? Number(patch.price) : undefined,
                oldPrice: patch.oldPrice !== undefined ? Number(patch.oldPrice) : undefined,
            }

            setProducts((prev) => {
                const next = prev.map((item) =>
                    item.id === id ? { ...item, ...normalizedPatch } : item
                )
                saveLocalProducts(next)
                return next
            })

            try {
                const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(normalizedPatch),
                })
                if (res.ok) {
                    const data = await res.json()
                    if (Array.isArray(data.products)) {
                        setProducts(data.products)
                        saveLocalProducts(data.products)
                    }
                }
            } catch {
                // Уже обновлено локально
            }

            showToast('Изменения товара сохранены')
        },
        [showToast]
    )

    const deleteProduct = useCallback(
        async (id) => {
            setProducts((prev) => {
                const next = prev.filter((item) => item.id !== id)
                saveLocalProducts(next)
                return next
            })

            setCart((prev) => prev.filter((item) => item.id !== id))

            try {
                const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
                    method: 'DELETE',
                })
                if (res.ok) {
                    const data = await res.json()
                    if (Array.isArray(data.products)) {
                        setProducts(data.products)
                        saveLocalProducts(data.products)
                    }
                }
            } catch {
                // Уже удалено локально
            }

            showToast('Товар удалён из каталога')
        },
        [showToast]
    )

    const addComment = useCallback(
        async (productId, commentInput) => {
            const target = products.find((p) => p.id === productId)
            if (!target) return

            const newComment = {
                id: `c-${Date.now()}`,
                author: commentInput.author?.trim() || 'Покупатель',
                rating: Number(commentInput.rating) || 5,
                date: new Date().toISOString().slice(0, 10),
                text: commentInput.text.trim(),
            }

            const updatedComments = [newComment, ...(target.comments || [])]
            await updateProduct(productId, { comments: updatedComments })
            showToast('Комментарий добавлен')
        },
        [products, updateProduct, showToast]
    )

    const deleteComment = useCallback(
        async (productId, commentId) => {
            const target = products.find((p) => p.id === productId)
            if (!target) return

            const updatedComments = (target.comments || []).filter((c) => c.id !== commentId)
            await updateProduct(productId, { comments: updatedComments })
            showToast('Комментарий удалён')
        },
        [products, updateProduct, showToast]
    )

    const addToCart = useCallback(
        (product) => {
            setCart((prev) => {
                const exists = prev.find((item) => item.id === product.id)
                if (exists) {
                    return prev.map((item) =>
                        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
                    )
                }
                return [
                    ...prev,
                    {
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        brand: product.brand,
                        qty: 1,
                    },
                ]
            })
            showToast(`${product.name} добавлен в корзину`)
        },
        [showToast]
    )

    const updateCartQty = useCallback((id, delta) => {
        setCart((prev) =>
            prev
                .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
                .filter((item) => item.qty > 0)
        )
    }, [])

    const removeFromCart = useCallback((id) => {
        setCart((prev) => prev.filter((item) => item.id !== id))
    }, [])

    const clearCart = useCallback(() => {
        setCart([])
    }, [])

    const selectedProduct = products.find((p) => p.id === selectedProductId) || null
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

    const value = {
        products,
        theme,
        setTheme,
        language,
        setLanguage,
        t,
        loading,
        apiMode,
        isAdmin,
        login,
        logout,
        loginModalOpen,
        openLoginModal: () => setLoginModalOpen(true),
        closeLoginModal: () => setLoginModalOpen(false),
        addProduct,
        updateProduct,
        deleteProduct,
        addComment,
        deleteComment,
        cart,
        cartCount,
        cartTotal,
        cartOpen,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        selectedProduct,
        openProductModal: (id) => setSelectedProductId(id),
        closeProductModal: () => setSelectedProductId(null),
        toast,
        showToast,
    }

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}