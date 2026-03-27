import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight, ShieldCheck, Truck, RefreshCw, Headphones,
  Star, ChevronRight, Zap, Package, Cpu, Smartphone,
  Monitor, Camera, Battery,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ui/ProductCard'
import type { Product, Category } from '../lib/types'

/* ─── Demo Data ─── */
const DEMO_PRODUCTS: Product[] = [
  { id: '1', name: 'Apple MacBook Pro 16" M3 Max', slug: 'macbook-pro-16-m3', price: 185000, compare_price: 210000, is_featured: true, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 15, brand: 'Apple', rating: 4.9, review_count: 128, created_at: '', updated_at: '', product_images: [{ id: '1', product_id: '1', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80', is_primary: true, sort_order: 0 }] },
  { id: '2', name: 'Samsung Galaxy S25 Ultra 5G', slug: 'samsung-s25-ultra', price: 145000, compare_price: 160000, is_featured: true, is_best_seller: true, is_new_arrival: true, is_active: true, stock_quantity: 22, brand: 'Samsung', rating: 4.7, review_count: 89, created_at: '', updated_at: '', product_images: [{ id: '2', product_id: '2', url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500&q=80', is_primary: true, sort_order: 0 }] },
  { id: '3', name: 'Sony WH-1000XM5 Headphones', slug: 'sony-wh1000xm5', price: 38000, compare_price: 45000, is_featured: false, is_best_seller: true, is_new_arrival: false, is_active: true, stock_quantity: 34, brand: 'Sony', rating: 4.8, review_count: 215, created_at: '', updated_at: '', product_images: [{ id: '3', product_id: '3', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', is_primary: true, sort_order: 0 }] },
  { id: '4', name: 'LG 27" 4K OLED Gaming Monitor', slug: 'lg-27-oled-gaming', price: 92000, compare_price: 110000, is_featured: true, is_best_seller: false, is_new_arrival: false, is_active: true, stock_quantity: 8, brand: 'LG', rating: 4.6, review_count: 56, created_at: '', updated_at: '', product_images: [{ id: '4', product_id: '4', url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80', is_primary: true, sort_order: 0 }] },
  { id: '5', name: 'Logitech MX Master 3S Mouse', slug: 'logitech-mx-master-3s', price: 12500, compare_price: 15000, is_featured: false, is_best_seller: true, is_new_arrival: false, is_active: true, stock_quantity: 50, brand: 'Logitech', rating: 4.9, review_count: 342, created_at: '', updated_at: '', product_images: [{ id: '5', product_id: '5', url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80', is_primary: true, sort_order: 0 }] },
  { id: '6', name: 'iPad Pro 12.9" M4 WiFi + Cellular', slug: 'ipad-pro-m4', price: 120000, compare_price: 135000, is_featured: true, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 12, brand: 'Apple', rating: 4.8, review_count: 74, created_at: '', updated_at: '', product_images: [{ id: '6', product_id: '6', url: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=500&q=80', is_primary: true, sort_order: 0 }] },
  { id: '7', name: 'ASUS ROG Zephyrus G16 Gaming Laptop', slug: 'asus-rog-zephyrus-g16', price: 175000, compare_price: 195000, is_featured: false, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 7, brand: 'ASUS', rating: 4.7, review_count: 43, created_at: '', updated_at: '', product_images: [{ id: '7', product_id: '7', url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&q=80', is_primary: true, sort_order: 0 }] },
  { id: '8', name: 'Canon EOS R6 Mark II Mirrorless', slug: 'canon-eos-r6-mk2', price: 245000, compare_price: 270000, is_featured: false, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 5, brand: 'Canon', rating: 4.9, review_count: 31, created_at: '', updated_at: '', product_images: [{ id: '8', product_id: '8', url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80', is_primary: true, sort_order: 0 }] },
]

const DEMO_CATEGORIES: Category[] = [
  { id: '1', name: 'Laptops', slug: 'laptops', sort_order: 1, is_active: true, image_url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&q=80' },
  { id: '2', name: 'Smartphones', slug: 'smartphones', sort_order: 2, is_active: true, image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&q=80' },
  { id: '3', name: 'Monitors', slug: 'monitors', sort_order: 3, is_active: true, image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=300&q=80' },
  { id: '4', name: 'Audio', slug: 'audio', sort_order: 4, is_active: true, image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&q=80' },
  { id: '5', name: 'Cameras', slug: 'cameras', sort_order: 5, is_active: true, image_url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&q=80' },
  { id: '6', name: 'Accessories', slug: 'accessories', sort_order: 6, is_active: true, image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300&q=80' },
  { id: '7', name: 'Tablets', slug: 'tablets', sort_order: 7, is_active: true, image_url: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=300&q=80' },
  { id: '8', name: 'Gaming', slug: 'gaming', sort_order: 8, is_active: true, image_url: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=300&q=80' },
]

const CATEGORY_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  laptops: Monitor, smartphones: Smartphone, audio: Headphones, cameras: Camera,
  gaming: Cpu, tablets: Package, accessories: Battery, monitors: Monitor,
}

/* ─── Testimonials with real-looking avatars ─── */
const TESTIMONIALS = [
  { name: 'Rahul Ahmed', location: 'Dhaka, Bangladesh', rating: 5, text: 'Got my MacBook Pro in 2 days. Pristine packaging, 100% genuine. Customer service was phenomenal!', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80' },
  { name: 'Sarah Mitchell', location: 'London, UK', rating: 5, text: 'Fast international shipping and great support. Sony headphones are authentic and sound incredible.', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80' },
  { name: 'Amir Hassan', location: 'Dubai, UAE', rating: 4, text: 'Great prices compared to local stores. The Uddoktapay partial payment option made checkout really easy.', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&q=80' },
  { name: 'Priya Sharma', location: 'Mumbai, India', rating: 5, text: 'Ordered a Samsung S25 Ultra — it arrived sealed, genuine, and ahead of schedule. Highly recommend!', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&q=80' },
  { name: 'James Liu', location: 'Singapore', rating: 5, text: 'The iPad Pro I ordered is flawless. Packaging was premium, delivery was express. Will order again.', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&q=80' },
  { name: 'Fatima Al-Zahra', location: 'Riyadh, KSA', rating: 5, text: 'TechGrid is my go-to for tech. Prices beat every local retailer and shipping is incredibly fast.', image: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80&q=80' },
  { name: 'Chris O\'Brien', location: 'Sydney, Australia', rating: 4, text: 'Canon R6 arrived perfect. Invoice was professional and order tracking was accurate throughout.', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&q=80' },
  { name: 'Nadia Kowalski', location: 'Warsaw, Poland', rating: 5, text: 'I was skeptical about international orders but TechGrid exceeded every expectation. Zero issues.', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&q=80' },
]

const BRANDS = ['Apple', 'Samsung', 'Sony', 'LG', 'Logitech', 'ASUS', 'Canon', 'Dell', 'Razer', 'Google', 'Microsoft', 'Bose']

/* ─── Skeleton Card ─── */
function SkeletonCard() {
  return (
    <div className="overflow-hidden" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 'var(--r-xl)' }}>
      <div className="skeleton aspect-square" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-6 w-1/3" />
        <div className="skeleton h-8 w-full mt-2" style={{ borderRadius: 'var(--r-lg)' }} />
      </div>
    </div>
  )
}

/* ─── Infinite Testimonial Marquee ─── */
function ReviewMarquee() {
  const row1 = [...TESTIMONIALS, ...TESTIMONIALS]
  const row2 = [...TESTIMONIALS.slice(4), ...TESTIMONIALS.slice(0, 4), ...TESTIMONIALS.slice(4), ...TESTIMONIALS.slice(0, 4)]

  return (
    <div className="relative overflow-hidden py-2">
      {/* Edge fades */}
      <div className="absolute inset-y-0 left-0 w-24 pointer-events-none z-10" style={{ background: 'linear-gradient(to right, hsl(var(--background)), transparent)' }} />
      <div className="absolute inset-y-0 right-0 w-24 pointer-events-none z-10" style={{ background: 'linear-gradient(to left, hsl(var(--background)), transparent)' }} />

      {/* Row 1 — scrolls left */}
      <div className="flex gap-4 mb-4 review-marquee-left">
        {row1.map((t, i) => <ReviewCard key={`r1-${i}`} t={t} />)}
      </div>

      {/* Row 2 — scrolls right */}
      <div className="flex gap-4 review-marquee-right">
        {row2.map((t, i) => <ReviewCard key={`r2-${i}`} t={t} />)}
      </div>
    </div>
  )
}

function ReviewCard({ t }: { t: typeof TESTIMONIALS[0] }) {
  return (
    <div
      className="flex-shrink-0 w-72 p-4 squircle"
      style={{
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--r-xl)',
        boxShadow: 'var(--shadow-glass)',
      }}
    >
      <div className="flex items-center gap-0.5 mb-2">
        {Array.from({ length: t.rating }).map((_, j) => (
          <Star key={j} size={11} className="star-filled fill-current" />
        ))}
      </div>
      <p className="text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-3">"{t.text}"</p>
      <div className="flex items-center gap-2.5">
        <img
          src={t.image}
          alt={t.name}
          className="w-8 h-8 flex-shrink-0 object-cover"
          style={{ borderRadius: 'var(--r-pill)' }}
        />
        <div>
          <p className="text-xs font-semibold text-foreground">{t.name}</p>
          <p className="text-xs text-muted-foreground">{t.location}</p>
        </div>
      </div>
    </div>
  )
}

/* ─── Brand Marquee with scroll-direction reversal ─── */
function BrandMarquee() {
  const [direction, setDirection] = useState<'left' | 'right'>('left')
  const lastScrollY = useRef(0)

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY
      const delta = y - lastScrollY.current
      if (Math.abs(delta) > 2) {
        setDirection(delta > 0 ? 'left' : 'right')
      }
      lastScrollY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const items = [...BRANDS, ...BRANDS, ...BRANDS]

  return (
    <div className="relative overflow-hidden py-1">
      {/* Edge fades */}
      <div className="absolute inset-y-0 left-0 w-20 pointer-events-none z-10" style={{ background: 'linear-gradient(to right, hsl(var(--background)), transparent)' }} />
      <div className="absolute inset-y-0 right-0 w-20 pointer-events-none z-10" style={{ background: 'linear-gradient(to left, hsl(var(--background)), transparent)' }} />

      <div
        key={direction}
        className={direction === 'left' ? 'brand-marquee-left' : 'brand-marquee-right'}
        style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}
      >
        {items.map((brand, i) => (
          <Link
            key={`${brand}-${i}`}
            to={`/products?brand=${brand}`}
            className="flex-shrink-0 text-muted-foreground font-bold text-sm hover:text-foreground transition-colors duration-200"
            style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}
          >
            {brand}
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [bestSellers, setBestSellers] = useState<Product[]>([])
  const [newArrivals, setNewArrivals] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [activeTab, setActiveTab] = useState<'featured' | 'best_seller' | 'new_arrival'>('featured')
  const [isLoading, setIsLoading] = useState(true)

  // Parallax refs
  const heroRef = useRef<HTMLElement>(null)
  const { scrollY } = useScroll()
  const heroBgY = useTransform(scrollY, [0, 600], [0, 120])
  const heroTextY = useTransform(scrollY, [0, 600], [0, 60])
  const heroImageY = useTransform(scrollY, [0, 600], [0, -40])
  const glow1Y = useTransform(scrollY, [0, 600], [0, 80])
  const glow2Y = useTransform(scrollY, [0, 600], [0, 40])

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setIsLoading(true)
    try {
      const [catRes, featRes, bestRes, newRes] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('sort_order').limit(8),
        supabase.from('products').select('*, product_images(*)').eq('is_featured', true).eq('is_active', true).limit(8),
        supabase.from('products').select('*, product_images(*)').eq('is_best_seller', true).eq('is_active', true).limit(8),
        supabase.from('products').select('*, product_images(*)').eq('is_new_arrival', true).eq('is_active', true).order('created_at', { ascending: false }).limit(8),
      ])
      setCategories(catRes.data?.length ? catRes.data : DEMO_CATEGORIES)
      setFeaturedProducts(featRes.data?.length ? featRes.data : DEMO_PRODUCTS.filter(p => p.is_featured))
      setBestSellers(bestRes.data?.length ? bestRes.data : DEMO_PRODUCTS.filter(p => p.is_best_seller))
      setNewArrivals(newRes.data?.length ? newRes.data : DEMO_PRODUCTS.filter(p => p.is_new_arrival))
    } catch {
      setCategories(DEMO_CATEGORIES)
      setFeaturedProducts(DEMO_PRODUCTS.filter(p => p.is_featured))
      setBestSellers(DEMO_PRODUCTS.filter(p => p.is_best_seller))
      setNewArrivals(DEMO_PRODUCTS.filter(p => p.is_new_arrival))
    } finally {
      setIsLoading(false)
    }
  }

  const tabProducts = activeTab === 'featured' ? featuredProducts : activeTab === 'best_seller' ? bestSellers : newArrivals

  return (
    <div className="min-h-screen">

      {/* ══ HERO — with Parallax ══ */}
      <section ref={heroRef} className="relative min-h-[88vh] flex items-center overflow-hidden hero-grid-bg">
        {/* Parallax ambient glows */}
        <motion.div
          style={{ y: glow1Y }}
          className="absolute inset-0 pointer-events-none"
        >
          <div className="absolute top-1/4 left-1/6 w-[500px] h-[500px] rounded-full" style={{ background: 'radial-gradient(circle, hsl(var(--primary)/0.12) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        </motion.div>
        <motion.div
          style={{ y: glow2Y }}
          className="absolute inset-0 pointer-events-none"
        >
          <div className="absolute bottom-1/4 right-1/6 w-[400px] h-[400px] rounded-full" style={{ background: 'radial-gradient(circle, hsl(var(--accent)/0.08) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        </motion.div>

        {/* Parallax grid background */}
        <motion.div
          style={{ y: heroBgY }}
          className="absolute inset-0 pointer-events-none hero-grid-bg opacity-60"
        />

        <div className="container-tight relative z-10 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left — parallax text */}
            <motion.div style={{ y: heroTextY }} className="animate-fade-in-up">
              <div
                className="inline-flex items-center gap-2 text-xs font-semibold mb-6 px-4 py-2"
                style={{ background: 'hsl(var(--primary)/0.1)', border: '1px solid hsl(var(--primary)/0.25)', borderRadius: 'var(--r-pill)', color: 'hsl(var(--primary))' }}
              >
                <Zap size={11} className="fill-current" />
                Premium Tech — Worldwide Delivery
              </div>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl text-foreground mb-5 leading-tight">
                The Future of{' '}
                <span className="gradient-text">Technology</span>
                <br />is Here
              </h1>

              <p className="text-muted-foreground text-base sm:text-lg mb-8 max-w-lg leading-relaxed">
                Discover the world's finest tech. Authentic, quality-assured, with fast worldwide shipping and premium after-sales support.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link to="/products" className="btn-primary text-sm px-7 py-3">
                  Shop Now <ArrowRight size={16} />
                </Link>
                <Link to="/products?filter=featured" className="btn-outline text-sm px-7 py-3">
                  View Featured
                </Link>
              </div>

              <div className="mt-10 flex items-center gap-8">
                {[{ value: '10K+', label: 'Products' }, { value: '50K+', label: 'Customers' }, { value: '30+', label: 'Countries' }].map(({ value, label }, i) => (
                  <div key={label} className={i > 0 ? 'pl-8 border-l border-border' : ''}>
                    <p className="font-heading text-2xl font-bold text-foreground">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right — floating glass card, parallax image */}
            <motion.div
              style={{ y: heroImageY, animationDelay: '0.2s' }}
              className="hidden lg:block animate-fade-in animate-float"
            >
              <div
                className="relative p-8 overflow-hidden squircle"
                style={{
                  background: 'var(--glass-bg)',
                  backdropFilter: 'blur(24px) saturate(160%)',
                  WebkitBackdropFilter: 'blur(24px) saturate(160%)',
                  border: '1px solid var(--glass-border-strong)',
                  borderRadius: 'var(--r-2xl)',
                  boxShadow: 'var(--shadow-glass), 0 0 60px hsl(var(--primary)/0.08)',
                }}
              >
                <div className="absolute top-0 right-0 w-40 h-40 pointer-events-none" style={{ background: 'radial-gradient(circle at top right, hsl(var(--primary)/0.12), transparent 70%)' }} />
                <img
                  src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80"
                  alt="MacBook Pro"
                  className="w-full h-64 object-contain relative z-10"
                />
                <div className="mt-4 p-3.5 flex items-center justify-between" style={{ background: 'hsl(var(--background)/0.7)', border: '1px solid var(--glass-border)', borderRadius: 'var(--r-lg)', backdropFilter: 'blur(12px)' }}>
                  <div>
                    <p className="text-xs text-muted-foreground">MacBook Pro M3</p>
                    <p className="font-heading font-bold text-base" style={{ color: 'hsl(var(--price-color))' }}>৳185,000</p>
                  </div>
                  <Link to="/products/macbook-pro-16-m3" className="btn-primary py-2 px-4 text-xs">View <ArrowRight size={12} /></Link>
                </div>
              </div>

              <div className="absolute -top-3 -right-3 text-white text-xs font-bold px-3 py-1.5" style={{ background: 'hsl(var(--primary))', borderRadius: 'var(--r-pill)', boxShadow: '0 4px 16px hsl(var(--primary)/0.4)' }}>
                24h Delivery
              </div>
              <div className="absolute -bottom-3 -left-3 text-xs font-medium px-3 py-1.5 flex items-center gap-1" style={{ background: 'hsl(var(--card))', border: '1px solid var(--glass-border)', borderRadius: 'var(--r-pill)' }}>
                <ShieldCheck size={11} className="text-success" /> 100% Authentic
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ TRUST BADGES ══ */}
      <section className="border-y" style={{ borderColor: 'var(--glass-border)', background: 'var(--glass-bg)' }}>
        <div className="container-tight py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              { icon: Truck, title: 'Free Shipping', subtitle: 'On orders over ৳5000' },
              { icon: ShieldCheck, title: '100% Authentic', subtitle: 'All products genuine' },
              { icon: RefreshCw, title: '7-Day Returns', subtitle: 'Hassle-free returns' },
              { icon: Headphones, title: '24/7 Support', subtitle: 'Always here for you' },
            ].map(({ icon: Icon, title, subtitle }) => (
              <div key={title} className="flex items-center gap-3 p-3">
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ background: 'hsl(var(--primary)/0.1)', border: '1px solid hsl(var(--primary)/0.2)', borderRadius: 'var(--r-md)' }}>
                  <Icon size={17} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{title}</p>
                  <p className="text-xs text-muted-foreground">{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CATEGORIES ══ */}
      <section className="container-tight py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title">Browse Categories</h2>
            <p className="section-subtitle mb-0">Find exactly what you're looking for</p>
          </div>
          <Link to="/products" className="btn-ghost text-primary hidden sm:flex">View All <ChevronRight size={15} /></Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((cat, i) => {
            const Icon = CATEGORY_ICONS[cat.slug] || Package
            return (
              <motion.div
                key={cat.id}
                whileHover={{ y: -4, scale: 1.03 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="group flex flex-col items-center gap-2.5 p-4 transition-all duration-200 animate-fade-in-up block"
                  style={{
                    animationDelay: `${i * 40}ms`,
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: 'var(--r-xl)',
                  }}
                >
                  <div className="w-12 h-12 overflow-hidden" style={{ borderRadius: 'var(--r-lg)' }}>
                    {cat.image_url ? (
                      <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full bg-secondary flex items-center justify-center"><Icon size={22} className="text-primary" /></div>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors text-center font-semibold">{cat.name}</span>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* ══ SPLIT PROMO BANNERS ══ */}
      <section className="container-tight mb-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Banner 1 */}
          <div className="relative overflow-hidden p-8 min-h-[200px] flex flex-col justify-between squircle" style={{ background: 'linear-gradient(135deg, hsl(var(--primary)/0.18) 0%, hsl(var(--primary)/0.04) 100%)', border: '1px solid hsl(var(--primary)/0.2)', borderRadius: 'var(--r-2xl)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)' }}>
            <div className="absolute top-0 right-0 w-32 h-32 pointer-events-none" style={{ background: 'radial-gradient(circle at top right, hsl(var(--primary)/0.2), transparent 70%)' }} />
            <div className="relative z-10">
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'hsl(var(--primary))' }}>New Collection</p>
              <h3 className="font-heading text-2xl text-foreground mb-4">Latest Smartphones<br />Up to 20% Off</h3>
              <Link to="/products?category=smartphones" className="btn-primary py-2 px-5 text-sm inline-flex">Shop Now <ArrowRight size={14} /></Link>
            </div>
            <img src="https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=200&q=80" alt="Smartphones" className="absolute right-4 bottom-0 h-40 object-contain opacity-70" />
          </div>

          {/* Banner 2 */}
          <div className="relative overflow-hidden p-8 min-h-[200px] flex flex-col justify-between squircle" style={{ background: 'linear-gradient(135deg, hsl(var(--accent)/0.15) 0%, hsl(var(--accent)/0.03) 100%)', border: '1px solid hsl(var(--accent)/0.2)', borderRadius: 'var(--r-2xl)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)' }}>
            <div className="absolute top-0 right-0 w-32 h-32 pointer-events-none" style={{ background: 'radial-gradient(circle at top right, hsl(var(--accent)/0.18), transparent 70%)' }} />
            <div className="relative z-10">
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'hsl(var(--accent))' }}>Gaming Week</p>
              <h3 className="font-heading text-2xl text-foreground mb-4">Pro Gaming Gear<br />Free Delivery</h3>
              <Link to="/products?category=gaming" className="inline-flex items-center gap-2 py-2 px-5 text-sm font-bold transition-all duration-200 hover:scale-105 active:scale-95" style={{ border: '1px solid hsl(var(--accent)/0.5)', color: 'hsl(var(--accent))', background: 'hsl(var(--accent)/0.1)', borderRadius: 'var(--r-pill)' }}>
                Explore <ArrowRight size={14} />
              </Link>
            </div>
            <img src="https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=200&q=80" alt="Gaming" className="absolute right-4 bottom-0 h-40 object-contain opacity-70" />
          </div>
        </div>
      </section>

      {/* ══ TABBED PRODUCTS with subtle parallax ══ */}
      <motion.section
        className="container-tight mb-14"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h2 className="section-title">Our Products</h2>
          <div className="flex p-1 gap-1 self-start sm:self-auto" style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 'var(--r-pill)' }}>
            {[
              { key: 'featured', label: 'Featured' },
              { key: 'best_seller', label: 'Best Sellers' },
              { key: 'new_arrival', label: 'New Arrivals' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as typeof activeTab)}
                className="px-4 py-1.5 text-xs font-bold transition-all duration-200"
                style={{ borderRadius: 'var(--r-pill)', ...(activeTab === key ? { background: 'hsl(var(--primary))', color: 'white', boxShadow: '0 2px 8px hsl(var(--primary)/0.4)' } : { color: 'hsl(var(--muted-foreground))' }) }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {tabProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05, ease: 'easeOut' }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link to="/products" className="btn-outline px-8 py-3">View All Products <ArrowRight size={16} /></Link>
        </div>
      </motion.section>

      {/* ══ CTA BANNER — fixed layout ══ */}
      <section className="container-tight mb-14">
        <div
          className="relative overflow-hidden squircle"
          style={{
            background: 'linear-gradient(135deg, hsl(var(--primary)/0.9) 0%, hsl(var(--accent)/0.85) 100%)',
            borderRadius: 'var(--r-2xl)',
            boxShadow: '0 20px 60px hsl(var(--primary)/0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
          }}
        >
          {/* Subtle decorative grid — no bleed circles */}
          <div className="absolute inset-0 hero-grid-bg opacity-10 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 p-8 md:p-12">
            {/* Text block */}
            <div className="text-center md:text-left">
              <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-2">Limited Time Offer</p>
              <h2 className="font-heading text-2xl md:text-3xl text-white mb-3">Get 10% off your first order</h2>
              <p className="text-white/80 text-sm">
                Use code{' '}
                <span className="font-bold text-white px-2.5 py-1 mx-1 inline-block" style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--r-sm)', backdropFilter: 'blur(4px)' }}>
                  TECHGRID10
                </span>
                {' '}at checkout
              </p>
            </div>

            {/* Button — isolated on a dark glass pill so it's readable on any gradient */}
            <div className="flex-shrink-0">
              <Link
                to="/auth"
                className="flex items-center gap-2 font-bold text-sm px-8 py-3.5 transition-all duration-200 hover:scale-105 active:scale-95 hover:shadow-lg"
                style={{
                  background: 'white',
                  color: 'hsl(var(--primary))',
                  borderRadius: 'var(--r-pill)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.8)',
                }}
              >
                Claim Now <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS — Infinite Marquee ══ */}
      <motion.section
        className="mb-14"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
      >
        <div className="container-tight text-center mb-10">
          <h2 className="section-title">What Our Customers Say</h2>
          <p className="section-subtitle">Trusted by 50,000+ customers worldwide</p>
        </div>
        <ReviewMarquee />
      </motion.section>

      {/* ══ BRANDS — Scroll-direction marquee ══ */}
      <section
        className="border-t py-8"
        style={{ borderColor: 'var(--glass-border)', background: 'var(--glass-bg)' }}
      >
        <div className="container-tight">
          <p className="text-center text-xs text-muted-foreground uppercase tracking-widest mb-6 font-semibold">
            Official Authorized Dealer
          </p>
        </div>
        <BrandMarquee />
      </section>
    </div>
  )
}
