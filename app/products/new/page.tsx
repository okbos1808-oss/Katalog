'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import Navbar from '@/components/Navbar'
import ProductForm from '@/components/ProductForm'
import { createProduct } from '@/lib/products'
import type { ProductInsert } from '@/types/product'

export default function NewProductPage() {
  const router = useRouter()

  const handleSubmit = async (data: ProductInsert) => {
    await createProduct(data)
    router.push('/products')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <Link href="/products" className="hover:text-slate-700">Produk</Link>
          <ChevronRight size={14} />
          <span className="text-slate-900 font-medium">Tambah Produk</span>
        </nav>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Tambah Produk Baru</h1>
        <ProductForm onSubmit={handleSubmit} />
      </main>
    </div>
  )
}
