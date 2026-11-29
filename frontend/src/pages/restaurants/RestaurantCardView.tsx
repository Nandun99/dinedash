import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { cacheTimes, queryKeys } from '../../api/queryKeys'
import { restaurantApi } from '../../api/restaurants'
import { BikeIcon, ClockIcon, PinIcon } from '../../components/ui/Icons'
import type { RestaurantCard } from '../../types/restaurant'
import { formatPrice } from '../../utils/format'

export default function RestaurantCardView({ restaurant }: { restaurant: RestaurantCard }) {
  const qc = useQueryClient()
  // Warm the cache on hover so the restaurant page opens instantly
  const prefetch = () => {
    qc.prefetchQuery({ queryKey: queryKeys.restaurant(restaurant.id), queryFn: () => restaurantApi.get(restaurant.id), ...cacheTimes.restaurant })
    qc.prefetchQuery({ queryKey: queryKeys.menu(restaurant.id), queryFn: () => restaurantApi.menu(restaurant.id), ...cacheTimes.menu })
  }
  const r = restaurant
  return (
    <Link
      to={`/restaurants/${r.id}`}
      onMouseEnter={prefetch}
      onFocus={prefetch}
      className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative h-44 overflow-hidden bg-stone-200">
        {r.coverImageUrl && (
          <img
            src={r.coverImageUrl}
            alt=""
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${r.openNow ? '' : 'grayscale'}`}
            loading="lazy"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        {!r.openNow && (
          <span className="absolute inset-0 grid place-items-center bg-black/40 text-sm font-semibold uppercase tracking-wide text-white">
            Closed now
          </span>
        )}
        <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-stone-800 shadow">
          <ClockIcon width={14} height={14} /> {r.averagePrepMinutes}–{r.averagePrepMinutes + 15} min
        </span>
        {r.logoUrl && (
          <img src={r.logoUrl} alt="" className="absolute bottom-3 left-3 h-11 w-11 rounded-xl object-cover ring-2 ring-white" loading="lazy" />
        )}
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold leading-tight group-hover:text-brand-600">{r.name}</h3>
        <p className="mt-0.5 text-sm capitalize text-stone-500">{r.cuisines.join(' · ')}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-stone-600">
          <span className="flex items-center gap-1">
            <BikeIcon width={15} height={15} className="text-brand-600" />
            {r.deliveryFee > 0 ? `${formatPrice(r.deliveryFee)} delivery` : 'Free delivery'}
          </span>
          {r.distanceKm != null ? (
            <span className="flex items-center gap-1"><PinIcon width={15} height={15} /> {r.distanceKm} km</span>
          ) : (
            r.city && <span className="flex items-center gap-1"><PinIcon width={15} height={15} /> {r.city}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
