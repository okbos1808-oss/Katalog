'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ShoppingCart, Tag, Package2, AlertCircle, Loader2, MessageCircle } from 'lucide-react'
import Navbar from '@/components/Navbar'
import { getProductById } from '@/lib/products'
import { formatCurrency, formatDate, getStockStatus } from '@/lib/utils'
import type { Product } from '@/types/product'

const WA_NUMBER = '6282274403389'

export default function CatalogDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    getProductById(id)
      .then(setProduct)
      .finally(() => setLoading(false))
  }, [id])

  const handleOrderWA = () => {
    if (!product) return
    const total = formatCurrency(product.price * qty)
    const msg = [
      `Halo, saya ingin memesan produk berikut:`,
      ``,
      `🛍️ *${product.name}*`,
      `🏷️ Kategori: ${product.category}`,
      `💰 Harga satuan: ${formatCurrency(product.price)}`,
      `📦 Jumlah: ${qty} pcs`,
      `💵 Total: ${total}`,
      ``,
      product.description ? `📝 Deskripsi: ${product.description}` : '',
      ``,
      `Mohon konfirmasi ketersediaan dan informasi pengiriman. Terima kasih!`,
    ].filter(Boolean).join('\n')

    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`
    window.open(url, '_blank')
  }

  if (loading) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex items-center justify-center py-24">
        <Loader2 size={32} className="animate-spin text-indigo-600" />
      </div>
    </div>
  )

  if (!product) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <Package2 size={48} className="mx-auto mb-3 text-slate-300" />
        <p className="text-slate-500 text-lg mb-4">Produk tidak ditemukan</p>
        <Link href="/catalog" className="btn-primary">Kembali ke katalog</Link>
      </div>
    </div>
  )

  const stock = getStockStatus(product.stock)
  const isOutOfStock = product.stock === 0

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/catalog" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6 w-fit">
          <ChevronLeft size={16} />
          Kembali ke katalog
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Gambar */}
          <div className="aspect-square rounded-2xl bg-slate-100 overflow-hidden">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package2 size={80} className="text-slate-300" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md font-medium mb-2">
                <Tag size={11} />
                {product.category}
              </span>
              <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
            </div>

            <div className="text-3xl font-bold text-indigo-700">{formatCurrency(product.price)}</div>

            <span className={`inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full border ${stock.color}`}>
              {isOutOfStock ? <AlertCircle size={14} /> : <Package2 size={14} />}
              Stok: {product.stock} ({stock.label})
            </span>

            {product.description && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-1.5">Deskripsi</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Pilih jumlah */}
            {!isOutOfStock && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Jumlah</h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-lg font-medium flex items-center justify-center"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-semibold text-slate-800">{qty}</span>
                  <button
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-lg font-medium flex items-center justify-center"
                  >
                    +
                  </button>
                  <span className="text-xs text-slate-400">maks. {product.stock}</span>
                </div>
                {qty > 1 && (
                  <p className="text-sm text-slate-500 mt-2">
                    Total: <span className="font-semibold text-indigo-700">{formatCurrency(product.price * qty)}</span>
                  </p>
                )}
              </div>
            )}

            <div className="border-t border-slate-100 pt-4">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Ditambahkan</dt>
                  <dd className="text-slate-900 font-medium">{formatDate(product.created_at)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Diperbarui</dt>
                  <dd className="text-slate-900 font-medium">{formatDate(product.updated_at)}</dd>
                </div>
              </dl>
            </div>

            {/* Tombol pesan via WA */}
            <button
              onClick={handleOrderWA}
              disabled={isOutOfStock}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-base font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: isOutOfStock ? undefined : '#25D366' }}
            >
              {isOutOfStock ? (
                <>
                  <ShoppingCart size={18} />
                  Stok Habis
                </>
              ) : (
                <>
                  <MessageCircle size={18} />
                  Pesan via WhatsApp
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}