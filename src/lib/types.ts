export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  image_url?: string
  sort_order: number
  is_active: boolean
}

export interface Product {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  price: number
  compare_price?: number
  sku?: string
  stock_quantity: number
  category_id?: string
  brand?: string
  tags?: string[]
  is_featured: boolean
  is_best_seller: boolean
  is_new_arrival: boolean
  is_active: boolean
  specifications?: Record<string, string>
  rating: number
  review_count: number
  created_at: string
  updated_at: string
  // Joined
  categories?: Category
  product_images?: ProductImage[]
}

export interface ProductImage {
  id: string
  product_id: string
  url: string
  alt_text?: string
  sort_order: number
  is_primary: boolean
}

export interface CartItem {
  product_id: string
  name: string
  price: number
  compare_price?: number
  image_url: string
  slug: string
  quantity: number
  stock_quantity: number
}

export interface Order {
  id: string
  order_number: string
  user_id?: string
  guest_email?: string
  guest_name?: string
  guest_phone?: string
  status: OrderStatus
  payment_method: PaymentMethod
  payment_status: PaymentStatus
  subtotal: number
  discount_amount: number
  shipping_cost: number
  tax_amount: number
  total_amount: number
  amount_paid: number
  amount_due?: number
  shipping_address: ShippingAddress
  notes?: string
  tracking_number?: string
  shipped_at?: string
  delivered_at?: string
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id?: string
  product_name: string
  product_image?: string
  product_sku?: string
  quantity: number
  unit_price: number
  total_price: number
}

export interface ShippingAddress {
  full_name: string
  phone: string
  address_line1: string
  address_line2?: string
  city: string
  state?: string
  postal_code?: string
  country: string
}

export interface Profile {
  id: string
  email?: string
  full_name?: string
  phone?: string
  avatar_url?: string
  role: 'customer' | 'admin'
  created_at: string
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
export type PaymentMethod = 'cod' | 'uddoktapay' | 'stripe'
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'failed' | 'refunded'

export interface Review {
  id: string
  product_id: string
  user_id?: string
  rating: number
  title?: string
  comment?: string
  is_verified: boolean
  created_at: string
  profiles?: { full_name: string }
}
