import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://pzybeqirhqfakvbockke.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB6eWJlcWlyaHFmYWt2Ym9ja2tlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MzQzMjAsImV4cCI6MjA5MDIxMDMyMH0.MlbDWqhUX7IYXi5wN4wdkK10z-DYlJSxxIX88YYHUAg'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  categories: {
    id: string
    name: string
    slug: string
    description: string | null
    image_url: string | null
    parent_id: string | null
    sort_order: number
    is_active: boolean
    created_at: string
  }
  products: {
    id: string
    name: string
    slug: string
    description: string | null
    short_description: string | null
    price: number
    compare_price: number | null
    sku: string | null
    stock_quantity: number
    category_id: string | null
    brand: string | null
    tags: string[] | null
    is_featured: boolean
    is_best_seller: boolean
    is_new_arrival: boolean
    is_active: boolean
    specifications: Record<string, string> | null
    rating: number
    review_count: number
    created_at: string
    updated_at: string
  }
  orders: {
    id: string
    order_number: string
    user_id: string | null
    guest_email: string | null
    status: string
    payment_method: string
    payment_status: string
    subtotal: number
    total_amount: number
    amount_paid: number
    shipping_address: Record<string, string>
    created_at: string
  }
}
