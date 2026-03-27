import { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingBag, Users, CreditCard,
  TrendingUp, AlertCircle, Menu, X, LogOut, ChevronRight,
  Eye, Pencil, Check, Clock, Truck, Ban
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '../../lib/utils'
import type { Order, Product, Profile } from '../../lib/types'

// ── Admin Dashboard ──
function AdminDashboard() {
  const [stats, setStats] = useState({ orders: 0, revenue: 0, products: 0, customers: 0 })
  const [recentOrders, setRecentOrders] = useState<Order[]>([])

  useEffect(() => {
    async function load() {
      const [ordersRes, productsRes, customersRes] = await Promise.all([
        supabase.from('orders').select('total_amount, status'),
        supabase.from('products').select('id', { count: 'exact' }).eq('is_active', true),
        supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'customer'),
      ])
      const orders = ordersRes.data || []
      const revenue = orders.reduce((s: number, o: { total_amount: number }) => s + o.total_amount, 0)
      setStats({
        orders: orders.length,
        revenue,
        products: productsRes.count || 0,
        customers: customersRes.count || 0,
      })
      const { data: recent } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(8)
      if (recent) setRecentOrders(recent)
    }
    load()
  }, [])

  return (
    <div>
      <h2 className="font-heading text-xl text-foreground mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: ShoppingBag, label: 'Total Orders', value: stats.orders, color: 'text-primary' },
          { icon: TrendingUp, label: 'Revenue', value: formatCurrency(stats.revenue), color: 'text-success' },
          { icon: Package, label: 'Products', value: stats.products, color: 'text-accent' },
          { icon: Users, label: 'Customers', value: stats.customers, color: 'text-warning' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="surface p-4" style={{ borderRadius: 'var(--r-xl)', border: '1px solid var(--glass-border)' }}>
            <div className={`w-9 h-9 rounded-xl bg-secondary flex items-center justify-center mb-3`}>
              <Icon size={18} className={color} />
            </div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <h3 className="font-heading text-base text-foreground mb-3">Recent Orders</h3>
      <div className="surface overflow-hidden" style={{ borderRadius: 'var(--r-xl)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Order #</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium hidden sm:table-cell">Date</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Status</th>
                <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentOrders.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground text-sm">No orders yet</td></tr>
              ) : recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-secondary/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{order.order_number}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{formatDate(order.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium capitalize ${ORDER_STATUS_COLORS[order.status]}`}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium" style={{ color: 'hsl(var(--price-color))' }}>
                    {formatCurrency(order.total_amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Orders Management ──
function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => { loadOrders() }, [filter])

  async function loadOrders() {
    setIsLoading(true)
    let q = supabase.from('orders').select('*').order('created_at', { ascending: false })
    if (filter !== 'all') q = q.eq('status', filter)
    const { data } = await q
    setOrders(data || [])
    setIsLoading(false)
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    loadOrders()
  }

  return (
    <div>
      <h2 className="font-heading text-xl text-foreground mb-5">Orders Management</h2>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-5">
        {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1 text-xs font-medium transition-colors capitalize
              ${filter === s ? 'text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
            style={{
              borderRadius: 'var(--r-pill)',
              ...(filter === s ? { background: 'hsl(var(--primary))' } : {}),
            }}
          >
            {s === 'all' ? 'All Orders' : s}
          </button>
        ))}
      </div>

      <div className="surface overflow-hidden" style={{ borderRadius: 'var(--r-xl)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Order</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium hidden md:table-cell">Customer</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Status</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium hidden sm:table-cell">Payment</th>
                <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Amount</th>
                <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-sm">Loading...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-sm">No orders found</td></tr>
              ) : orders.map(order => (
                <tr key={order.id} className="hover:bg-secondary/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{order.order_number}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                    {order.guest_email || order.user_id?.slice(0, 8) + '...'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={e => updateStatus(order.id, e.target.value)}
                      className="text-xs bg-secondary border border-border rounded px-2 py-1 text-foreground"
                    >
                      {['pending','confirmed','processing','shipped','delivered','cancelled'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`text-xs capitalize ${order.payment_status === 'paid' ? 'text-success' : order.payment_status === 'partial' ? 'text-warning' : 'text-muted-foreground'}`}>
                      {order.payment_method} / {order.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium" style={{ color: 'hsl(var(--price-color))' }}>
                    {formatCurrency(order.total_amount)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/track-order?order=${order.order_number}`} className="text-primary hover:text-primary/80">
                      <Eye size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Products Management ──
function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    supabase.from('products').select('*, product_images(*)').order('created_at', { ascending: false })
      .then(({ data }) => { setProducts(data || []); setIsLoading(false) })
  }, [])

  async function toggleActive(id: string, current: boolean) {
    await supabase.from('products').update({ is_active: !current }).eq('id', id)
    setProducts(prev => prev.map(p => p.id === id ? { ...p, is_active: !current } : p))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-heading text-xl text-foreground">Products</h2>
        <Link to="/admin/products/new" className="btn-primary text-xs py-1.5 px-3">+ Add Product</Link>
      </div>

      <div className="surface overflow-hidden" style={{ borderRadius: 'var(--r-xl)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Product</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium hidden sm:table-cell">Brand</th>
                <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Price</th>
                <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden md:table-cell">Stock</th>
                <th className="text-center px-4 py-3 text-xs text-muted-foreground font-medium">Status</th>
                <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-sm">Loading...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-sm">No products yet. Add your first product.</td></tr>
              ) : products.map(product => {
                const img = product.product_images?.find(i => i.is_primary) || product.product_images?.[0]
                return (
                  <tr key={product.id} className="hover:bg-secondary/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {img && <img src={img.url} alt={product.name} className="w-9 h-9 rounded-lg object-cover bg-secondary" />}
                        <div>
                          <p className="font-medium text-foreground line-clamp-1">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{product.brand}</td>
                    <td className="px-4 py-3 text-right font-medium" style={{ color: 'hsl(var(--price-color))' }}>
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground hidden md:table-cell">
                      <span className={product.stock_quantity < 10 ? 'text-warning' : ''}>{product.stock_quantity}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => toggleActive(product.id, product.is_active)} className={`text-xs px-2 py-0.5 rounded-full font-medium ${product.is_active ? 'bg-success/10 text-success' : 'bg-secondary text-muted-foreground'}`}>
                        {product.is_active ? 'Active' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/products/${product.slug}`} className="text-primary hover:text-primary/80 inline-flex">
                        <Eye size={14} />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Customers ──
function AdminCustomers() {
  const [customers, setCustomers] = useState<Profile[]>([])

  useEffect(() => {
    supabase.from('profiles').select('*').eq('role', 'customer').order('created_at', { ascending: false })
      .then(({ data }) => setCustomers(data || []))
  }, [])

  return (
    <div>
      <h2 className="font-heading text-xl text-foreground mb-5">Customers</h2>
      <div className="surface overflow-hidden" style={{ borderRadius: 'var(--r-xl)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Customer</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium hidden sm:table-cell">Phone</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium hidden md:table-cell">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-muted-foreground text-sm">No customers yet</td></tr>
              ) : customers.map(c => (
                <tr key={c.id} className="hover:bg-secondary/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-primary/20 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                        {c.full_name?.charAt(0) || c.email?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{c.full_name || 'Anonymous'}</p>
                        <p className="text-xs text-muted-foreground">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{formatDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Admin Layout ──
const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
]

export default function AdminPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  async function handleSignOut() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 flex flex-col transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static`}
        style={{ background: 'hsl(var(--card) / 0.95)', borderRight: '1px solid var(--glass-border)' }}
      >
        <div className="h-14 border-b border-border flex items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
              <Package size={14} className="text-primary-foreground" />
            </div>
            <span className="font-heading text-base text-foreground">TechGrid Admin</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-muted-foreground"><X size={16} /></button>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 text-sm transition-colors
                ${location.pathname === to ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
              style={{ borderRadius: 'var(--r-lg)' }}
            >
              <Icon size={15} /> {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors mb-1" style={{ borderRadius: 'var(--r-lg)' }}>
            <ChevronRight size={12} className="rotate-180" /> Back to Store
          </Link>
          <button onClick={handleSignOut} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-destructive hover:bg-secondary transition-colors" style={{ borderRadius: 'var(--r-lg)' }}>
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border flex items-center px-4 gap-3 bg-card">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-muted-foreground hover:text-foreground">
            <Menu size={18} />
          </button>
          <span className="text-sm font-medium text-foreground">
            {NAV_ITEMS.find(n => location.pathname === n.to)?.label || 'Admin'}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/" className="text-xs text-muted-foreground hover:text-primary transition-colors">View Store</Link>
          </div>
        </header>
        <main className="flex-1 p-5 overflow-y-auto">
          <Routes>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/orders" element={<AdminOrders />} />
            <Route path="/products" element={<AdminProducts />} />
            <Route path="/customers" element={<AdminCustomers />} />
            <Route path="/payments" element={<div className="text-muted-foreground text-sm"><h2 className="font-heading text-xl text-foreground mb-4">Payments</h2>Payment analytics coming soon.</div>} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
