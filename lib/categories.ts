import { supabase } from '@/lib/supabase'
import type { CategoryRow, CategoryInsert } from '@/types/category'

export async function getCategories(): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createCategory(payload: CategoryInsert): Promise<CategoryRow> {
  const name = payload.name.trim()
  if (!name) throw new Error('Nama kategori wajib diisi')

  const { data, error } = await supabase
    .from('categories')
    .insert({ name })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') throw new Error('Kategori dengan nama ini sudah ada')
    throw new Error(error.message)
  }
  return data
}

export async function updateCategory(id: string, name: string): Promise<CategoryRow> {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Nama kategori wajib diisi')

  const { data, error } = await supabase
    .from('categories')
    .update({ name: trimmed })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') throw new Error('Kategori dengan nama ini sudah ada')
    throw new Error(error.message)
  }
  return data
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/**
 * Cek berapa banyak produk yang masih memakai nama kategori tertentu.
 * Dipakai untuk memperingatkan user sebelum menghapus kategori yang masih dipakai.
 */
export async function countProductsByCategory(categoryName: string): Promise<number> {
  const { count, error } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('category', categoryName)

  if (error) throw new Error(error.message)
  return count ?? 0
}