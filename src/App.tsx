import { useState, useEffect, useReducer } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartContext, calculateTotal, calculateItemCount, getCartFromStorage, saveCartToStorage } from './lib/cartStore'
import { AuthContext } from './lib/authStore'
import { supabase } from './lib/supabase'
import type { CartItem } from './lib/types'
import type { Profile } from './lib/types'
import type { User, Session } from '@supabase/supabase-js'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import ScrollToTop from './components/ScrollToTop'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'

// Lazy-loaded pages (stubs for phase 2)
import { Suspense, lazy } from 'react'
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const OrderConfirmedPage = lazy(() => import('./pages/OrderConfirmedPage'))
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-border border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  )
}

// Cart reducer
type CartAction =
  | { type: 'ADD'; item: CartItem }
  | { type: 'REMOVE'; id: string }
  | { type: 'UPDATE'; id: string; qty: number }
  | { type: 'CLEAR' }

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  let next: CartItem[]
  switch (action.type) {
    case 'ADD': {
      const existing = state.find(i => i.product_id === action.item.product_id)
      if (existing) {
        next = state.map(i =>
          i.product_id === action.item.product_id
            ? { ...i, quantity: Math.min(i.quantity + action.item.quantity, i.stock_quantity) }
            : i
        )
      } else {
        next = [...state, action.item]
      }
      break
    }
    case 'REMOVE':
      next = state.filter(i => i.product_id !== action.id)
      break
    case 'UPDATE':
      if (action.qty <= 0) {
        next = state.filter(i => i.product_id !== action.id)
      } else {
        next = state.map(i =>
          i.product_id === action.id
            ? { ...i, quantity: Math.min(action.qty, i.stock_quantity) }
            : i
        )
      }
      break
    case 'CLEAR':
      next = []
      break
    default:
      return state
  }
  saveCartToStorage(next)
  return next
}

export default function App() {
  const [cartItems, dispatch] = useReducer(cartReducer, [], getCartFromStorage)
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Init auth
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      setIsLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      } else {
        setProfile(null)
      }
      if (isLoading) setIsLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId: string) {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (data) setProfile(data)
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setSession(null)
    setProfile(null)
  }

  const cartStore = {
    items: cartItems,
    addItem: (item: CartItem) => dispatch({ type: 'ADD', item }),
    removeItem: (id: string) => dispatch({ type: 'REMOVE', id }),
    updateQuantity: (id: string, qty: number) => dispatch({ type: 'UPDATE', id, qty }),
    clearCart: () => dispatch({ type: 'CLEAR' }),
    total: calculateTotal(cartItems),
    itemCount: calculateItemCount(cartItems),
  }

  if (isLoading) return <LoadingSpinner />

  return (
    <AuthContext.Provider value={{ user, session, profile, isLoading, isAdmin: profile?.role === 'admin', signOut }}>
      <CartContext.Provider value={cartStore}>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Admin routes — no Navbar/Footer */}
            <Route path="/admin/*" element={
              <Suspense fallback={<LoadingSpinner />}>
                <AdminPage />
              </Suspense>
            } />

            {/* Store routes */}
            <Route path="*" element={
              <div className="flex flex-col min-h-screen">
                <Navbar />
                <main className="flex-1">
                  <Suspense fallback={<LoadingSpinner />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/products" element={<ProductsPage />} />
                      <Route path="/products/:slug" element={<ProductDetailPage />} />
                      <Route path="/cart" element={<CartPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/order-confirmed" element={<OrderConfirmedPage />} />
                      <Route path="/track-order" element={<TrackOrderPage />} />
                      <Route path="/auth" element={<AuthPage />} />
                      <Route path="/dashboard/*" element={<DashboardPage />} />
                      <Route path="*" element={
                        <div className="min-h-screen flex items-center justify-center">
                          <div className="text-center">
                            <h1 className="font-heading text-4xl text-foreground mb-3">404</h1>
                            <p className="text-muted-foreground mb-4">Page not found</p>
                            <a href="/" className="btn-primary">Go Home</a>
                          </div>
                        </div>
                      } />
                    </Routes>
                  </Suspense>
                </main>
                <Footer />
              </div>
            } />
          </Routes>
        </BrowserRouter>
      </CartContext.Provider>
    </AuthContext.Provider>
  )
}
