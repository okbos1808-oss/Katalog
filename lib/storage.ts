import { supabase } from '@/lib/supabase'

const BUCKET_NAME = 'product-images'

/**
 * Upload file gambar ke Supabase Storage dan kembalikan public URL-nya.
 * File disimpan dengan nama unik (timestamp + random) supaya tidak bentrok.
 */
export async function uploadProductImage(file: File): Promise<string> {
  // Validasi tipe file
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (jpg, png, webp, dll)')
  }

  // Validasi ukuran file (maks 5MB)
  const MAX_SIZE = 5 * 1024 * 1024
  if (file.size > MAX_SIZE) {
    throw new Error('Ukuran gambar maksimal 5MB')
  }

  // Buat nama file unik supaya tidak saling menimpa
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    throw new Error(`Gagal upload gambar: ${error.message}`)
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName)
  return data.publicUrl
}

/**
 * Hapus gambar dari Supabase Storage berdasarkan public URL-nya.
 * Aman dipanggil meski URL bukan dari Supabase Storage (akan diabaikan).
 */
export async function deleteProductImage(imageUrl: string): Promise<void> {
  if (!imageUrl || !imageUrl.includes(`/storage/v1/object/public/${BUCKET_NAME}/`)) {
    return // Bukan file dari bucket kita (mungkin link eksternal), abaikan
  }

  const fileName = imageUrl.split(`/${BUCKET_NAME}/`).pop()
  if (!fileName) return

  await supabase.storage.from(BUCKET_NAME).remove([fileName])
}