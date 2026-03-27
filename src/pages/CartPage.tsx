import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, ShieldCheck, Truck, Tag } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../lib/cartStore'
import { formatCurrency } from '../lib/utils'

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, total } = useCart()
  const [coupon, setCoupon] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null)
  const navigate = useNavigate()

  const SHIPPING_THRESHOLD = 5000
  const shipping = total >= SHIPPING_THRESHOLD || total === 0 ? 0 : 150
  const discount = appliedCoupon ? Math.round(total * appliedCoupon.discount) : 0
  const grandTotal = total - discount + shipping

  function applyCoupon() {
    if (coupon.toUpperCase() === 'TECHGRID10') {
      setAppliedCoupon({ code: 'TECHGRID10', discount: 0.1 })
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-secondary border border-border rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingCart size={36} className="text-muted-foreground" />
          </div>
          <h2 className="font-heading text-2xl text-foreground mb-3">Your cart is empty</h2>
          <p className="text-muted-foreground text-sm mb-6">Add some products to get started</p>
          <Link to="/products" className="btn-primary">Browse Products <ArrowRight size={16} /></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="border-b border-border bg-card/30">
        <div className="container-tight py-5">
          <h1 className="font-heading text-2xl text-foreground">Shopping Cart ({items.length} {items.length === 1 ? 'item' : 'items'})</h1>
          <nav className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <span className="text-foreground">Cart</span>
          </nav>
        </div>
      </div>

      <div className="container-tight py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">{items.length} item(s) in your cart</p>
              <button onClick={clearCart} className="text-xs text-destructive hover:underline flex items-center gap-1">
                <Trash2 size={12} /> Clear Cart
              </button>
            </div>

            {items.map((item) => (
              <div key={item.product_id} className="surface p-4 flex gap-4 animate-fade-in" style={{ borderRadius: 'var(--r-xl)' }}>
                {/* Image */}
                <Link to={`/products/${item.slug}`} className="flex-shrink-0">
                  <div className="w-20 h-20 bg-secondary rounded-xl overflow-hidden">
                    <img
                      src={item.image_url || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&q=80'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.slug}`} className="text-sm font-medium text-foreground hover:text-primary transition-colors line-clamp-2">{item.name}</Link>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="price-tag text-base">{formatCurrency(item.price)}</span>
                    {item.compare_price && item.compare_price > item.price && (
                      <span className="price-original text-xs">{formatCurrency(item.compare_price)}</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    {/* Quantity */}
                    <div className="flex items-center border border-border" style={{ borderRadius: 'var(--r-lg)', overflow: 'hidden' }}>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-secondary transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock_quantity}
                        className="w-8 h-8 flex items-center justify-center hover:bg-secondary transition-colors disabled:opacity-40"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-foreground">{formatCurrency(item.price * item.quantity)}</span>
                      <button onClick={() => removeItem(item.product_id)} className="text-muted-foreground hover:text-destructive transition-colors p-1">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Continue shopping */}
            <Link to="/products" className="btn-ghost mt-2 text-sm">
              <ArrowRight size={14} className="rotate-180" /> Continue Shopping
            </Link>
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            <div className="surface p-5">
              <h3 className="font-heading text-lg text-foreground mb-4">Order Summary</h3>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="text-foreground">{formatCurrency(total)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-success' : 'text-foreground'}>
                    {shipping === 0 ? 'Free' : formatCurrency(shipping)}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-muted-foreground">Add {formatCurrency(SHIPPING_THRESHOLD - total)} more for free shipping</p>
                )}
                <div className="border-t border-border pt-2 flex justify-between font-bold text-base">
                  <span className="text-foreground">Total</span>
                  <span style={{ color: 'hsl(var(--price-color))' }}>{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              {/* Coupon */}
              {!appliedCoupon ? (
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon code"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="input-field py-1.5 text-xs flex-1"
                  />
                  <button onClick={applyCoupon} className="btn-outline py-1.5 px-3 text-xs flex-shrink-0">
                    <Tag size={12} /> Apply
                  </button>
                </div>
              ) : (
                <div className="mt-4 flex items-center justify-between bg-success/10 border border-success/30 px-3 py-2" style={{ borderRadius: 'var(--r-xl)' }}>
                  <span className="text-xs text-success font-medium">{appliedCoupon.code} applied — 10% off</span>
                  <button onClick={() => setAppliedCoupon(null)} className="text-xs text-muted-foreground hover:text-destructive">Remove</button>
                </div>
              )}

              <button
                onClick={() => navigate('/checkout')}
                className="btn-primary w-full justify-center mt-4 py-3"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>

              {/* Payment icons */}
              <div className="mt-4 flex items-center gap-2 justify-center flex-wrap">
                <span className="text-xs text-muted-foreground border border-border px-2 py-1 rounded">COD</span>
                <span className="text-xs text-muted-foreground border border-border px-2 py-1 rounded">Uddoktapay</span>
                <span className="text-xs text-muted-foreground border border-border px-2 py-1 rounded">Stripe</span>
              </div>
            </div>

            {/* Trust */}
            <div className="surface p-4 space-y-3">
              {[
                { icon: ShieldCheck, text: '100% Secure Checkout' },
                { icon: Truck, text: 'Fast Worldwide Delivery' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Icon size={14} className="text-primary flex-shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
