import type { ReactNode } from 'react'
import { FlameIcon, LeafIcon } from '../../components/ui/Icons'
import type { MenuItem } from '../../types/restaurant'
import { formatPrice } from '../../utils/format'

export default function MenuItemRow({ item, action, quantity = 0 }: { item: MenuItem; action?: ReactNode; quantity?: number }) {
  return (
    <div
      className={`flex gap-4 rounded-2xl bg-white p-4 ring-1 transition hover:shadow-md ${
        quantity > 0 ? 'ring-2 ring-brand-500' : 'ring-stone-200'
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <h4 className="font-semibold leading-snug">{item.name}</h4>
        {item.description && <p className="mt-1 line-clamp-2 text-sm text-stone-500">{item.description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          <span className="font-bold">{formatPrice(item.price)}</span>
          {item.vegetarian && (
            <span className="flex items-center gap-0.5 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
              <LeafIcon width={12} height={12} /> Veg
            </span>
          )}
          {item.spicy && (
            <span className="flex items-center gap-0.5 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
              <FlameIcon width={12} height={12} /> Spicy
            </span>
          )}
        </div>
      </div>
      <div className="relative h-28 w-28 shrink-0">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" className="h-full w-full rounded-xl object-cover" loading="lazy" />
        ) : (
          <div className="h-full w-full rounded-xl bg-stone-100" />
        )}
        {action && <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">{action}</div>}
      </div>
    </div>
  )
}
