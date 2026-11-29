import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cacheTimes, queryKeys } from '../../api/queryKeys'
import { restaurantApi } from '../../api/restaurants'
import { useCart } from '../../cart/useCart'
import Alert from '../../components/ui/Alert'
import { BagIcon, BikeIcon, ChevronLeftIcon, ClockIcon, MinusIcon, PinIcon, PlusIcon } from '../../components/ui/Icons'
import type { MenuItem } from '../../types/restaurant'
import { formatPrice } from '../../utils/format'
import MenuItemRow from './MenuItemRow'

const slug = (s: string) => 'cat-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export default function RestaurantDetailPage() {
  const { id = '' } = useParams()
  const restaurant = useQuery({ queryKey: queryKeys.restaurant(id), queryFn: () => restaurantApi.get(id), ...cacheTimes.restaurant })
  const menu = useQuery({ queryKey: queryKeys.menu(id), queryFn: () => restaurantApi.menu(id), ...cacheTimes.menu })
  const { cart, add, setQuantity, subtotal, itemCount } = useCart()

  const byCategory = useMemo(() => {
    const groups = new Map<string, MenuItem[]>()
    for (const item of menu.data ?? []) {
      groups.set(item.category, [...(groups.get(item.category) ?? []), item])
    }
    return [...groups.entries()]
  }, [menu.data])

  if (restaurant.isError) return <div className="mx-auto max-w-4xl p-8"><Alert>Restaurant not found.</Alert></div>
  if (!restaurant.data) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse px-4 py-6">
        <div className="h-64 rounded-3xl bg-stone-200" />
        <div className="mt-6 h-6 w-1/3 rounded bg-stone-200" />
      </div>
    )
  }
  const r = restaurant.data
  const cartHere = cart && cart.restaurantId === r.id ? cart : null
  const qtyOf = (itemId: string) => cartHere?.lines.find((l) => l.menuItemId === itemId)?.quantity ?? 0
  const belowMinimum = cartHere ? subtotal < r.minimumOrder : false

  return (
    <div className="pb-24">
      {/* Cover */}
      <div className="mx-auto max-w-6xl px-0 sm:px-4 sm:pt-4">
        <div className="relative h-64 overflow-hidden bg-stone-300 sm:h-80 sm:rounded-3xl">
          {r.coverImageUrl && <img src={r.coverImageUrl} alt="" className="h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
          <Link to="/" className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-sm font-medium text-stone-800 shadow hover:bg-white">
            <ChevronLeftIcon width={16} height={16} /> All restaurants
          </Link>
          <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-5 sm:p-7">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white ring-4 ring-white/90 sm:h-24 sm:w-24">
              {r.logoUrl && <img src={r.logoUrl} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 text-white">
              <h1 className="truncate text-3xl font-extrabold tracking-tight sm:text-4xl">{r.name}</h1>
              <p className="mt-1 text-sm capitalize text-stone-200">{r.cuisines.join(' · ')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4">
        {/* Info strip */}
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className={`rounded-full px-3 py-1.5 font-semibold ${r.openNow ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}>
            {r.openNow ? '● Open now' : '● Not taking orders'}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-stone-200">
            <ClockIcon width={16} height={16} className="text-brand-600" /> {r.averagePrepMinutes}–{r.averagePrepMinutes + 15} min
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-stone-200">
            <BikeIcon width={16} height={16} className="text-brand-600" /> Delivery {formatPrice(r.deliveryFee)}
          </span>
          {r.minimumOrder > 0 && (
            <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-stone-200">Min. order {formatPrice(r.minimumOrder)}</span>
          )}
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-stone-200">
            <PinIcon width={16} height={16} className="text-brand-600" /> {r.address.street}, {r.address.city}
          </span>
          {r.opensAt && r.closesAt && (
            <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-stone-200">
              Hours {r.opensAt.slice(0, 5)} – {r.closesAt.slice(0, 5)}
            </span>
          )}
        </div>
        {r.description && <p className="mt-4 max-w-3xl text-stone-600">{r.description}</p>}
      </div>

      {/* Sticky category tabs */}
      {byCategory.length > 1 && (
        <div className="sticky top-16 z-30 mt-6 border-y border-stone-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-2.5">
            {byCategory.map(([category, items]) => (
              <a
                key={category}
                href={`#${slug(category)}`}
                className="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium text-stone-700 hover:bg-brand-50 hover:text-brand-700"
              >
                {category} <span className="text-stone-400">{items.length}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto mt-6 grid max-w-6xl gap-8 px-4 lg:grid-cols-[1fr_340px]">
        {/* Menu */}
        <div className="space-y-10">
          {menu.isLoading && <p className="text-stone-500">Loading menu…</p>}
          {byCategory.map(([category, items]) => (
            <section key={category} id={slug(category)} className="scroll-mt-32">
              <h2 className="mb-4 text-xl font-bold">{category}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {items.map((item) => {
                  const qty = qtyOf(item.id)
                  return (
                    <MenuItemRow
                      key={item.id}
                      item={item}
                      quantity={qty}
                      action={
                        r.openNow &&
                        (qty === 0 ? (
                          <button
                            onClick={() => add({ id: r.id, name: r.name, deliveryFee: r.deliveryFee }, item)}
                            aria-label={`Add ${item.name}`}
                            className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-600 shadow-md ring-1 ring-stone-200 transition hover:scale-110 hover:bg-brand-600 hover:text-white"
                          >
                            <PlusIcon width={18} height={18} />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 rounded-full bg-brand-600 p-1 text-white shadow-md">
                            <button onClick={() => setQuantity(item.id, qty - 1)} aria-label="Remove one" className="grid h-7 w-7 place-items-center rounded-full hover:bg-brand-700">
                              <MinusIcon width={16} height={16} />
                            </button>
                            <span className="w-5 text-center text-sm font-bold">{qty}</span>
                            <button
                              onClick={() => add({ id: r.id, name: r.name, deliveryFee: r.deliveryFee }, item)}
                              aria-label="Add one"
                              className="grid h-7 w-7 place-items-center rounded-full hover:bg-brand-700"
                            >
                              <PlusIcon width={16} height={16} />
                            </button>
                          </div>
                        ))
                      }
                    />
                  )
                })}
              </div>
            </section>
          ))}
          {menu.data?.length === 0 && <p className="text-stone-500">This restaurant has not added a menu yet.</p>}
        </div>

        {/* Basket */}
        <aside className="hidden lg:block">
          <div className="sticky top-36 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <BagIcon className="text-brand-600" /> Your order
            </h3>
            {!cartHere || cartHere.lines.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-stone-500">Your basket is empty.</p>
                <p className="mt-1 text-xs text-stone-400">Tap + on a dish to add it.</p>
                {cart && cart.lines.length > 0 && (
                  <p className="mt-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">
                    You have items from {cart.restaurantName}. Adding here starts a new basket.
                  </p>
                )}
              </div>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-stone-100">
                  {cartHere.lines.map((l) => (
                    <li key={l.menuItemId} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                      <span className="min-w-0">
                        <span className="font-semibold text-brand-700">{l.quantity}×</span> <span className="truncate">{l.name}</span>
                      </span>
                      <span className="shrink-0 font-medium">{formatPrice(l.price * l.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1 border-t border-stone-200 pt-3 text-sm">
                  <div className="flex justify-between text-stone-600"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                  <div className="flex justify-between text-stone-600"><span>Delivery</span><span>{formatPrice(r.deliveryFee)}</span></div>
                  <div className="flex justify-between pt-1 text-base font-bold"><span>Total</span><span>{formatPrice(subtotal + r.deliveryFee)}</span></div>
                </div>
                {belowMinimum && (
                  <p className="mt-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">
                    Add {formatPrice(r.minimumOrder - subtotal)} more to reach the minimum order.
                  </p>
                )}
                <Link
                  to="/cart"
                  className={`mt-4 block rounded-xl py-3 text-center font-semibold text-white ${
                    belowMinimum ? 'pointer-events-none bg-stone-300' : 'bg-brand-600 hover:bg-brand-700'
                  }`}
                >
                  Go to checkout · {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile basket bar */}
      {cartHere && itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white p-3 lg:hidden">
          <Link to="/cart" className="mx-auto flex max-w-lg items-center justify-between rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white">
            <span>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
            <span>View basket · {formatPrice(subtotal)}</span>
          </Link>
        </div>
      )}
    </div>
  )
}
