'use client'
import Link from 'next/link'
import { ShoppingCart, Eye, Tag, Package2 } from 'lucide-react'
import { formatCurrency, getStockStatus } from '@/lib/utils'
import type { Product } from '@/types/product'

export default function ProductCard({ product }: { product: Product }) {
  const stock = getStockStatus(product.stock)

  return (
    <div className="card group hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col">
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={e => {
              e.currentTarget.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center"><svg class="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg></div>`
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package2 size={48} className="text-slate-300" />
          </div>
        )}
        <span className={`absolute top-2 right-2 text-xs font-medium px-2 py-0.5 rounded-full border ${stock.color}`}>
          {stock.label}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-2 flex-1">{product.name}</h3>
        </div>

        <span className="inline-flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md font-medium w-fit mb-2">
          <Tag size={10} />
          {product.category}
        </span>

        {product.description && (
          <p className="text-xs text-slate-500 line-clamp-2 mb-3 flex-1">{product.description}</p>
        )}

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
          <div>
            <p className="text-lg font-bold text-indigo-700">{formatCurrency(product.price)}</p>
            <p className="text-xs text-slate-400">Stok: {product.stock}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Link href={`/catalog/${product.id}`} className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Lihat detail">
              <Eye size={15} />
            </Link>
            <button className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Tambah ke keranjang" disabled={product.stock === 0}>
              <ShoppingCart size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
