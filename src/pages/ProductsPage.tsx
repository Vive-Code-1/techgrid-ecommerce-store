import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, SlidersHorizontal, ChevronDown, X, Grid3X3, List } from 'lucide-react'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ui/ProductCard'
import type { Product, Category } from '../lib/types'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
]

const PRICE_RANGES = [
  { label: 'Under ৳5,000', min: 0, max: 5000 },
  { label: '৳5,000 – ৳20,000', min: 5000, max: 20000 },
  { label: '৳20,000 – ৳50,000', min: 20000, max: 50000 },
  { label: '৳50,000 – ৳100,000', min: 50000, max: 100000 },
  { label: 'Over ৳100,000', min: 100000, max: 9999999 },
]

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)

  const search = searchParams.get('search') || ''
  const categorySlug = searchParams.get('category') || ''
  const filter = searchParams.get('filter') || ''
  const sort = searchParams.get('sort') || 'newest'
  const brand = searchParams.get('brand') || ''
  const priceMin = Number(searchParams.get('price_min') || 0)
  const priceMax = Number(searchParams.get('price_max') || 9999999)
  const page = Number(searchParams.get('page') || 1)
  const PAGE_SIZE = 12

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [search, categorySlug, filter, sort, brand, priceMin, priceMax, page])

  async function fetchCategories() {
    const { data } = await supabase.from('categories').select('*').eq('is_active', true).order('sort_order')
    if (data) setCategories(data)
  }

  async function fetchProducts() {
    setIsLoading(true)
    try {
      let query = supabase
        .from('products')
        .select('*, product_images(*)', { count: 'exact' })
        .eq('is_active', true)
        .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)

      if (search) query = query.ilike('name', `%${search}%`)
      if (brand) query = query.ilike('brand', `%${brand}%`)
      if (priceMin > 0) query = query.gte('price', priceMin)
      if (priceMax < 9999999) query = query.lte('price', priceMax)

      if (categorySlug) {
        const { data: cat } = await supabase.from('categories').select('id').eq('slug', categorySlug).single()
        if (cat) query = query.eq('category_id', cat.id)
      }

      if (filter === 'featured') query = query.eq('is_featured', true)
      else if (filter === 'best_seller') query = query.eq('is_best_seller', true)
      else if (filter === 'new_arrival') query = query.eq('is_new_arrival', true)

      if (sort === 'price_asc') query = query.order('price', { ascending: true })
      else if (sort === 'price_desc') query = query.order('price', { ascending: false })
      else if (sort === 'rating') query = query.order('rating', { ascending: false })
      else if (sort === 'popular') query = query.order('review_count', { ascending: false })
      else query = query.order('created_at', { ascending: false })

      const { data, count } = await query

      // Use demo data if DB is empty
      if (!data?.length) {
        const DEMO_PRODUCTS: Product[] = [
          { id: '1', name: 'Apple MacBook Pro 16" M3 Max', slug: 'macbook-pro-16-m3', price: 185000, compare_price: 210000, is_featured: true, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 15, brand: 'Apple', rating: 4.9, review_count: 128, created_at: '', updated_at: '', product_images: [{ id: '1', product_id: '1', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '2', name: 'Samsung Galaxy S25 Ultra 5G', slug: 'samsung-s25-ultra', price: 145000, compare_price: 160000, is_featured: true, is_best_seller: true, is_new_arrival: true, is_active: true, stock_quantity: 22, brand: 'Samsung', rating: 4.7, review_count: 89, created_at: '', updated_at: '', product_images: [{ id: '2', product_id: '2', url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '3', name: 'Sony WH-1000XM5 Headphones', slug: 'sony-wh1000xm5', price: 38000, compare_price: 45000, is_featured: false, is_best_seller: true, is_new_arrival: false, is_active: true, stock_quantity: 34, brand: 'Sony', rating: 4.8, review_count: 215, created_at: '', updated_at: '', product_images: [{ id: '3', product_id: '3', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '4', name: 'LG 27" 4K OLED Gaming Monitor', slug: 'lg-27-oled-gaming', price: 92000, compare_price: 110000, is_featured: true, is_best_seller: false, is_new_arrival: false, is_active: true, stock_quantity: 8, brand: 'LG', rating: 4.6, review_count: 56, created_at: '', updated_at: '', product_images: [{ id: '4', product_id: '4', url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '5', name: 'Logitech MX Master 3S Mouse', slug: 'logitech-mx-master-3s', price: 12500, compare_price: 15000, is_featured: false, is_best_seller: true, is_new_arrival: false, is_active: true, stock_quantity: 50, brand: 'Logitech', rating: 4.9, review_count: 342, created_at: '', updated_at: '', product_images: [{ id: '5', product_id: '5', url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '6', name: 'iPad Pro 12.9" M4', slug: 'ipad-pro-m4', price: 120000, compare_price: 135000, is_featured: true, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 12, brand: 'Apple', rating: 4.8, review_count: 74, created_at: '', updated_at: '', product_images: [{ id: '6', product_id: '6', url: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '7', name: 'ASUS ROG Zephyrus G16', slug: 'asus-rog-zephyrus-g16', price: 175000, compare_price: 195000, is_featured: false, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 7, brand: 'ASUS', rating: 4.7, review_count: 43, created_at: '', updated_at: '', product_images: [{ id: '7', product_id: '7', url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '8', name: 'Canon EOS R6 Mark II', slug: 'canon-eos-r6-mk2', price: 245000, compare_price: 270000, is_featured: false, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 5, brand: 'Canon', rating: 4.9, review_count: 31, created_at: '', updated_at: '', product_images: [{ id: '8', product_id: '8', url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '9', name: 'Dell XPS 15 OLED 2025', slug: 'dell-xps-15-oled', price: 155000, compare_price: 170000, is_featured: false, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 10, brand: 'Dell', rating: 4.6, review_count: 62, created_at: '', updated_at: '', product_images: [{ id: '9', product_id: '9', url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '10', name: 'Google Pixel 9 Pro XL', slug: 'google-pixel-9-pro', price: 98000, compare_price: 115000, is_featured: false, is_best_seller: false, is_new_arrival: true, is_active: true, stock_quantity: 18, brand: 'Google', rating: 4.5, review_count: 47, created_at: '', updated_at: '', product_images: [{ id: '10', product_id: '10', url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '11', name: 'AirPods Pro 3rd Gen', slug: 'airpods-pro-3', price: 32000, compare_price: 38000, is_featured: false, is_best_seller: true, is_new_arrival: false, is_active: true, stock_quantity: 40, brand: 'Apple', rating: 4.8, review_count: 189, created_at: '', updated_at: '', product_images: [{ id: '11', product_id: '11', url: 'https://images.unsplash.com/photo-1610438235354-a6ae5528385c?w=400&q=80', is_primary: true, sort_order: 0 }] },
          { id: '12', name: 'Razer DeathAdder V3 Pro', slug: 'razer-deathadder-v3', price: 18000, compare_price: 22000, is_featured: false, is_best_seller: false, is_new_arrival: false, is_active: true, stock_quantity: 25, brand: 'Razer', rating: 4.7, review_count: 95, created_at: '', updated_at: '', product_images: [{ id: '12', product_id: '12', url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&q=80', is_primary: true, sort_order: 0 }] },
        ]
        setProducts(DEMO_PRODUCTS)
        setTotal(DEMO_PRODUCTS.length)
      } else {
        setProducts(data)
        setTotal(count || 0)
      }
    } catch {
      setProducts([])
      setTotal(0)
    } finally {
      setIsLoading(false)
    }
  }

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    setSearchParams(params)
  }

  function clearAllFilters() {
    setSearchParams({})
  }

  const hasActiveFilters = search || categorySlug || filter || brand || priceMin > 0 || priceMax < 9999999
  const totalPages = Math.ceil(total / PAGE_SIZE)

  const FilterSidebar = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3">Categories</h4>
        <div className="space-y-1">
          <button
            onClick={() => updateFilter('category', '')}
            className={`w-full text-left text-sm px-3 py-1.5 rounded-md transition-colors ${!categorySlug ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateFilter('category', cat.slug)}
              className={`w-full text-left text-sm px-3 py-1.5 rounded-md transition-colors ${categorySlug === cat.slug ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3">Price Range</h4>
        <div className="space-y-1">
          {PRICE_RANGES.map((range) => (
            <button
              key={range.label}
              onClick={() => {
                updateFilter('price_min', range.min > 0 ? String(range.min) : '')
                updateFilter('price_max', range.max < 9999999 ? String(range.max) : '')
              }}
              className={`w-full text-left text-sm px-3 py-1.5 rounded-md transition-colors
                ${priceMin === range.min && priceMax === range.max ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3">Brand</h4>
        <div className="space-y-1">
          {['Apple', 'Samsung', 'Sony', 'LG', 'Logitech', 'ASUS', 'Dell', 'Razer', 'Canon', 'Google'].map((b) => (
            <button
              key={b}
              onClick={() => updateFilter('brand', brand === b ? '' : b)}
              className={`w-full text-left text-sm px-3 py-1.5 rounded-md transition-colors ${brand === b ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <button onClick={clearAllFilters} className="w-full btn-outline text-xs py-2 text-destructive border-destructive/50 hover:bg-destructive hover:text-destructive-foreground">
          Clear All Filters
        </button>
      )}
    </div>
  )

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-border bg-card/50">
        <div className="container-tight py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-heading text-foreground">
                {search ? `Search: "${search}"` : categorySlug ? categories.find(c => c.slug === categorySlug)?.name || 'Products' : filter === 'featured' ? 'Featured Products' : filter === 'best_seller' ? 'Best Sellers' : filter === 'new_arrival' ? 'New Arrivals' : 'All Products'}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">{total} products found</p>
            </div>
            <nav className="text-xs text-muted-foreground flex items-center gap-2">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <span>/</span>
              <span className="text-foreground">Products</span>
            </nav>
          </div>
        </div>
      </div>

      <div className="container-tight py-8">
        {/* Mobile filter toggle + sort */}
        <div className="flex items-center gap-3 mb-5 lg:hidden">
          <button
            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
            className="btn-outline py-2 px-3 text-sm flex-1"
          >
            <SlidersHorizontal size={15} /> Filters {hasActiveFilters && <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full">!</span>}
          </button>
          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="input-field py-2 flex-1"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Mobile Filters */}
        {isMobileFilterOpen && (
          <div className="lg:hidden bg-card border border-border rounded-xl p-5 mb-5 animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Filters</h3>
              <button onClick={() => setIsMobileFilterOpen(false)}><X size={16} /></button>
            </div>
            <FilterSidebar />
          </div>
        )}

        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="surface p-5 sticky top-24">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-foreground text-sm">Filters</h3>
                {hasActiveFilters && (
                  <button onClick={clearAllFilters} className="text-xs text-destructive hover:underline">Clear</button>
                )}
              </div>
              <FilterSidebar />
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="hidden lg:flex items-center justify-between mb-5">
              <div className="flex items-center gap-2 flex-wrap">
                {search && <span className="text-xs bg-primary/10 text-primary border border-primary/20 px-2 py-1 rounded-full flex items-center gap-1">"{search}" <button onClick={() => updateFilter('search', '')}><X size={10} /></button></span>}
                {categorySlug && <span className="text-xs bg-secondary text-foreground border border-border px-2 py-1 rounded-full flex items-center gap-1">{categorySlug} <button onClick={() => updateFilter('category', '')}><X size={10} /></button></span>}
                {brand && <span className="text-xs bg-secondary text-foreground border border-border px-2 py-1 rounded-full flex items-center gap-1">{brand} <button onClick={() => updateFilter('brand', '')}><X size={10} /></button></span>}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="input-field py-1.5 text-xs w-44"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'}`}><Grid3X3 size={16} /></button>
                <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md ${viewMode === 'list' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'}`}><List size={16} /></button>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl overflow-hidden">
                    <div className="skeleton aspect-square" />
                    <div className="p-3 space-y-2">
                      <div className="skeleton h-4 w-3/4" />
                      <div className="skeleton h-3 w-1/2" />
                      <div className="skeleton h-5 w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <Search size={40} className="text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-heading text-foreground mb-2">No products found</h3>
                <p className="text-muted-foreground text-sm mb-4">Try adjusting your filters or search terms</p>
                <button onClick={clearAllFilters} className="btn-primary">Clear Filters</button>
              </div>
            ) : (
              <>
                <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
                  {products.map((product, i) => (
                    <div key={product.id} className="animate-fade-in-up" style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}>
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <button
                      onClick={() => updateFilter('page', String(page - 1))}
                      disabled={page === 1}
                      className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40"
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => updateFilter('page', String(i + 1))}
                        className={`w-8 h-8 rounded-md text-sm transition-colors ${page === i + 1 ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => updateFilter('page', String(page + 1))}
                      disabled={page === totalPages}
                      className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
