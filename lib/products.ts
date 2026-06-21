import { supabase } from './supabase'
import type { Product, ProductInsert, ProductUpdate, ProductFilters } from '@/types/product'

export async function getProducts(filters?: ProductFilters): Promise<Product[]> {
  let query = supabase.from('products').select('*')

  if (filters?.search) {
    query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
  }

  if (filters?.category && filters.category !== 'Semua') {
    query = query.eq('category', filters.category)
  }

  if (filters?.isActive !== undefined) {
    query = query.eq('is_active', filters.isActive)
  }

  const sortBy = filters?.sortBy || 'created_at'
  const ascending = filters?.sortOrder === 'asc'
  query = query.order(sortBy, { ascending })

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data as Product[]
}

export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw new Error(error.message)
  }
  return data as Product
}

export async function createProduct(product: ProductInsert): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert([product])
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Product
}

export async function updateProduct(id: string, updates: ProductUpdate): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Product
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function toggleProductStatus(id: string, isActive: boolean): Promise<Product> {
  return updateProduct(id, { is_active: isActive })
}

export async function getProductStats() {
  const { data, error } = await supabase.from('products').select('price, stock, is_active, category')
  if (error) throw new Error(error.message)

  const products = data as Pick<Product, 'price' | 'stock' | 'is_active' | 'category'>[]
  const total = products.length
  const active = products.filter(p => p.is_active).length
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0)
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= 5).length
  const outOfStock = products.filter(p => p.stock === 0).length

  return { total, active, inactive: total - active, totalValue, lowStock, outOfStock }
}
