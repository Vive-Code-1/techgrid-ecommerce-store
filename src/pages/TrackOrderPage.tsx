import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Package, CheckCircle2, Truck, MapPin, Box } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatDate } from '../lib/utils'
import type { Order } from '../lib/types'

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']
const STATUS_ICONS = [Package, CheckCircle2, Box, Truck, MapPin]
const STATUS_LABELS = ['Order Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered']

export default function TrackOrderPage() {
  const [params] = useSearchParams()
  const [orderNumber, setOrderNumber] = useState(params.get('order') || '')
  const [email, setEmail] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  async function trackOrder(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setOrder(null)

    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_number', orderNumber.toUpperCase())
      .single()

    if (!data) {
      setError('Order not found. Please check your order number and try again.')
    } else {
      setOrder(data)
    }
    setIsLoading(false)
  }

  const stepIndex = order ? STATUS_STEPS.indexOf(order.status) : -1

  return (
    <div className="min-h-screen">
      <div className="border-b border-border bg-card/30">
        <div className="container-tight py-8 text-center">
          <h1 className="font-heading text-3xl text-foreground mb-2">Track Your Order</h1>
          <p className="text-muted-foreground text-sm">Enter your order number to see the latest status</p>
        </div>
      </div>

      <div className="container-tight py-10 max-w-2xl">
        <form onSubmit={trackOrder} className="surface p-6 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Order Number</label>
              <input
                type="text"
                value={orderNumber}
                onChange={e => setOrderNumber(e.target.value)}
                placeholder="e.g. TG-XXXXX-XXXX"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" disabled={isLoading} className="btn-primary disabled:opacity-60">
            <Search size={15} /> {isLoading ? 'Searching...' : 'Track Order'}
          </button>
          {error && <p className="text-xs text-destructive mt-2">{error}</p>}
        </form>

        {order && (
          <div className="animate-fade-in-up">
            {/* Order header */}
            <div className="surface p-5 mb-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Order Number</p>
                  <p className="font-bold text-foreground">{order.order_number}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Placed On</p>
                  <p className="text-sm text-foreground">{formatDate(order.created_at)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="text-sm font-bold" style={{ color: 'hsl(var(--price-color))' }}>
                    ৳{order.total_amount.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="surface p-5 mb-4">
              <h3 className="font-heading text-base text-foreground mb-6">Order Status</h3>
              <div className="relative">
                <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-border" />
                <div className="space-y-6">
                  {STATUS_STEPS.map((status, i) => {
                    const Icon = STATUS_ICONS[i]
                    const done = i <= stepIndex
                    const active = i === stepIndex
                    return (
                      <div key={status} className="flex items-start gap-4 relative">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all
                          ${active ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' :
                            done ? 'bg-success text-success-foreground' : 'bg-secondary text-muted-foreground'}`}
                          style={{ backgroundColor: done && !active ? 'hsl(var(--success))' : undefined }}
                        >
                          <Icon size={14} className={done && !active ? 'text-white' : ''} />
                        </div>
                        <div className="pt-1">
                          <p className={`text-sm font-medium ${done ? 'text-foreground' : 'text-muted-foreground'}`}>{STATUS_LABELS[i]}</p>
                          {active && <p className="text-xs text-primary">Current status</p>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Order Items */}
            {order.order_items && order.order_items.length > 0 && (
              <div className="surface p-5">
                <h3 className="font-heading text-base text-foreground mb-4">Items</h3>
                <div className="space-y-3">
                  {order.order_items.map(item => (
                    <div key={item.id} className="flex items-center gap-3">
                      {item.product_image && (
                        <img src={item.product_image} alt={item.product_name} className="w-10 h-10 rounded-lg object-cover bg-secondary" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">{item.product_name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm text-foreground">৳{item.total_price.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
