import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { formatPrice } from '../utils/format'
import type { MenuItem } from '../types/restaurant'

export interface CartLine {
  menuItemId: string
  name: string
  price: number
  quantity: number
}

export interface Cart {
  restaurantId: string
  restaurantName: string
  deliveryFee: number
  lines: CartLine[]
}

export interface CartContextValue {
  cart: Cart | null
  itemCount: number
  subtotal: number
  add: (restaurant: { id: string; name: string; deliveryFee: number }, item: MenuItem) => boolean
  setQuantity: (menuItemId: string, quantity: number) => void
  clear: () => void
}

const KEY = 'dinedash.cart'

export const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(() => {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Cart) : null
  })

  useEffect(() => {
    if (cart && cart.lines.length > 0) localStorage.setItem(KEY, JSON.stringify(cart))
    else localStorage.removeItem(KEY)
  }, [cart])

  type RestaurantRef = { id: string; name: string; deliveryFee: number }
  // A switch to another restaurant waiting for the customer's answer in the dialog
  const [pending, setPending] = useState<{ restaurant: RestaurantRef; item: MenuItem } | null>(null)
  // Short "Added to basket" message
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = useCallback((text: string) => {
    setToast(text)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  const put = useCallback((restaurant: RestaurantRef, item: MenuItem) => {
    setCart((prev) => {
      const base: Cart =
        prev && prev.restaurantId === restaurant.id
          ? prev
          : { restaurantId: restaurant.id, restaurantName: restaurant.name, deliveryFee: restaurant.deliveryFee, lines: [] }
      const existing = base.lines.find((l) => l.menuItemId === item.id)
      const lines = existing
        ? base.lines.map((l) => (l.menuItemId === item.id ? { ...l, quantity: Math.min(l.quantity + 1, 50) } : l))
        : [...base.lines, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }]
      return { ...base, lines }
    })
    showToast(`Added ${item.name} to your basket`)
  }, [showToast])

  // One cart = one restaurant. Adding from another restaurant asks first (in-page dialog)
  // and returns false; the item is added only if the customer chooses "Start new basket".
  const add = useCallback<CartContextValue['add']>((restaurant, item) => {
    if (cart && cart.restaurantId !== restaurant.id && cart.lines.length > 0) {
      setPending({ restaurant, item })
      return false
    }
    put(restaurant, item)
    return true
  }, [cart, put])

  const setQuantity = useCallback((menuItemId: string, quantity: number) => {
    setCart((prev) => {
      if (!prev) return prev
      const lines = quantity <= 0
        ? prev.lines.filter((l) => l.menuItemId !== menuItemId)
        : prev.lines.map((l) => (l.menuItemId === menuItemId ? { ...l, quantity: Math.min(quantity, 50) } : l))
      return lines.length ? { ...prev, lines } : null
    })
  }, [])

  const clear = useCallback(() => setCart(null), [])

  const value = useMemo(() => {
    const lines = cart?.lines ?? []
    return {
      cart,
      itemCount: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
      add,
      setQuantity,
      clear,
    }
  }, [cart, add, setQuantity, clear])

  const pendingCount = cart?.lines.reduce((n, l) => n + l.quantity, 0) ?? 0
  const pendingTotal = cart?.lines.reduce((sum, l) => sum + l.price * l.quantity, 0) ?? 0

  return (
    <CartContext.Provider value={value}>
      {children}

      {pending && cart && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setPending(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="switch-basket-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-2xl">🛍️</div>
            <h2 id="switch-basket-title" className="mt-3 text-center text-xl font-bold">Start a new basket?</h2>
            <p className="mt-2 text-center text-sm text-stone-600">
              Your basket already has <b>{pendingCount} {pendingCount === 1 ? 'item' : 'items'}</b> ({formatPrice(pendingTotal)}) from{' '}
              <b>{cart.restaurantName}</b>. You can only order from one restaurant at a time.
            </p>
            <div className="mt-4 rounded-xl bg-stone-50 p-3 text-sm">
              <p className="text-stone-500">If you continue, your basket will contain:</p>
              <p className="mt-1 font-semibold">
                1 × {pending.item.name} <span className="font-normal text-stone-500">from {pending.restaurant.name}</span>
              </p>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button
                onClick={() => setPending(null)}
                className="rounded-xl border border-stone-300 px-4 py-2.5 font-semibold text-stone-700 hover:bg-stone-50"
              >
                Keep my basket
              </button>
              <button
                autoFocus
                onClick={() => {
                  setCart(null)
                  put(pending.restaurant, pending.item)
                  setPending(null)
                }}
                className="rounded-xl bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700"
              >
                Start new basket
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 lg:bottom-8">
          <div role="status" className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white shadow-xl">
            ✓ {toast}
          </div>
        </div>
      )}
    </CartContext.Provider>
  )
}
