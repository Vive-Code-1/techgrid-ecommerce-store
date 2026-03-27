import { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import { Package, User, MapPin, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react'
import { useAuth } from '../lib/authStore'
import { supabase } from '../lib/supabase'
import { formatCurrency, formatDate, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '../lib/utils'
import type { Order } from '../lib/types'

function DashboardHome() {
  const { profile } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    if (profile?.id) {
      supabase.from('orders').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(5)
        .then(({ data }) => { if (data) setOrders(data) })
    }
  }, [profile])

  return (
    <div>
      <h2 className="font-heading text-xl text-foreground mb-6">Welcome back, {profile?.full_name?.split(' ')[0] || 'there'}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Orders', value: orders.length },
          { label: 'Pending Orders', value: orders.filter(o => o.status === 'pending').length },
          { label: 'Delivered', value: orders.filter(o => o.status === 'delivered').length },
        ].map(({ label, value }) => (
          <div key={label} className="surface p-4 text-center" style={{ borderRadius: 'var(--r-xl)' }}>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <h3 className="font-heading text-base text-foreground mb-3">Recent Orders</h3>
      {orders.length === 0 ? (
        <div className="surface p-8 text-center">
          <Package size={32} className="text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No orders yet</p>
          <Link to="/products" className="btn-primary mt-3 text-xs">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {orders.map(order => (
            <div key={order.id} className="surface p-4 flex items-center justify-between gap-3 flex-wrap" style={{ borderRadius: 'var(--r-xl)' }}>
              <div>
                <p className="text-sm font-medium text-foreground">{order.order_number}</p>
                <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
              </div>
              <span className={`text-xs font-medium capitalize ${ORDER_STATUS_COLORS[order.status]}`}>
                {ORDER_STATUS_LABELS[order.status]}
              </span>
              <span className="text-sm font-bold" style={{ color: 'hsl(var(--price-color))' }}>
                {formatCurrency(order.total_amount)}
              </span>
              <Link to={`/track-order?order=${order.order_number}`} className="text-xs text-primary hover:underline">Track</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProfileSettings() {
  const { profile, user } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [saved, setSaved] = useState(false)

  async function save() {
    if (!profile) return
    await supabase.from('profiles').update({ full_name: fullName, phone }).eq('id', profile.id)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <h2 className="font-heading text-xl text-foreground mb-6">Profile Settings</h2>
      <div className="surface p-6 max-w-md space-y-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">Email</label>
          <input type="email" value={user?.email || ''} disabled className="input-field opacity-60 cursor-not-allowed" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">Full Name</label>
          <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">Phone</label>
          <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="input-field" />
        </div>
        <button onClick={save} className={`btn-primary text-sm ${saved ? 'bg-success' : ''}`}>
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user, isLoading, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!isLoading && !user) navigate('/auth')
  }, [user, isLoading])

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-border border-t-primary rounded-full animate-spin" /></div>
  if (!user) return null

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
    { to: '/dashboard/orders', label: 'My Orders', icon: Package },
    { to: '/dashboard/profile', label: 'Profile', icon: User },
    { to: '/dashboard/addresses', label: 'Addresses', icon: MapPin },
  ]

  return (
    <div className="min-h-screen">
      <div className="border-b border-border bg-card/30">
        <div className="container-tight py-5">
          <h1 className="font-heading text-2xl text-foreground">My Account</h1>
        </div>
      </div>
      <div className="container-tight py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-56 flex-shrink-0">
            <div className="surface p-3">
              {navItems.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors mb-0.5
                    ${location.pathname === to ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
                  style={{ borderRadius: 'var(--r-lg)' }}
                >
                  <Icon size={15} /> {label}
                </Link>
              ))}
              <div className="border-t border-border mt-2 pt-2">
                <button onClick={signOut} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-destructive hover:bg-secondary transition-colors" style={{ borderRadius: 'var(--r-lg)' }}>
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <Routes>
              <Route path="/" element={<DashboardHome />} />
              <Route path="/orders" element={<DashboardHome />} />
              <Route path="/profile" element={<ProfileSettings />} />
              <Route path="/addresses" element={<div><h2 className="font-heading text-xl text-foreground mb-4">My Addresses</h2><p className="text-muted-foreground text-sm">Address management coming soon.</p></div>} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  )
}
