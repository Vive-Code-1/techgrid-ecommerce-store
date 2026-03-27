import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShoppingCart, Search, User, Menu, X, ChevronDown,
  Package, LogOut, LayoutDashboard, Shield, Zap
} from 'lucide-react'
import { useCart } from '../../lib/cartStore'
import { useAuth } from '../../lib/authStore'
import { supabase } from '../../lib/supabase'
import type { Category } from '../../lib/types'

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { itemCount } = useCart()
  const { user, profile, signOut, isAdmin } = useAuth()

  useEffect(() => {
    fetchCategories()
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (isSearchOpen) searchRef.current?.focus()
  }, [isSearchOpen])

  async function fetchCategories() {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order')
    if (data) setCategories(data)
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchOpen(false)
      setSearchQuery('')
    }
  }

  async function handleSignOut() {
    await signOut()
    setIsProfileOpen(false)
    navigate('/')
  }

  return (
    <>
      {/* Announcement Bar */}
      <div
        style={{
          background: 'linear-gradient(90deg, hsl(var(--primary)/0.9), hsl(var(--accent)/0.8))',
        }}
        className="text-center py-2 text-xs text-white font-medium"
      >
        <span className="flex items-center justify-center gap-2">
          <Zap size={11} className="fill-current" />
          Free shipping on orders over ৳5000 — code{' '}
          <span className="font-bold bg-white/20 px-1.5 py-0.5 rounded-full">TECHGRID10</span>{' '}
          for 10% off
          <Zap size={11} className="fill-current" />
        </span>
      </div>

      <header
        className={`header-sticky transition-all duration-300 ${isScrolled ? 'shadow-lg' : ''}`}
      >
        <nav className="container-tight">
          <div className="flex items-center justify-between h-16 gap-4">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <div
                className="w-9 h-9 flex items-center justify-center transition-all duration-200 group-hover:scale-105"
                style={{
                  background: 'hsl(var(--primary))',
                  borderRadius: 'var(--r-md)',
                  boxShadow: '0 0 16px hsl(var(--primary)/0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
                }}
              >
                <Package size={17} className="text-white" />
              </div>
              <span className="font-heading text-lg font-bold text-foreground hidden sm:block tracking-tight">
                TechGrid
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              <Link
                to="/"
                className="nav-link px-3 py-1.5 rounded-xl hover:bg-white/5"
              >
                Home
              </Link>

              {/* Categories dropdown */}
              <div className="relative">
                <button
                  className="nav-link px-3 py-1.5 rounded-xl hover:bg-white/5 flex items-center gap-1"
                  onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                  onBlur={() => setTimeout(() => setIsCategoriesOpen(false), 150)}
                >
                  Categories <ChevronDown size={13} className={`transition-transform ${isCategoriesOpen ? 'rotate-180' : ''}`} />
                </button>

                {isCategoriesOpen && (
                  <div
                    className="absolute top-full left-0 mt-2 w-52 py-2 z-50 animate-fade-in"
                    style={{
                      background: 'hsl(var(--card)/0.92)',
                      backdropFilter: 'blur(24px) saturate(180%)',
                      WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                      border: '1px solid var(--glass-border-strong)',
                      borderRadius: 'var(--r-xl)',
                      boxShadow: 'var(--shadow-glass), 0 0 0 1px rgba(255,255,255,0.04)',
                    }}
                  >
                    {categories.length === 0 ? (
                      <div className="px-4 py-2 text-muted-foreground text-sm">Loading...</div>
                    ) : (
                      categories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/products?category=${cat.slug}`}
                          className="flex items-center px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors mx-1 rounded-xl"
                          onClick={() => setIsCategoriesOpen(false)}
                        >
                          {cat.name}
                        </Link>
                      ))
                    )}
                    <div className="border-t mx-3 mt-1 mb-1" style={{ borderColor: 'var(--glass-border)' }} />
                    <Link
                      to="/products"
                      className="flex items-center px-4 py-2 text-sm font-semibold mx-1 rounded-xl transition-colors"
                      style={{ color: 'hsl(var(--primary))' }}
                      onClick={() => setIsCategoriesOpen(false)}
                    >
                      All Products →
                    </Link>
                  </div>
                )}
              </div>

              <Link to="/products?filter=featured" className="nav-link px-3 py-1.5 rounded-xl hover:bg-white/5">Featured</Link>
              <Link to="/products?filter=best_seller" className="nav-link px-3 py-1.5 rounded-xl hover:bg-white/5">Best Sellers</Link>
              <Link to="/track-order" className="nav-link px-3 py-1.5 rounded-xl hover:bg-white/5">Track Order</Link>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5">

              {/* Search */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors rounded-xl hover:bg-white/5"
                aria-label="Search"
              >
                <Search size={17} />
              </button>

              {/* Cart */}
              <Link
                to="/cart"
                className="relative w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors rounded-xl hover:bg-white/5"
                aria-label="Cart"
              >
                <ShoppingCart size={17} />
                {itemCount > 0 && (
                  <span className="cart-badge">{itemCount > 99 ? '99+' : itemCount}</span>
                )}
              </Link>

              {/* Profile */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    onBlur={() => setTimeout(() => setIsProfileOpen(false), 150)}
                    className="w-9 h-9 flex items-center justify-center text-sm font-bold transition-all duration-200 hover:scale-105"
                    style={{
                      background: 'hsl(var(--primary)/0.15)',
                      border: '1px solid hsl(var(--primary)/0.3)',
                      borderRadius: 'var(--r-pill)',
                      color: 'hsl(var(--primary))',
                    }}
                  >
                    {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </button>

                  {isProfileOpen && (
                    <div
                      className="absolute right-0 top-full mt-2 w-52 py-2 z-50 animate-fade-in"
                      style={{
                        background: 'hsl(var(--card)/0.92)',
                        backdropFilter: 'blur(24px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                        border: '1px solid var(--glass-border-strong)',
                        borderRadius: 'var(--r-xl)',
                        boxShadow: 'var(--shadow-glass)',
                      }}
                    >
                      <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--glass-border)' }}>
                        <p className="text-sm font-semibold text-foreground truncate">{profile?.full_name || 'User'}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                      {[
                        { to: '/dashboard', icon: LayoutDashboard, label: 'My Dashboard' },
                        { to: '/dashboard/orders', icon: Package, label: 'My Orders' },
                      ].map(({ to, icon: Icon, label }) => (
                        <Link
                          key={to}
                          to={to}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors mx-1 rounded-xl"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Icon size={14} /> {label}
                        </Link>
                      ))}
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm mx-1 rounded-xl hover:bg-white/5 transition-colors"
                          style={{ color: 'hsl(var(--primary))' }}
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Shield size={14} /> Admin Panel
                        </Link>
                      )}
                      <div className="border-t mx-3 my-1" style={{ borderColor: 'var(--glass-border)' }} />
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm mx-1 rounded-xl hover:bg-white/5 transition-colors"
                        style={{ color: 'hsl(var(--destructive))', width: 'calc(100% - 8px)' }}
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/auth" className="btn-primary py-2 px-4 text-xs hidden sm:inline-flex">
                  <User size={13} /> Sign In
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button
                className="w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors rounded-xl hover:bg-white/5 md:hidden"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Menu"
              >
                {isMenuOpen ? <X size={17} /> : <Menu size={17} />}
              </button>
            </div>
          </div>

          {/* Search Expand */}
          {isSearchOpen && (
            <div className="pb-3 animate-fade-in-up">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div
                  className="flex-1 flex items-center gap-2 px-4"
                  style={{
                    background: 'hsl(var(--input)/0.7)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid var(--glass-border-strong)',
                    borderRadius: 'var(--r-pill)',
                  }}
                >
                  <Search size={15} className="text-muted-foreground flex-shrink-0" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, brands, categories..."
                    className="flex-1 bg-transparent py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn-primary flex-shrink-0">Search</button>
                <button type="button" onClick={() => setIsSearchOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/5">
                  <X size={15} />
                </button>
              </form>
            </div>
          )}
        </nav>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div
            className="md:hidden animate-fade-in-up border-t"
            style={{
              background: 'hsl(var(--card)/0.95)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              borderColor: 'var(--glass-border)',
            }}
          >
            <div className="container-tight py-4 flex flex-col gap-1">
              {[
                { to: '/', label: 'Home' },
                { to: '/products', label: 'All Products' },
                { to: '/products?filter=featured', label: 'Featured' },
                { to: '/products?filter=best_seller', label: 'Best Sellers' },
                { to: '/track-order', label: 'Track Order' },
              ].map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="nav-link py-2.5 px-4 rounded-xl hover:bg-white/5 block"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {label}
                </Link>
              ))}

              {!user ? (
                <Link to="/auth" className="btn-primary mt-2 justify-center" onClick={() => setIsMenuOpen(false)}>
                  Sign In / Register
                </Link>
              ) : (
                <>
                  <div className="border-t my-1" style={{ borderColor: 'var(--glass-border)' }} />
                  <Link to="/dashboard" className="nav-link py-2.5 px-4 rounded-xl hover:bg-white/5 block" onClick={() => setIsMenuOpen(false)}>My Dashboard</Link>
                  <button
                    onClick={handleSignOut}
                    className="text-left py-2.5 px-4 rounded-xl hover:bg-white/5 text-sm font-medium"
                    style={{ color: 'hsl(var(--destructive))' }}
                  >
                    Sign Out
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  )
}
