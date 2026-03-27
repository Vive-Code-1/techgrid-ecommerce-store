import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ShoppingCart, Zap, Star, ChevronLeft, ChevronRight,
  Truck, ShieldCheck, RefreshCw, Share2, Heart, Minus, Plus,
  Package, Check
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCart } from '../lib/cartStore'
import { formatCurrency, getDiscountPercent } from '../lib/utils'
import StarRating from '../components/ui/StarRating'
import ProductCard from '../components/ui/ProductCard'
import type { Product, Review } from '../lib/types'

const DEMO_PRODUCT: Product = {
  id: '1',
  name: 'Apple MacBook Pro 16" M3 Max — 36GB RAM, 1TB SSD',
  slug: 'macbook-pro-16-m3',
  description: `The MacBook Pro 16" with M3 Max chip delivers groundbreaking performance with up to 40-core GPU and up to 128GB of unified memory. The Liquid Retina XDR display makes images look stunning. With up to 22 hours of battery life, you can take the most powerful MacBook Pro anywhere.

**Key Features:**
- M3 Max chip with 16-core CPU and 40-core GPU
- 36GB unified memory (configurable to 128GB)
- 1TB SSD storage (configurable to 8TB)
- 16.2-inch Liquid Retina XDR display (3456 x 2234)
- ProMotion technology with 120Hz adaptive refresh
- Up to 22 hours battery life
- Three Thunderbolt 4 ports, HDMI, SDXC, MagSafe 3
- macOS Sonoma`,
  short_description: 'The most powerful MacBook Pro ever with M3 Max chip, stunning Liquid Retina XDR display, and all-day battery life.',
  price: 185000,
  compare_price: 210000,
  sku: 'MBP16-M3MAX-36-1TB',
  stock_quantity: 15,
  brand: 'Apple',
  tags: ['laptop', 'macbook', 'apple', 'm3', 'pro'],
  is_featured: true, is_best_seller: false, is_new_arrival: true, is_active: true,
  specifications: {
    'Processor': 'Apple M3 Max, 16-core CPU',
    'Memory': '36GB Unified Memory',
    'Storage': '1TB SSD',
    'Display': '16.2" Liquid Retina XDR',
    'Resolution': '3456 x 2234 px',
    'GPU': '40-core GPU',
    'Battery': 'Up to 22 hours',
    'Weight': '2.14 kg',
    'OS': 'macOS Sonoma',
    'Color': 'Space Black',
  },
  rating: 4.9,
  review_count: 128,
  created_at: '',
  updated_at: '',
  product_images: [
    { id: '1', product_id: '1', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=700&q=80', is_primary: true, sort_order: 0 },
    { id: '2', product_id: '1', url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=700&q=80', is_primary: false, sort_order: 1 },
    { id: '3', product_id: '1', url: 'https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?w=700&q=80', is_primary: false, sort_order: 2 },
    { id: '4', product_id: '1', url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700&q=80', is_primary: false, sort_order: 3 },
  ],
}

const DEMO_REVIEWS: Review[] = [
  { id: '1', product_id: '1', rating: 5, title: 'Absolutely incredible machine', comment: 'The M3 Max chip is a beast. Video rendering that used to take 2 hours now takes 15 minutes. The display is gorgeous and the battery life is phenomenal. Worth every penny.', is_verified: true, created_at: '2024-01-15', profiles: { full_name: 'Ahmed Rahman' } },
  { id: '2', product_id: '1', rating: 5, title: 'Best laptop I have ever owned', comment: 'Switched from Windows and never looking back. Everything just works perfectly. The build quality is exceptional and the performance handles everything I throw at it.', is_verified: true, created_at: '2024-01-10', profiles: { full_name: 'Sarah Johnson' } },
  { id: '3', product_id: '1', rating: 4, title: 'Great but expensive', comment: 'Performance is unmatched. The only downside is the price, but you get what you pay for. Customer service from TechGrid was excellent too.', is_verified: false, created_at: '2024-01-05', profiles: { full_name: 'Mike Chen' } },
]

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description')
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)

  useEffect(() => {
    loadProduct()
    window.scrollTo(0, 0)
  }, [slug])

  async function loadProduct() {
    setIsLoading(true)
    try {
      const { data } = await supabase
        .from('products')
        .select('*, product_images(*), categories(*)')
        .eq('slug', slug)
        .single()

      if (data) {
        setProduct(data)
        loadReviews(data.id)
        loadRelated(data.category_id, data.id)
      } else {
        setProduct(DEMO_PRODUCT)
        setReviews(DEMO_REVIEWS)
      }
    } catch {
      setProduct(DEMO_PRODUCT)
      setReviews(DEMO_REVIEWS)
    } finally {
      setIsLoading(false)
    }
  }

  async function loadReviews(productId: string) {
    const { data } = await supabase
      .from('reviews')
      .select('*, profiles(full_name)')
      .eq('product_id', productId)
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
    if (data?.length) setReviews(data)
  }

  async function loadRelated(categoryId: string | null, excludeId: string) {
    if (!categoryId) return
    const { data } = await supabase
      .from('products')
      .select('*, product_images(*)')
      .eq('category_id', categoryId)
      .neq('id', excludeId)
      .eq('is_active', true)
      .limit(4)
    if (data?.length) setRelatedProducts(data)
  }

  function handleAddToCart() {
    if (!product) return
    const image = product.product_images?.find(img => img.is_primary) || product.product_images?.[0]
    addItem({
      product_id: product.id,
      name: product.name,
      price: product.price,
      compare_price: product.compare_price,
      image_url: image?.url || '',
      slug: product.slug,
      quantity,
      stock_quantity: product.stock_quantity,
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2500)
  }

  function handleBuyNow() {
    handleAddToCart()
    navigate('/checkout')
  }

  if (isLoading) {
    return (
      <div className="container-tight py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="skeleton aspect-square rounded-xl" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-10 w-1/3" />
            <div className="skeleton h-20 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) return <div className="container-tight py-20 text-center text-muted-foreground">Product not found.</div>

  const images = product.product_images || []
  const discount = product.compare_price ? getDiscountPercent(product.price, product.compare_price) : 0
  const activeImage = images[activeImageIndex]?.url || 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=700&q=80'

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="border-b border-border bg-card/30">
        <div className="container-tight py-3">
          <nav className="text-xs text-muted-foreground flex items-center gap-2 flex-wrap">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-foreground">Products</Link>
            {product.categories && (
              <>
                <span>/</span>
                <Link to={`/products?category=${product.categories.slug}`} className="hover:text-foreground">{product.categories.name}</Link>
              </>
            )}
            <span>/</span>
            <span className="text-foreground line-clamp-1 max-w-xs">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container-tight py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
          {/* Images */}
          <div className="space-y-3">
            <div className="relative bg-secondary border border-border rounded-2xl overflow-hidden aspect-square">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-contain p-4 transition-all duration-300"
              />
              {discount > 0 && (
                <div className="absolute top-3 left-3 badge-sale">{discount}% OFF</div>
              )}
              {product.stock_quantity === 0 && (
                <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                  <span className="text-muted-foreground font-medium">Out of Stock</span>
                </div>
              )}

              {/* Nav arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImageIndex(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-background/80 border border-border rounded-full flex items-center justify-center hover:bg-background"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setActiveImageIndex(i => (i + 1) % images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-background/80 border border-border rounded-full flex items-center justify-center hover:bg-background"
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImageIndex(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg border-2 overflow-hidden bg-secondary transition-all
                      ${i === activeImageIndex ? 'border-primary' : 'border-border hover:border-primary/40'}`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            {product.brand && <p className="text-xs text-primary font-semibold uppercase tracking-widest mb-2">{product.brand}</p>}
            <h1 className="font-heading text-2xl sm:text-3xl text-foreground mb-3 leading-tight">{product.name}</h1>

            {/* Rating */}
            {product.review_count > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <StarRating rating={product.rating} size={15} />
                <span className="text-sm text-muted-foreground">{product.rating.toFixed(1)} ({product.review_count} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-center gap-3 mb-4">
              <span className="font-bold text-3xl" style={{ color: 'hsl(var(--price-color))' }}>{formatCurrency(product.price)}</span>
              {product.compare_price && product.compare_price > product.price && (
                <>
                  <span className="price-original text-base">{formatCurrency(product.compare_price)}</span>
                  <span className="badge-sale">Save {discount}%</span>
                </>
              )}
            </div>

            {/* Short description */}
            {product.short_description && (
              <p className="text-muted-foreground text-sm leading-relaxed mb-5">{product.short_description}</p>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2 mb-5">
              {product.stock_quantity > 0 ? (
                <span className="flex items-center gap-1.5 text-sm text-success">
                  <Check size={14} /> In Stock ({product.stock_quantity} available)
                </span>
              ) : (
                <span className="text-sm text-destructive">Out of Stock</span>
              )}
              {product.sku && <span className="text-xs text-muted-foreground">SKU: {product.sku}</span>}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-5">
              <span className="text-sm text-muted-foreground">Quantity:</span>
              <div className="flex items-center border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-secondary transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock_quantity, q + 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-secondary transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button
                onClick={handleBuyNow}
                disabled={product.stock_quantity === 0}
                className="btn-primary flex-1 py-3 justify-center disabled:opacity-50"
              >
                <Zap size={16} /> Buy Now
              </button>
              <button
                onClick={handleAddToCart}
                disabled={product.stock_quantity === 0}
                className={`flex-1 py-3 rounded-md font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 border disabled:opacity-50
                  ${addedToCart ? 'border-success/40 bg-success/10 text-success' : 'border-primary/40 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground'}`}
              >
                <ShoppingCart size={16} />
                {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
              </button>
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`w-11 h-11 rounded-md border flex items-center justify-center transition-colors
                  ${isWishlisted ? 'border-destructive/40 bg-destructive/10 text-destructive' : 'border-border hover:border-destructive/40 text-muted-foreground hover:text-destructive'}`}
              >
                <Heart size={16} className={isWishlisted ? 'fill-current' : ''} />
              </button>
            </div>

            {/* Trust info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {[
                { icon: Truck, text: 'Free Delivery', sub: 'Orders over ৳5000' },
                { icon: ShieldCheck, text: '100% Authentic', sub: 'Guaranteed genuine' },
                { icon: RefreshCw, text: '7-Day Return', sub: 'Easy returns' },
              ].map(({ icon: Icon, text, sub }) => (
                <div key={text} className="flex items-center gap-2 p-2 bg-secondary rounded-lg">
                  <Icon size={14} className="text-primary flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-foreground">{text}</p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Share */}
            <button className="btn-ghost text-xs">
              <Share2 size={13} /> Share Product
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="surface mb-10">
          <div className="flex border-b border-border">
            {(['description', 'specs', 'reviews'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px capitalize
                  ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                {tab === 'specs' ? 'Specifications' : tab === 'reviews' ? `Reviews (${reviews.length})` : tab}
              </button>
            ))}
          </div>
          <div className="p-5 sm:p-6">
            {activeTab === 'description' && (
              <div className="prose prose-sm max-w-none">
                <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                  {product.description || 'No description available.'}
                </p>
              </div>
            )}
            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {product.specifications ? Object.entries(product.specifications).map(([key, val]) => (
                  <div key={key} className="flex items-start gap-4 py-2 border-b border-border last:border-0">
                    <span className="text-xs text-muted-foreground w-32 flex-shrink-0 pt-0.5">{key}</span>
                    <span className="text-xs text-foreground font-medium">{val}</span>
                  </div>
                )) : <p className="text-muted-foreground text-sm">No specifications available.</p>}
              </div>
            )}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map((review) => (
                    <div key={review.id} className="pb-4 border-b border-border last:border-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-primary/20 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                            {review.profiles?.full_name?.charAt(0) || 'U'}
                          </div>
                          <span className="text-sm font-medium text-foreground">{review.profiles?.full_name || 'Anonymous'}</span>
                          {review.is_verified && <span className="text-xs text-success flex items-center gap-0.5"><Check size={10} /> Verified</span>}
                        </div>
                        <span className="text-xs text-muted-foreground">{new Date(review.created_at).toLocaleDateString('en-GB')}</span>
                      </div>
                      <StarRating rating={review.rating} size={12} />
                      {review.title && <p className="text-sm font-medium text-foreground mt-1">{review.title}</p>}
                      {review.comment && <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="section-title mb-6">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
