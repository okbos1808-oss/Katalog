export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateString))
}

export function getStockStatus(stock: number): { label: string; color: string } {
  if (stock === 0) return { label: 'Habis', color: 'text-red-600 bg-red-50 border-red-200' }
  if (stock <= 5) return { label: 'Menipis', color: 'text-amber-600 bg-amber-50 border-amber-200' }
  return { label: 'Tersedia', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' }
}
