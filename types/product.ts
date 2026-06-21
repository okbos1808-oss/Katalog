// `Category` sekarang alias string biasa — kategori dikelola dinamis lewat tabel `categories`
// di Supabase, bukan lagi daftar tetap di kode. Ini supaya kompatibel dengan kode lain
// yang masih memakai tipe `Category` (tidak perlu ubah file lain).
export type Category = string

export interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  category: Category
  image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type ProductInsert = Omit<Product, 'id' | 'created_at' | 'updated_at'>
export type ProductUpdate = Partial<ProductInsert>

export interface ProductFilters {
  search?: string
  category?: Category | 'Semua'
  sortBy?: 'name' | 'price' | 'stock' | 'created_at'
  sortOrder?: 'asc' | 'desc'
  isActive?: boolean
}