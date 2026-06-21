'use client'
import { useState, useEffect, useCallback } from 'react'
import { Search, SlidersHorizontal, LayoutGrid, List, ShoppingBag } from 'lucide-react'
import Navbar from '@/components/Navbar'
import ProductCard from '@/components/ProductCard'
import { getProducts } from '@/lib/products'
import { getCategories } from '@/lib/categories'
import { formatCurrency, getStockStatus } from '@/lib/utils'
import type { Product, ProductFilters } from '@/types/product'
import Link from 'next/link'

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [categoryList, setCategoryList] = useState<string[]>(['Semua'])
  const [filters, setFilters] = useState<ProductFilters>({
    search: '', category: 'Semua', sortBy: 'created_at', sortOrder: 'desc', isActive: true
  })

  // Load kategori dinamis dari database
  useEffect(() => {
    getCategories()
      .then(data => setCategoryList(['Semua', ...data.map(c => c.name)]))
      .catch(() => {})
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getProducts(filters)
      setProducts(data)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-3 mb-2">
            <ShoppingBag size={24} />
            <h1 className="text-2xl font-bold">Katalog Produk</h1>
          </div>
          <p className="text-indigo-200 text-sm mb-6">Temukan produk pilihan terbaik kami</p>
          <div className="relative max-w-lg">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={e => setFilters(p => ({ ...p, search: e.target.value }))}
              placeholder="Cari produk..."
              className="w-full pl-10 pr-4 py-2.5 bg-white text-slate-900 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg"
            />
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categoryList.map(cat => (
              <button
                key={cat}
                onClick={() => setFilters(p => ({ ...p, category: cat }))}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  filters.category === cat
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <SlidersHorizontal size={13} />
              <select
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={e => {
                  const [sortBy, sortOrder] = e.target.value.split('-') as [ProductFilters['sortBy'], 'asc' | 'desc']
                  setFilters(p => ({ ...p, sortBy, sortOrder }))
                }}
                className="input-field py-1.5 text-xs w-auto"
              >
                <option value="created_at-desc">Terbaru</option>
                <option value="price-asc">Harga: Terendah</option>
                <option value="price-desc">Harga: Tertinggi</option>
                <option value="name-asc">Nama A-Z</option>
              </select>
            </div>
            <div className="flex rounded-lg border border-slate-200 overflow-hidden">
              <button onClick={() => setView('grid')} className={`p-2 ${view === 'grid' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>
                <LayoutGrid size={14} />
              </button>
              <button onClick={() => setView('list')} className={`p-2 ${view === 'list' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>
                <List size={14} />
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card h-72 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag size={48} className="mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500 font-medium">Produk tidak ditemukan</p>
            <p className="text-slate-400 text-sm mt-1">Coba ubah kata kunci atau filter</p>
          </div>
        ) : view === 'grid' ? (
          <>
            <p className="text-xs text-slate-500 mb-4">{products.length} produk ditemukan</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {products.map(p => {
              const stock = getStockStatus(p.stock)
              return (
                <div key={p.id} className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0">
                    {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">{p.name}</h3>
                    <p className="text-sm text-slate-500 line-clamp-1 mt-0.5">{p.description}</p>
                    <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md font-medium mt-1 inline-block">{p.category}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold text-indigo-700">{formatCurrency(p.price)}</p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${stock.color}`}>{stock.label}</span>
                  </div>
                  <Link href={`/catalog/${p.id}`} className="btn-secondary text-xs">Detail</Link>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}