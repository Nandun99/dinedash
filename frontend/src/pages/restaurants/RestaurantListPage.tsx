import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { cacheTimes, queryKeys } from '../../api/queryKeys'
import { restaurantApi } from '../../api/restaurants'
import { useAuth } from '../../auth/useAuth'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import { PinIcon, SearchIcon } from '../../components/ui/Icons'
import { useGeolocation } from '../../hooks/useGeolocation'
import RestaurantCardView from './RestaurantCardView'

const photo = (id: string, w = 300, h = 300) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70`

const HERO = photo('1504674900247-0877df9cc836', 1800, 700)

const cuisines = [
  { value: 'sri lankan', label: 'Sri Lankan', img: photo('1645177628172-a94c1f96e6db') },
  { value: 'indian', label: 'Indian', img: photo('1563379091339-03b21ab4a4f8') },
  { value: 'chinese', label: 'Chinese', img: photo('1563245372-f21724e3856d') },
  { value: 'italian', label: 'Italian', img: photo('1574071318508-1cdbab80d002') },
  { value: 'burgers', label: 'Burgers', img: photo('1568901346375-23c9450c58cd') },
  { value: 'japanese', label: 'Japanese', img: photo('1579871494447-9811cf80d66c') },
  { value: 'bbq', label: 'BBQ & Grill', img: photo('1544025162-d76694265947') },
  { value: 'desserts', label: 'Desserts', img: photo('1551024601-bec78aea704b') },
]

export default function RestaurantListPage() {
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [cuisine, setCuisine] = useState<string | undefined>()
  const [openOnly, setOpenOnly] = useState(false)
  const [page, setPage] = useState(0)
  const geo = useGeolocation()

  const params = { q: search || undefined, cuisine, page, lat: geo.coords?.lat, lng: geo.coords?.lng }
  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: queryKeys.restaurants(params),
    queryFn: () => restaurantApi.search(params),
    placeholderData: keepPreviousData,
    ...cacheTimes.restaurants,
  })

  const restaurants = (data?.content ?? []).filter((r) => !openOnly || r.openNow)
  const cuisineLabel = cuisines.find((c) => c.value === cuisine)?.label
  const heading = search
    ? `Results for “${search}”`
    : cuisineLabel
      ? `${cuisineLabel} restaurants`
      : geo.coords
        ? 'Restaurants near you'
        : 'All restaurants'

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <img src={HERO} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-stone-950/90 via-stone-900/70 to-stone-900/20" />
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/25 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-green-400" /> Delivering across Colombo
          </p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            {user ? `Hungry, ${user.fullName.split(' ')[0]}?` : 'Hungry?'}{' '}
            <span className="text-brand-500">We’ll bring it to you.</span>
          </h1>
          <p className="mt-3 max-w-xl text-base text-stone-200 sm:text-lg">
            Order from Colombo’s favourite restaurants and track your rider live, right to your door.
          </p>

          <form
            className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault()
              setPage(0)
              setSearch(q.trim())
            }}
          >
            <label className="flex flex-1 items-center gap-2 px-3">
              <SearchIcon className="shrink-0 text-stone-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search for a restaurant or dish…"
                className="w-full py-2.5 text-stone-900 outline-none placeholder:text-stone-400"
              />
            </label>
            <button
              type="button"
              onClick={geo.coords ? geo.clear : geo.locate}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                geo.coords ? 'bg-green-50 text-green-700 ring-1 ring-green-200' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <PinIcon width={18} height={18} />
              {geo.loading ? 'Locating…' : geo.coords ? 'Near me ✓' : 'Near me'}
            </button>
            <button type="submit" className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Find food
            </button>
          </form>
          {geo.error && <div className="mt-3 max-w-2xl"><Alert kind="info">{geo.error}</Alert></div>}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        {/* Cuisines */}
        <h2 className="text-xl font-bold">What are you craving?</h2>
        <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
          {cuisines.map((c) => {
            const active = cuisine === c.value
            return (
              <button
                key={c.value}
                onClick={() => {
                  setPage(0)
                  setCuisine(active ? undefined : c.value)
                }}
                className="group flex w-24 shrink-0 flex-col items-center gap-2"
              >
                <span
                  className={`h-20 w-20 overflow-hidden rounded-full ring-4 transition ${
                    active ? 'ring-brand-500' : 'ring-transparent group-hover:ring-brand-200'
                  }`}
                >
                  <img src={c.img} alt="" className="h-full w-full object-cover transition group-hover:scale-110" loading="lazy" />
                </span>
                <span className={`text-sm font-medium ${active ? 'text-brand-700' : 'text-stone-700'}`}>{c.label}</span>
              </button>
            )
          })}
        </div>

        {/* List header */}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">{heading}</h2>
            {data && (
              <p className="text-sm text-stone-500">
                {restaurants.length} {restaurants.length === 1 ? 'place' : 'places'}
                {isFetching && ' · updating…'}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setOpenOnly((v) => !v)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
                openOnly ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-stone-300 bg-white text-stone-700'
              }`}
            >
              Open now
            </button>
            {(search || cuisine) && (
              <button
                onClick={() => {
                  setSearch('')
                  setQ('')
                  setCuisine(undefined)
                  setPage(0)
                }}
                className="rounded-full border border-stone-300 bg-white px-4 py-1.5 text-sm font-medium text-stone-700"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {isError && <div className="mt-6"><Alert>Could not load restaurants. Please try again.</Alert></div>}

        {isLoading && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
                <div className="h-44 bg-stone-200" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 rounded bg-stone-200" />
                  <div className="h-3 w-1/2 rounded bg-stone-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {data && restaurants.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
            <p className="text-lg font-semibold">No restaurants found</p>
            <p className="mt-1 text-sm text-stone-500">Try another search, a different cuisine, or clear the filters.</p>
          </div>
        )}

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => <RestaurantCardView key={r.id} restaurant={r} />)}
        </div>

        {data && (data.page > 0 || data.hasNext) && (
          <div className="mt-10 flex justify-center gap-3">
            <Button variant="secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="secondary" disabled={!data.hasNext} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        )}
      </section>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-bold text-stone-800">Dine<span className="text-brand-600">Dash</span></span> · Food delivery across Colombo
          </p>
          <p>Pay securely with Stripe · Live order tracking</p>
        </div>
      </footer>
    </div>
  )
}
