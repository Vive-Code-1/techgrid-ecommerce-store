import { useSearchParams, Link } from 'react-router-dom'
import { CheckCircle2, Package, MapPin, Download, ArrowRight } from 'lucide-react'

export default function OrderConfirmedPage() {
  const [params] = useSearchParams()
  const orderNumber = params.get('order') || 'TG-XXX'
  const method = params.get('method') || 'cod'

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full text-center">
        <div className="w-20 h-20 bg-success/20 border-2 border-success/40 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={36} className="text-success" />
        </div>
        <h1 className="font-heading text-3xl text-foreground mb-3">Order Confirmed!</h1>
        <p className="text-muted-foreground mb-2">Thank you for your order. We'll process it right away.</p>
        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-4 py-2 rounded-full text-sm font-medium mb-8">
          <Package size={14} /> Order #{orderNumber}
        </div>

        <div className="surface p-5 text-left mb-6 space-y-3">
          <div className="flex items-start gap-3">
            <Package size={16} className="text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Payment Method</p>
              <p className="text-xs text-muted-foreground">
                {method === 'cod' ? 'Cash on Delivery — Pay when your order arrives' :
                 method === 'uddoktapay' ? 'Uddoktapay — 10% paid, rest due on delivery' :
                 'Stripe — Full payment completed'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin size={16} className="text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Delivery</p>
              <p className="text-xs text-muted-foreground">Expected within 3–5 business days</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to={`/track-order?order=${orderNumber}`} className="btn-primary">
            <MapPin size={15} /> Track Order
          </Link>
          <button className="btn-outline">
            <Download size={15} /> Download Invoice
          </button>
          <Link to="/products" className="btn-ghost">
            Continue Shopping <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  )
}
