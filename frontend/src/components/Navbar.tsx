import { Link, useNavigate } from 'react-router-dom'
import { homePathFor } from '../auth/roleRoutes'
import { useAuth } from '../auth/useAuth'
import { useCart } from '../cart/useCart'
import { formatPrice } from '../utils/format'
import NotificationBell from './NotificationBell'
import { BagIcon, ReceiptIcon } from './ui/Icons'

const roleLabel = {
  CUSTOMER: 'Customer',
  RESTAURANT_OWNER: 'Restaurant',
  DRIVER: 'Driver',
  ADMIN: 'Admin',
} as const

export default function Navbar() {
  const { user, logout } = useAuth()
  const { itemCount, subtotal } = useCart()
  const navigate = useNavigate()

  const onLogout = async () => {
    await logout()
    navigate('/login')
  }

  const showCart = !user || user.role === 'CUSTOMER'

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link to={user ? homePathFor(user.role) : '/'} className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-lg font-black text-white shadow-sm">D</span>
          <span className="text-xl font-extrabold tracking-tight">
            Dine<span className="text-brand-600">Dash</span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3 text-sm">
          {user?.role === 'CUSTOMER' && (
            <Link to="/orders" className="hidden items-center gap-1.5 rounded-full px-3 py-2 font-medium text-stone-700 hover:bg-stone-100 sm:flex">
              <ReceiptIcon width={18} height={18} /> Orders
            </Link>
          )}
          {user && <NotificationBell />}
          {showCart && (
            <Link
              to="/cart"
              className={`flex items-center gap-2 rounded-full px-4 py-2 font-semibold transition ${
                itemCount > 0 ? 'bg-brand-600 text-white shadow-sm hover:bg-brand-700' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <BagIcon width={18} height={18} />
              {itemCount > 0 ? (
                <span>
                  {itemCount} · {formatPrice(subtotal)}
                </span>
              ) : (
                <span className="hidden sm:inline">Cart</span>
              )}
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 text-stone-700 md:flex">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
                <span className="leading-tight">
                  <span className="block font-medium">{user.fullName}</span>
                  <span className="block text-xs text-stone-500">{roleLabel[user.role]}</span>
                </span>
              </span>
              <button onClick={onLogout} className="rounded-full px-3 py-2 font-medium text-stone-600 hover:bg-stone-100">
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 font-medium">
              <Link to="/login" className="rounded-full px-4 py-2 hover:bg-stone-100">
                Log in
              </Link>
              <Link to="/register" className="rounded-full bg-stone-900 px-4 py-2 text-white hover:bg-stone-700">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
