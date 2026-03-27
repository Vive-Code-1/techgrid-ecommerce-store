import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingCart, Star, Heart } from 'lucide-react'
import { useCart } from '../../lib/cartStore'
import { formatCurrency, getDiscountPercent } from '../../lib/utils'
import type { Product } from '../../lib/types'

interface ProductCardProps {
  product: Product
  className?: string
}

export default function ProductCard({ product, className = '' }: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)
  const { addItem } = useCart()

  const primaryImage = product.product_images?.find((img) => img.is_primary)
  const imageUrl =
    primaryImage?.url ||
    product.product_images?.[0]?.url ||
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80'
  const discountPercent = product.compare_price
    ? getDiscountPercent(product.price, product.compare_price)
    : 0

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      product_id: product.id,
      name: product.name,
      price: product.price,
      compare_price: product.compare_price,
      image_url: imageUrl,
      slug: product.slug,
      quantity: 1,
      stock_quantity: product.stock_quantity,
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  return (
    <motion.div
      className={`card-product squircle ${className}`}
      whileHover={{
        y: -6,
        scale: 1.02,
        transition: { type: 'spring', stiffness: 400, damping: 22 },
      }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Glass shine overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          borderRadius: 'var(--r-xl)',
          background: 'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, transparent 50%)',
        }}
      />

      {/* Glow ring on hover — handled by CSS .card-product:hover */}

      {/* Badges */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1">
        {discountPercent > 0 && <span className="badge-sale">-{discountPercent}%</span>}
        {product.is_new_arrival && !discountPercent && <span className="badge-new">New</span>}
        {product.is_best_seller && <span className="badge-best">Top Seller</span>}
      </div>

      {/* Wishlist */}
      <button
        className="absolute top-3 right-3 z-20 w-8 h-8 flex items-center justify-center wishlist-btn transition-all duration-200 hover:scale-110"
        style={{
          background: 'hsl(var(--background)/0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--r-pill)',
        }}
        onClick={(e) => {
          e.preventDefault()
          setIsWishlisted(!isWishlisted)
        }}
        aria-label="Wishlist"
      >
        <Heart
          size={13}
          className={isWishlisted ? 'fill-current text-red-400' : 'text-muted-foreground'}
        />
      </button>

      <Link to={`/products/${product.slug}`} className="block relative z-10">
        {/* Image area — clip to top rounded corners of card */}
        <div
          className="relative overflow-hidden bg-secondary/50 aspect-square"
          style={{ borderRadius: 'var(--r-xl) var(--r-xl) 0 0', contain: 'layout' }}
        >
          <motion.img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            loading="lazy"
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
          {product.stock_quantity === 0 && (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'hsl(var(--background)/0.7)' }}
            >
              <span className="text-muted-foreground text-sm font-medium">Out of Stock</span>
            </div>
          )}

          {/* Bottom image fade */}
          <div
            className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
            style={{ background: 'linear-gradient(to top, hsl(var(--card)/0.9), transparent)' }}
          />
        </div>

        {/* Info */}
        <div className="p-3.5">
          {product.brand && (
            <p className="text-xs text-muted-foreground mb-0.5 uppercase tracking-widest font-semibold">
              {product.brand}
            </p>
          )}
          <h3 className="text-sm font-semibold text-foreground leading-snug mb-2 line-clamp-2 font-body group-hover:text-primary transition-colors duration-200">
            {product.name}
          </h3>

          {product.review_count > 0 && (
            <div className="flex items-center gap-1 mb-2.5">
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={11}
                    className={
                      i < Math.round(product.rating)
                        ? 'star-filled fill-current'
                        : 'star-empty fill-current'
                    }
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">({product.review_count})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="price-tag">{formatCurrency(product.price)}</span>
            {product.compare_price && product.compare_price > product.price && (
              <span className="price-original">{formatCurrency(product.compare_price)}</span>
            )}
          </div>
        </div>
      </Link>

      {/* Add to cart */}
      <div className="px-3.5 pb-3.5 relative z-10">
        <motion.button
          onClick={handleAddToCart}
          disabled={product.stock_quantity === 0}
          className="w-full py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
          style={{
            borderRadius: 'var(--r-lg)',
            transition: 'background 0.2s, color 0.2s, border-color 0.2s',
            ...(addedToCart
              ? {
                  background: 'hsl(var(--success)/0.15)',
                  color: 'hsl(var(--success))',
                  border: '1px solid hsl(var(--success)/0.3)',
                }
              : product.stock_quantity === 0
              ? {
                  background: 'hsl(var(--muted))',
                  color: 'hsl(var(--muted-foreground))',
                  border: '1px solid var(--glass-border)',
                  cursor: 'not-allowed',
                }
              : {
                  background: 'hsl(var(--primary)/0.1)',
                  color: 'hsl(var(--primary))',
                  border: '1px solid hsl(var(--primary)/0.3)',
                }),
          }}
          whileHover={
            !addedToCart && product.stock_quantity > 0
              ? { scale: 1.02 }
              : {}
          }
          whileTap={product.stock_quantity > 0 ? { scale: 0.97 } : {}}
          onMouseEnter={(e) => {
            if (!addedToCart && product.stock_quantity > 0) {
              const el = e.currentTarget
              el.style.background = 'hsl(var(--primary))'
              el.style.color = 'white'
              el.style.borderColor = 'hsl(var(--primary))'
              el.style.boxShadow = '0 4px 12px hsl(var(--primary)/0.4)'
            }
          }}
          onMouseLeave={(e) => {
            if (!addedToCart && product.stock_quantity > 0) {
              const el = e.currentTarget
              el.style.background = 'hsl(var(--primary)/0.1)'
              el.style.color = 'hsl(var(--primary))'
              el.style.borderColor = 'hsl(var(--primary)/0.3)'
              el.style.boxShadow = ''
            }
          }}
        >
          <ShoppingCart size={13} />
          {addedToCart ? 'Added!' : product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
        </motion.button>
      </div>
    </motion.div>
  )
}
