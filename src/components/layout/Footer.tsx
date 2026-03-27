import { Link } from 'react-router-dom'
import { Package, Mail, Phone, MapPin, ArrowRight } from 'lucide-react'

const FacebookIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
)
const TwitterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
)
const InstagramIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
)
const YoutubeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/></svg>
)

export default function Footer() {
  return (
    <footer
      className="mt-16 border-t"
      style={{ borderColor: 'var(--glass-border)', background: 'hsl(var(--card)/0.6)', backdropFilter: 'blur(20px)' }}
    >
      <div className="container-tight py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <div
                className="w-8 h-8 flex items-center justify-center"
                style={{
                  background: 'hsl(var(--primary))',
                  borderRadius: 'var(--r-md)',
                  boxShadow: '0 0 12px hsl(var(--primary)/0.4)',
                }}
              >
                <Package size={16} className="text-white" />
              </div>
              <span className="font-heading text-xl font-bold text-foreground tracking-tight">TechGrid</span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed mb-5">
              Your trusted destination for premium tech. Authentic, quality-assured, delivered worldwide.
            </p>
            <div className="flex items-center gap-2">
              {[FacebookIcon, TwitterIcon, InstagramIcon, YoutubeIcon].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-primary transition-all duration-200 hover:scale-110 hover:-translate-y-0.5"
                  style={{
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: 'var(--r-pill)',
                  }}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-foreground mb-4 text-sm uppercase tracking-widest">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { label: 'Home', to: '/' },
                { label: 'All Products', to: '/products' },
                { label: 'Featured', to: '/products?filter=featured' },
                { label: 'Best Sellers', to: '/products?filter=best_seller' },
                { label: 'New Arrivals', to: '/products?filter=new_arrival' },
                { label: 'Track Order', to: '/track-order' },
              ].map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="text-muted-foreground hover:text-primary text-sm transition-colors flex items-center gap-1 group">
                    <ArrowRight size={11} className="opacity-0 group-hover:opacity-100 transition-all -ml-3 group-hover:ml-0" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-heading font-bold text-foreground mb-4 text-sm uppercase tracking-widest">Support</h4>
            <ul className="space-y-2">
              {[
                { label: 'My Account', to: '/dashboard' },
                { label: 'My Orders', to: '/dashboard/orders' },
                { label: 'Return Policy', to: '/return-policy' },
                { label: 'Shipping Info', to: '/shipping' },
                { label: 'Privacy Policy', to: '/privacy' },
                { label: 'Terms of Service', to: '/terms' },
              ].map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="text-muted-foreground hover:text-primary text-sm transition-colors flex items-center gap-1 group">
                    <ArrowRight size={11} className="opacity-0 group-hover:opacity-100 transition-all -ml-3 group-hover:ml-0" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h4 className="font-heading font-bold text-foreground mb-4 text-sm uppercase tracking-widest">Contact</h4>
            <ul className="space-y-3 mb-5">
              <li className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin size={14} className="text-primary mt-0.5 flex-shrink-0" />
                <span>Dhaka, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone size={14} className="text-primary flex-shrink-0" />
                <a href="tel:+8801700000000" className="hover:text-foreground transition-colors">+880 17 0000 0000</a>
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail size={14} className="text-primary flex-shrink-0" />
                <a href="mailto:support@techgrid.shop" className="hover:text-foreground transition-colors">support@techgrid.shop</a>
              </li>
            </ul>

            <p className="text-xs text-muted-foreground mb-2 font-medium">Subscribe for deals</p>
            <form className="flex gap-1.5" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="your@email.com"
                className="input-field py-2 text-xs flex-1 min-w-0"
              />
              <button
                type="submit"
                className="w-9 h-9 flex items-center justify-center flex-shrink-0 transition-all hover:scale-105"
                style={{ background: 'hsl(var(--primary))', borderRadius: 'var(--r-md)' }}
              >
                <ArrowRight size={14} className="text-white" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t" style={{ borderColor: 'var(--glass-border)' }}>
        <div className="container-tight py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} TechGrid. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground border px-2 py-1" style={{ borderColor: 'var(--glass-border)', borderRadius: 'var(--r-sm)' }}>COD</span>
            <span className="text-xs text-muted-foreground border px-2 py-1" style={{ borderColor: 'var(--glass-border)', borderRadius: 'var(--r-sm)' }}>Uddoktapay</span>
            <span className="text-xs text-muted-foreground border px-2 py-1" style={{ borderColor: 'var(--glass-border)', borderRadius: 'var(--r-sm)' }}>Stripe</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
