import { TrendingUp, Package, AlertCircle, XCircle, DollarSign, CheckCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { getProductStats } from '@/lib/products'

export default async function StatsCards() {
  let stats = { total: 0, active: 0, inactive: 0, totalValue: 0, lowStock: 0, outOfStock: 0 }
  try {
    stats = await getProductStats()
  } catch {}

  const cards = [
    { label: 'Total Produk', value: stats.total, icon: Package, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Produk Aktif', value: stats.active, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Total Nilai', value: formatCurrency(stats.totalValue), icon: DollarSign, color: 'text-violet-600 bg-violet-50' },
    { label: 'Stok Menipis', value: stats.lowStock, icon: AlertCircle, color: 'text-amber-600 bg-amber-50' },
    { label: 'Stok Habis', value: stats.outOfStock, icon: XCircle, color: 'text-red-600 bg-red-50' },
    { label: 'Tidak Aktif', value: stats.inactive, icon: TrendingUp, color: 'text-slate-600 bg-slate-100' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <div key={label} className="card p-4">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${color}`}>
            <Icon size={16} />
          </div>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          <p className="text-xs text-slate-500 mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  )
}
