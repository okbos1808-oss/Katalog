'use client'
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, Save, Tag, Loader2, ArrowLeft } from 'lucide-react'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  countProductsByCategory,
} from '@/lib/categories'
import type { CategoryRow } from '@/types/category'

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Form tambah kategori baru
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)

  // Edit inline
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  // Hapus
  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null)
  const [productCount, setProductCount] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadCategories = async () => {
    setLoading(true)
    try {
      const data = await getCategories()
      setCategories(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat kategori')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setError('')
    setAdding(true)
    try {
      const created = await createCategory({ name: newName })
      setCategories(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)))
      setNewName('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah kategori')
    } finally {
      setAdding(false)
    }
  }

  const startEdit = (cat: CategoryRow) => {
    setEditingId(cat.id)
    setEditValue(cat.name)
    setError('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditValue('')
  }

  const handleSaveEdit = async (id: string) => {
    if (!editValue.trim()) return
    setError('')
    setSavingEdit(true)
    try {
      const updated = await updateCategory(id, editValue)
      setCategories(prev =>
        prev.map(c => (c.id === id ? updated : c)).sort((a, b) => a.name.localeCompare(b.name))
      )
      cancelEdit()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan')
    } finally {
      setSavingEdit(false)
    }
  }

  const openDeleteConfirm = async (cat: CategoryRow) => {
    setDeleteTarget(cat)
    setProductCount(null)
    try {
      const count = await countProductsByCategory(cat.name)
      setProductCount(count)
    } catch {
      setProductCount(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteCategory(deleteTarget.id)
      setCategories(prev => prev.filter(c => c.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus kategori')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Tag size={20} />
            Kelola Kategori
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Tambah, ubah, atau hapus kategori produk. Perubahan akan langsung muncul di form produk.
          </p>
        </div>
        <a
          href="/products/new"
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shrink-0"
        >
          <ArrowLeft size={15} />
          Kembali
        </a>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <X size={15} className="shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleAdd} className="card p-4 flex items-center gap-2">
        <input
          type="text"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="Nama kategori baru..."
          className="input-field flex-1"
        />
        <button type="submit" disabled={adding || !newName.trim()} className="btn-primary shrink-0">
          {adding ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
          Tambah
        </button>
      </form>

      <div className="card divide-y divide-slate-100">
        {loading ? (
          <p className="p-6 text-center text-sm text-slate-500">Memuat kategori...</p>
        ) : categories.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">Belum ada kategori.</p>
        ) : (
          categories.map(cat => (
            <div key={cat.id} className="flex items-center gap-2 p-3">
              {editingId === cat.id ? (
                <>
                  <input
                    type="text"
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    className="input-field flex-1"
                    autoFocus
                  />
                  <button
                    onClick={() => handleSaveEdit(cat.id)}
                    disabled={savingEdit || !editValue.trim()}
                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg shrink-0"
                    title="Simpan"
                  >
                    {savingEdit ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg shrink-0"
                    title="Batal"
                  >
                    <X size={16} />
                  </button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm text-slate-700">{cat.name}</span>
                  <button
                    onClick={() => startEdit(cat)}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg shrink-0"
                    title="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => openDeleteConfirm(cat)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0"
                    title="Hapus"
                  >
                    <Trash2 size={15} />
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal konfirmasi hapus */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-semibold text-slate-800">Hapus kategori "{deleteTarget.name}"?</h3>

            {productCount === null ? (
              <p className="text-sm text-slate-500">Mengecek pemakaian kategori...</p>
            ) : productCount > 0 ? (
              <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                Kategori ini masih dipakai oleh <strong>{productCount} produk</strong>. Produk tersebut
                tidak akan terhapus, tapi kategorinya akan tetap menyimpan nama lama meski sudah dihapus
                dari daftar ini. Sebaiknya ubah dulu kategori produk-produk tersebut.
              </p>
            ) : (
              <p className="text-sm text-slate-500">Kategori ini tidak dipakai produk manapun. Aman untuk dihapus.</p>
            )}

            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="btn-secondary">
                Batal
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 disabled:opacity-50"
              >
                {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}