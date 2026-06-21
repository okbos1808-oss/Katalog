'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Loader2 } from 'lucide-react'
import Navbar from '@/components/Navbar'
import ProductForm from '@/components/ProductForm'
import { getProductById, updateProduct } from '@/lib/products'
import type { Product, ProductInsert } from '@/types/product'

export default function EditProductPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    getProductById(id)
      .then(p => { if (!p) setNotFound(true); else setProduct(p) })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  const handleSubmit = async (data: ProductInsert) => {
    await updateProduct(id, data)
    router.push('/products')
    router.refresh()
  }

  if (loading) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex items-center justify-center py-24">
        <Loader2 size={32} className="animate-spin text-indigo-600" />
      </div>
    </div>
  )

  if (notFound || !product) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-slate-500 text-lg mb-4">Produk tidak ditemukan</p>
        <Link href="/products" className="btn-primary">Kembali ke daftar produk</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <Link href="/products" className="hover:text-slate-700">Produk</Link>
          <ChevronRight size={14} />
          <span className="text-slate-900 font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Edit Produk</h1>
        <ProductForm initialData={product} onSubmit={handleSubmit} />
      </main>
    </div>
  )
}
