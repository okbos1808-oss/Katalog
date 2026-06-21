'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, Filter, Package, ChevronUp, ChevronDown } from 'lucide-react'
import Navbar from '@/components/Navbar'
import DeleteModal from '@/components/DeleteModal'
import { getProducts, deleteProduct, toggleProductStatus } from '@/lib/products'
import { formatCurrency, getStockStatus } from '@/lib/utils'
import type { Product, ProductFilters, Category } from '@/types/product'
import clsx from 'clsx'

const CATEGORIES = ['Semua', 'Elektronik', 'Fashion', 'Makanan', 'Kesehatan', 'Rumah Tangga', 'Olahraga', 'Lainnya'] as const

export default function ProductsPage() {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [filters, setFilters] = useState<ProductFilters>({ search: '', category: 'Semua', sortBy: 'created_at', sortOrder: 'desc' })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getProducts(filters)
      setProducts(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      await deleteProduct(deleteTarget.id)
      setDeleteTarget(null)
      load()
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleToggle = async (p: Product) => {
    try {
      await toggleProductStatus(p.id, !p.is_active)
      load()
    } catch (e) { console.error(e) }
  }

  const setSort = (field: ProductFilters['sortBy']) => {
    setFilters(prev => ({
      ...prev,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }))
  }

  const SortIcon = ({ field }: { field: ProductFilters['sortBy'] }) => {
    if (filters.sortBy !== field) return <ChevronUp size={12} className="text-slate-300" />
    return filters.sortOrder === 'asc' ? <ChevronUp size={12} className="text-indigo-500" /> : <ChevronDown size={12} className="text-indigo-500" />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Manajemen Produk</h1>
            <p className="text-sm text-slate-500 mt-1">{products.length} produk ditemukan</p>
          </div>
          <Link href="/products/new" className="btn-primary">
            <Plus size={15} />
            Tambah Produk
          </Link>
        </div>

        <div className="card p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama atau deskripsi produk..."
                value={filters.search}
                onChange={e => setFilters(p => ({ ...p, search: e.target.value }))}
                className="input-field pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-slate-400" />
              <select
                value={filters.category}
                onChange={e => setFilters(p => ({ ...p, category: e.target.value as Category | 'Semua' }))}
                className="input-field w-auto"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <div className="p-12 text-center">
              <Package size={40} className="mx-auto mb-3 text-slate-300" />
              <p className="text-slate-500 text-sm">Tidak ada produk ditemukan</p>
              <Link href="/products/new" className="btn-primary mt-4 inline-flex">
                <Plus size={15} /> Tambah Produk
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left px-4 py-3 font-medium text-slate-600 w-12">#</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Produk</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Kategori</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600 cursor-pointer hover:text-slate-900" onClick={() => setSort('price')}>
                      <span className="flex items-center gap-1">Harga <SortIcon field="price" /></span>
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600 cursor-pointer hover:text-slate-900" onClick={() => setSort('stock')}>
                      <span className="flex items-center gap-1">Stok <SortIcon field="stock" /></span>
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                    <th className="text-right px-4 py-3 font-medium text-slate-600">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p, i) => {
                    const stock = getStockStatus(p.stock)
                    return (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-slate-400 text-xs">{i + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0">
                              {p.image_url ? (
                                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" onError={e => (e.currentTarget.style.display = 'none')} />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package size={14} className="text-slate-400" />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 line-clamp-1">{p.name}</p>
                              <p className="text-xs text-slate-400 line-clamp-1">{p.description || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-medium">{p.category}</span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{formatCurrency(p.price)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${stock.color}`}>{p.stock} • {stock.label}</span>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => handleToggle(p)} className={clsx('flex items-center gap-1.5 text-xs font-medium transition-colors', p.is_active ? 'text-emerald-600 hover:text-emerald-700' : 'text-slate-400 hover:text-slate-600')}>
                            {p.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                            {p.is_active ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link href={`/products/${p.id}/edit`} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                              <Edit2 size={14} />
                            </Link>
                            <button onClick={() => setDeleteTarget(p)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {deleteTarget && (
        <DeleteModal
          productName={deleteTarget.name}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      )}
    </div>
  )
}
