import {
  Check,
  Clock,
  Mic,
  Search,
  ShoppingBag,
  Square,
  X,
} from 'lucide-react';
import { COMMERCE_CATALOG } from '../../data/initialState';
import {
  CommerceCategory,
  CommerceOffer,
  CommerceOrder,
  CommerceSort,
  SurfaceStyle,
  TextSize,
} from '../../types/os';
import { getServiceAccent } from '../../utils/serviceTokens';

export const COMMERCE_CATEGORIES: CommerceCategory[] = [
  'All',
  'Food',
  'Groceries',
  'Rides',
];

export function filterCommerceOffers(
  query: string,
  category: CommerceCategory,
  sortBy: CommerceSort,
): CommerceOffer[] {
  const q = query.trim().toLowerCase();
  const filtered = COMMERCE_CATALOG.filter((offer) => {
    if (category !== 'All' && offer.category !== category) return false;
    if (!q) return true;
    const haystack = [
      offer.title,
      offer.subtitle,
      offer.provider,
      offer.category,
      ...offer.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  return [...filtered].sort((a, b) =>
    sortBy === 'price' ? a.price - b.price : a.etaMinutes - b.etaMinutes,
  );
}

interface CommerceAppProps {
  query: string;
  t9PendingChar: string | null;
  category: CommerceCategory;
  sortBy: CommerceSort;
  orders: CommerceOrder[];
  focusIndex: number;
  textSize: TextSize;
  surfaceStyle: SurfaceStyle;
  highContrast: boolean;
  isDarkActive: boolean;
  useServiceTokens: boolean;
  isRecording: boolean;
  isTranscribing: boolean;
  onQueryChange: (val: string) => void;
  onCategoryChange: (cat: CommerceCategory) => void;
  onSortChange: (sort: CommerceSort) => void;
  onFocusChange: (idx: number) => void;
  onPlaceOrder: (offer: CommerceOffer) => void;
  onDismissOrder: (orderId: string) => void;
  onToggleVoiceSearch: () => void;
}

export function CommerceApp({
  query,
  t9PendingChar,
  category,
  sortBy,
  orders,
  focusIndex,
  textSize,
  surfaceStyle,
  highContrast,
  isDarkActive,
  useServiceTokens,
  isRecording,
  isTranscribing,
  onQueryChange,
  onCategoryChange,
  onSortChange,
  onFocusChange,
  onPlaceOrder,
  onDismissOrder,
  onToggleVoiceSearch,
}: CommerceAppProps) {
  const isOutlined = surfaceStyle === 'outlined' || highContrast;
  const offers = filterCommerceOffers(query, category, sortBy);
  const latestOrder = orders[0] ?? null;

  const titleSize =
    textSize === 'xlarge'
      ? 'text-[14px]'
      : textSize === 'large'
        ? 'text-[13px]'
        : 'text-[12.5px]';

  return (
    <div className="flex flex-col h-full px-3 pt-2.5 pb-1.5">
      {/* Header + Sort Segmented Toggle */}
      <div className="flex items-center justify-between gap-2 pb-1.5 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <ShoppingBag className="w-3.5 h-3.5 text-[var(--kino-accent)] shrink-0" />
          <h2 className="text-[14px] font-semibold text-[#141918] dark:text-[#E8EEEC] truncate">
            Commerce
          </h2>
        </div>

        <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#E6ECE9] dark:bg-[#1C2422] shrink-0">
          {(
            [
              { id: 'eta', label: 'Fastest' },
              { id: 'price', label: 'Price' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSortChange(opt.id)}
              className={`px-2 py-0.5 rounded-[7px] text-[10px] font-medium whitespace-nowrap transition-colors ${
                sortBy === opt.id
                  ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                  : 'text-[#4E5A57] dark:text-[#9AA8A4]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Unified Service Search Bar */}
      <div className="flex items-center gap-1.5 pb-2 shrink-0">
        <button
          type="button"
          onClick={onToggleVoiceSearch}
          disabled={isTranscribing}
          aria-label={isRecording ? 'Stop voice search' : 'Voice search services'}
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            isRecording
              ? 'bg-[#B3261E] text-white'
              : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
          }`}
        >
          {isRecording ? (
            <Square className="w-3 h-3 fill-current" />
          ) : (
            <Mic className="w-3.5 h-3.5" />
          )}
        </button>

        <div className="flex-1 min-w-0 relative">
          <Search className="w-3 h-3 text-[#6E7B77] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={
              isRecording
                ? 'Listening...'
                : isTranscribing
                  ? 'Transcribing...'
                  : 'Search pizza, groceries, rides'
            }
            className="w-full pl-7 pr-6 py-1.5 rounded-xl bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11.5px] text-[#141918] dark:text-[#E8EEEC] placeholder:text-[#6E7B77] focus:outline-none focus:border-[var(--kino-accent)]"
          />
          {t9PendingChar ? (
            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-semibold text-[var(--kino-accent)]">
              [{t9PendingChar}]
            </span>
          ) : (
            query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#6E7B77] hover:text-[#141918] dark:hover:text-[#E8EEEC]"
              >
                <X className="w-3 h-3" />
              </button>
            )
          )}
        </div>
      </div>

      {/* Category Filter Row */}
      <div
        className={`flex items-center gap-1 pb-2 border-b overflow-x-auto kino-scroll shrink-0 ${
          highContrast
            ? 'border-[#141918] dark:border-[#E8EEEC]'
            : 'border-[#DDE3E0] dark:border-[#242D2B]'
        }`}
      >
        {COMMERCE_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`px-2 py-1 rounded-lg text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                  : 'text-[#4E5A57] dark:text-[#9AA8A4] hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Active Order Strip (if user booked/ordered an item) */}
      {latestOrder && (
        <div className="mt-2 px-2.5 py-2 rounded-xl bg-[var(--kino-container)] text-[var(--kino-on-container)] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold truncate flex items-center gap-1">
              <Check className="w-3 h-3 shrink-0" />
              <span className="truncate">{latestOrder.title}</span>
            </div>
            <div className="text-[10px] opacity-85 font-mono tabular-nums truncate">
              {latestOrder.provider} · {latestOrder.status} · {latestOrder.etaMinutes}m
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDismissOrder(latestOrder.id)}
            aria-label="Dismiss order status"
            className="opacity-75 hover:opacity-100 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Aggregated Service Results */}
      <div className="flex-1 py-2 space-y-2 overflow-y-auto kino-scroll">
        {offers.length === 0 ? (
          <div className="py-8 text-center space-y-1.5">
            <div className="text-[12px] font-medium text-[#141918] dark:text-[#E8EEEC]">
              No matching offers
            </div>
            <div className="text-[11px] text-[#5B6864] dark:text-[#8E9C98]">
              Try searching “pizza”, “coffee”, or “ride”
            </div>
          </div>
        ) : (
          offers.map((offer, idx) => {
            const focused = idx === focusIndex;
            const serviceAccent = getServiceAccent(
              offer.provider,
              isDarkActive,
              useServiceTokens,
              highContrast,
            );
            const alreadyOrdered = orders.some((o) => o.offerId === offer.id);

            return (
              <div
                key={offer.id}
                onMouseEnter={() => onFocusChange(idx)}
                className={`px-2.5 py-2.5 rounded-xl transition-colors space-y-1.5 ${
                  focused
                    ? isOutlined
                      ? 'border-2 border-[var(--kino-accent)]'
                      : 'bg-[#EDF1EF] dark:bg-[#1C2422]'
                    : isOutlined
                      ? 'border border-[#CFD7D3] dark:border-[#2B3633]'
                      : 'border-b border-[#E7ECEA] dark:border-[#1E2624] rounded-none'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 text-[10.5px]">
                  <span
                    className="font-semibold truncate"
                    style={serviceAccent ? { color: serviceAccent } : undefined}
                  >
                    {offer.provider}
                  </span>
                  <span className="font-mono tabular-nums text-[#4E5A57] dark:text-[#9AA8A4] shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{offer.etaMinutes} min</span>
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className={`font-semibold leading-snug text-[#141918] dark:text-[#E8EEEC] truncate ${titleSize}`}
                    >
                      {offer.title}
                    </div>
                    <div className="text-[10.5px] text-[#5B6864] dark:text-[#8E9C98] truncate">
                      {offer.subtitle} · {offer.rating}★
                    </div>
                  </div>
                  <div className="font-mono tabular-nums text-[12.5px] font-semibold text-[#141918] dark:text-[#E8EEEC] shrink-0">
                    {offer.currency}
                    {offer.price.toFixed(2)}
                  </div>
                </div>

                <div className="pt-0.5 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[#5B6864] dark:text-[#8E9C98]">
                    {offer.category} · Instant JSON checkout
                  </span>
                  <button
                    type="button"
                    onClick={() => onPlaceOrder(offer)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-medium whitespace-nowrap transition-colors ${
                      alreadyOrdered
                        ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                        : 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                    }`}
                  >
                    {alreadyOrdered
                      ? 'Ordered'
                      : offer.category === 'Rides'
                        ? 'Book'
                        : 'Order'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
