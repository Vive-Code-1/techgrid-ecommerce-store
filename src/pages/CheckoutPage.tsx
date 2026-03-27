import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, Truck, CreditCard, Package2, Loader2, ArrowRight } from 'lucide-react'
import { useCart } from '../lib/cartStore'
import { useAuth } from '../lib/authStore'
import { supabase } from '../lib/supabase'
import { formatCurrency, generateOrderNumber, COUNTRIES } from '../lib/utils'
import type { ShippingAddress, PaymentMethod } from '../lib/types'

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const [address, setAddress] = useState<ShippingAddress>({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'BD',
  })
  const [guestEmail, setGuestEmail] = useState(user?.email || '')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [notes, setNotes] = useState('')

  const shipping = total >= 5000 ? 0 : 150
  const partialAmount = Math.ceil(total * 0.10)
  const grandTotal = total + shipping

  function handleAddressChange(field: keyof ShippingAddress, value: string) {
    setAddress(prev => ({ ...prev, [field]: value }))
  }

  async function placeOrder() {
    setIsLoading(true)
    setError('')
    try {
      const orderNumber = generateOrderNumber()
      const amountPaid = paymentMethod === 'cod' ? 0 : paymentMethod === 'uddoktapay' ? partialAmount : grandTotal

      const { data: order, error: orderErr } = await supabase.from('orders').insert({
        order_number: orderNumber,
        user_id: user?.id || null,
        guest_email: !user ? guestEmail : null,
        guest_name: !user ? address.full_name : null,
        guest_phone: !user ? address.phone : null,
        status: 'pending',
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'cod' ? 'pending' : paymentMethod === 'uddoktapay' ? 'partial' : 'paid',
        subtotal: total,
        shipping_cost: shipping,
        discount_amount: 0,
        tax_amount: 0,
        total_amount: grandTotal,
        amount_paid: amountPaid,
        amount_due: grandTotal - amountPaid,
        shipping_address: address,
        notes,
      }).select().single()

      if (orderErr) throw orderErr

      // Insert order items
      await supabase.from('order_items').insert(
        items.map(item => ({
          order_id: order.id,
          product_id: item.product_id,
          product_name: item.name,
          product_image: item.image_url,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: item.price * item.quantity,
        }))
      )

      clearCart()
      navigate(`/order-confirmed?order=${orderNumber}&method=${paymentMethod}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to place order. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <div>
          <p className="text-muted-foreground mb-4">Your cart is empty</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="border-b border-border bg-card/30">
        <div className="container-tight py-5">
          <h1 className="font-heading text-2xl text-foreground">Checkout</h1>
          <div className="flex items-center gap-2 mt-2 text-xs">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-1.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                  ${step >= s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>{s}</div>
                <span className={step >= s ? 'text-foreground' : 'text-muted-foreground'}>
                  {s === 1 ? 'Shipping' : s === 2 ? 'Payment' : 'Review'}
                </span>
                {s < 3 && <ArrowRight size={10} className="text-muted-foreground" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container-tight py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="surface p-6 animate-fade-in" style={{ borderRadius: 'var(--r-2xl)' }}>
                <h2 className="font-heading text-lg text-foreground mb-5">Shipping Information</h2>

                {!user && (
                  <div className="mb-4">
                    <label className="text-xs text-muted-foreground mb-1.5 block">Email Address *</label>
                    <input type="email" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} className="input-field" placeholder="your@email.com" required />
                    <p className="text-xs text-muted-foreground mt-1">Order confirmation will be sent to this email. <Link to="/auth" className="text-primary hover:underline">Sign in</Link> for faster checkout.</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Full Name *</label>
                    <input type="text" value={address.full_name} onChange={e => handleAddressChange('full_name', e.target.value)} className="input-field" placeholder="John Doe" required />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Phone Number *</label>
                    <input type="tel" value={address.phone} onChange={e => handleAddressChange('phone', e.target.value)} className="input-field" placeholder="+880 17..." required />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-muted-foreground mb-1.5 block">Address Line 1 *</label>
                    <input type="text" value={address.address_line1} onChange={e => handleAddressChange('address_line1', e.target.value)} className="input-field" placeholder="House no, Road, Area" required />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-muted-foreground mb-1.5 block">Address Line 2</label>
                    <input type="text" value={address.address_line2 || ''} onChange={e => handleAddressChange('address_line2', e.target.value)} className="input-field" placeholder="Apartment, suite, etc. (optional)" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">City *</label>
                    <input type="text" value={address.city} onChange={e => handleAddressChange('city', e.target.value)} className="input-field" placeholder="Dhaka" required />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">State / Division</label>
                    <input type="text" value={address.state || ''} onChange={e => handleAddressChange('state', e.target.value)} className="input-field" placeholder="Dhaka Division" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Postal Code</label>
                    <input type="text" value={address.postal_code || ''} onChange={e => handleAddressChange('postal_code', e.target.value)} className="input-field" placeholder="1000" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Country *</label>
                    <select value={address.country} onChange={e => handleAddressChange('country', e.target.value)} className="input-field">
                      {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!address.full_name || !address.phone || !address.address_line1 || !address.city) {
                      setError('Please fill in all required fields')
                      return
                    }
                    setError('')
                    setStep(2)
                  }}
                  className="btn-primary mt-6"
                >
                  Continue to Payment <ArrowRight size={16} />
                </button>
                {error && <p className="text-xs text-destructive mt-2">{error}</p>}
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="surface p-6 animate-fade-in" style={{ borderRadius: 'var(--r-2xl)' }}>
                <h2 className="font-heading text-lg text-foreground mb-5">Payment Method</h2>

                <div className="space-y-3 mb-6">
                  {/* COD */}
                  <label
                    className="flex items-start gap-3 p-4 border-2 cursor-pointer transition-all"
                    style={{
                      borderRadius: 'var(--r-xl)',
                      ...(paymentMethod === 'cod'
                        ? { borderColor: 'hsl(var(--primary))', background: 'hsl(var(--primary) / 0.05)' }
                        : { borderColor: 'var(--glass-border)' }),
                    }}
                  >
                    <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Package2 size={16} className="text-primary" />
                        <span className="text-sm font-semibold text-foreground">Cash on Delivery (COD)</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Pay in cash when your order arrives. No online payment required.</p>
                    </div>
                  </label>

                  {/* Uddoktapay */}
                  <label
                    className="flex items-start gap-3 p-4 border-2 cursor-pointer transition-all"
                    style={{
                      borderRadius: 'var(--r-xl)',
                      ...(paymentMethod === 'uddoktapay'
                        ? { borderColor: 'hsl(var(--primary))', background: 'hsl(var(--primary) / 0.05)' }
                        : { borderColor: 'var(--glass-border)' }),
                    }}
                  >
                    <input type="radio" name="payment" value="uddoktapay" checked={paymentMethod === 'uddoktapay'} onChange={() => setPaymentMethod('uddoktapay')} className="mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CreditCard size={16} className="text-accent" />
                        <span className="text-sm font-semibold text-foreground">Uddoktapay (Partial Payment)</span>
                        <span className="badge-new text-xs">Recommended</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Pay only 10% now ({formatCurrency(partialAmount)}) and the rest on delivery.</p>
                    </div>
                  </label>

                  {/* Stripe */}
                  <label
                    className="flex items-start gap-3 p-4 border-2 cursor-pointer transition-all"
                    style={{
                      borderRadius: 'var(--r-xl)',
                      ...(paymentMethod === 'stripe'
                        ? { borderColor: 'hsl(var(--primary))', background: 'hsl(var(--primary) / 0.05)' }
                        : { borderColor: 'var(--glass-border)' }),
                    }}
                  >
                    <input type="radio" name="payment" value="stripe" checked={paymentMethod === 'stripe'} onChange={() => setPaymentMethod('stripe')} className="mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CreditCard size={16} className="text-primary" />
                        <span className="text-sm font-semibold text-foreground">Stripe (Full Payment)</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Pay the full amount {formatCurrency(grandTotal)} securely with card via Stripe.</p>
                    </div>
                  </label>
                </div>

                <div className="mb-5">
                  <label className="text-xs text-muted-foreground mb-1.5 block">Order Notes (optional)</label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="input-field resize-none h-20"
                    placeholder="Any special instructions for your order..."
                  />
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-ghost">Back</button>
                  <button onClick={() => setStep(3)} className="btn-primary">
                    Review Order <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="surface p-6 animate-fade-in" style={{ borderRadius: 'var(--r-2xl)' }}>
                <h2 className="font-heading text-lg text-foreground mb-5">Review Your Order</h2>

                <div className="space-y-3 mb-5">
                  {items.map(item => (
                    <div key={item.product_id} className="flex gap-3 items-center">
                      <img src={item.image_url} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-secondary" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-medium text-foreground">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 mb-5 space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping to</span>
                    <span className="text-foreground">{address.city}, {address.country}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Payment</span>
                    <span className="text-foreground capitalize">{paymentMethod === 'uddoktapay' ? 'Uddoktapay (10% now)' : paymentMethod === 'cod' ? 'Cash on Delivery' : 'Stripe (Full)'}</span>
                  </div>
                  {paymentMethod === 'uddoktapay' && (
                    <div className="flex justify-between text-accent">
                      <span>Due now</span>
                      <span className="font-bold">{formatCurrency(partialAmount)}</span>
                    </div>
                  )}
                </div>

                {error && <p className="text-xs text-destructive mb-3">{error}</p>}

                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="btn-ghost">Back</button>
                  <button onClick={placeOrder} disabled={isLoading} className="btn-primary flex-1 justify-center py-3 disabled:opacity-60">
                    {isLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                    Place Order — {formatCurrency(paymentMethod === 'uddoktapay' ? partialAmount : paymentMethod === 'cod' ? 0 : grandTotal)}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <div className="surface p-5">
              <h3 className="font-heading text-base text-foreground mb-4">Order Summary</h3>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-foreground">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-success' : 'text-foreground'}>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between font-bold">
                  <span>Total</span>
                  <span style={{ color: 'hsl(var(--price-color))' }}>{formatCurrency(grandTotal)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck size={12} className="text-primary" /> Secured by 256-bit SSL
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
