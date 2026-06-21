'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Save, X, ImageIcon, Upload, Loader2, Link as LinkIcon, Settings } from 'lucide-react'
import type { Product, ProductInsert } from '@/types/product'
import { uploadProductImage } from '@/lib/storage'
import { getCategories } from '@/lib/categories'
import type { CategoryRow } from '@/types/category'

interface ProductFormProps {
  initialData?: Product
  onSubmit: (data: ProductInsert) => Promise<void>
}

export default function ProductForm({ initialData, onSubmit }: ProductFormProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload')
  const [categories, setCategories] = useState<CategoryRow[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [form, setForm] = useState<ProductInsert>({
    name: initialData?.name ?? '',
    description: initialData?.description ?? '',
    price: initialData?.price ?? 0,
    stock: initialData?.stock ?? 0,
    category: initialData?.category ?? 'Lainnya',
    image_url: initialData?.image_url ?? '',
    is_active: initialData?.is_active ?? true,
  })

  const set = (field: keyof ProductInsert, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }))

  useEffect(() => {
    getCategories()
      .then(data => {
        setCategories(data)
        // Jika produk baru dan kategori belum diset, default ke kategori pertama yang ada
        if (!initialData && data.length > 0) {
          setForm(prev => ({ ...prev, category: prev.category || data[0].name }))
        }
      })
      .catch(err => setError(err instanceof Error ? err.message : 'Gagal memuat kategori'))
      .finally(() => setCategoriesLoading(false))
  }, [])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')
    setUploading(true)
    try {
      const publicUrl = await uploadProductImage(file)
      set('image_url', publicUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal upload gambar')
    } finally {
      setUploading(false)
      // Reset input supaya bisa pilih file yang sama lagi kalau perlu
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Nama produk wajib diisi')
    if (form.price < 0) return setError('Harga tidak boleh negatif')
    if (form.stock < 0) return setError('Stok tidak boleh negatif')
    setError('')
    setLoading(true)
    try {
      await onSubmit(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <X size={15} className="shrink-0" />
          {error}
        </div>
      )}

      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Informasi Produk</h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Nama Produk <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="Masukkan nama produk"
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Deskripsi</label>
          <textarea
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Deskripsi produk..."
            rows={4}
            className="input-field resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Harga (Rp) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.price}
              onChange={e => set('price', Number(e.target.value))}
              min={0}
              placeholder="0"
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Stok <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={form.stock}
              onChange={e => set('stock', Number(e.target.value))}
              min={0}
              placeholder="0"
              className="input-field"
              required
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-slate-700">Kategori</label>
            <a
              href="/categories"
              className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700"
              target="_blank"
            >
              <Settings size={12} />
              Kelola kategori
            </a>
          </div>
          <select
            value={form.category}
            onChange={e => set('category', e.target.value)}
            className="input-field"
            disabled={categoriesLoading}
          >
            {categoriesLoading && <option>Memuat kategori...</option>}
            {!categoriesLoading && categories.length === 0 && (
              <option value="">Belum ada kategori — tambah dulu</option>
            )}
            {categories.map(cat => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Gambar & Status</h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5"><ImageIcon size={14} />Gambar Produk</span>
          </label>

          {/* Toggle: Upload File vs Paste URL */}
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => setImageMode('upload')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                imageMode === 'upload' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Upload size={13} />
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setImageMode('url')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                imageMode === 'url' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <LinkIcon size={13} />
              Tempel Link
            </button>
          </div>

          {imageMode === 'upload' ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:text-sm file:font-medium hover:file:bg-indigo-100 disabled:opacity-50"
              />
              {uploading && (
                <p className="flex items-center gap-1.5 text-sm text-slate-500 mt-2">
                  <Loader2 size={14} className="animate-spin" />
                  Mengunggah gambar...
                </p>
              )}
              <p className="text-xs text-slate-400 mt-1.5">Format: JPG, PNG, WEBP. Maks 5MB.</p>
            </div>
          ) : (
            <input
              type="url"
              value={form.image_url ?? ''}
              onChange={e => set('image_url', e.target.value)}
              placeholder="https://example.com/gambar.jpg"
              className="input-field"
            />
          )}

          {form.image_url && (
            <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 w-32 h-32 relative">
              <img
                src={form.image_url}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={e => (e.currentTarget.style.display = 'none')}
              />
              <button
                type="button"
                onClick={() => set('image_url', '')}
                className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-1"
                title="Hapus gambar"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
          <div>
            <p className="text-sm font-medium text-slate-700">Status Produk</p>
            <p className="text-xs text-slate-500 mt-0.5">Produk aktif akan tampil di katalog</p>
          </div>
          <button
            type="button"
            onClick={() => set('is_active', !form.is_active)}
            className={`relative inline-flex h-6 w-11 rounded-full transition-colors ${form.is_active ? 'bg-indigo-600' : 'bg-slate-300'}`}
          >
            <span className={`inline-block w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform mt-0.5 ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="btn-secondary">
          <X size={15} />
          Batal
        </button>
        <button type="submit" disabled={loading || uploading} className="btn-primary">
          <Save size={15} />
          {loading ? 'Menyimpan...' : 'Simpan Produk'}
        </button>
      </div>
    </form>
  )
}