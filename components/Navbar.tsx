'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingBag, LayoutDashboard, Package, Plus } from 'lucide-react'
import clsx from 'clsx'

export default function Navbar() {
  const pathname = usePathname()

  const links = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/products', label: 'Produk', icon: Package },
    { href: '/catalog', label: 'Katalog', icon: ShoppingBag },
  ]

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <ShoppingBag size={16} className="text-white" />
              </div>
              <span className="font-semibold text-slate-900 text-sm">TokoProduk</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {links.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-2 text-sm rounded-lg font-medium transition-colors',
                    pathname === href
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  )}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <Link href="/products/new" className="btn-primary">
            <Plus size={15} />
            Tambah Produk
          </Link>
        </div>
      </div>
    </header>
  )
}
