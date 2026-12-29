import { TrendingDown, TrendingUp } from 'lucide-react';

interface MarketItem {
  label: string;
  value: string;
  change?: string;
  direction?: 'up' | 'down';
  note?: string;
}

const MARKET_ITEMS: MarketItem[] = [
  { label: 'Nifty 50', value: '25,390.65', change: '+0.44%', direction: 'up' },
  { label: 'Sensex', value: '82,519.08', change: '+0.41%', direction: 'up' },
  { label: 'Bank Nifty', value: '63,391.75', change: '+0.66%', direction: 'up' },
  { label: 'LIC (LICI)', value: 'Rs. 403.00', change: '+0.16%', direction: 'up', note: 'Post 1:1 bonus' },
  { label: 'USD / INR', value: 'Rs. 93.53' },
  { label: 'Gold 24K (10g)', value: 'Rs. 1,26,700', note: 'Kanpur indicative' },
];

export function MarketSnapshot() {
  return (
    <section
      aria-label="Informational market snapshot"
      className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-gutter-lg py-gutter-sm"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-gutter-xs">
        <div className="flex flex-wrap items-center justify-between gap-x-gutter-md gap-y-gutter-xs">
          <div className="flex flex-wrap items-center gap-x-gutter-sm gap-y-0.5 font-label text-label-sm">
            <span className="text-light-primary dark:text-dark-primary font-semibold">
              Market Snapshot
            </span>
            <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
              ·
            </span>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              As of 28 Dec 2026 close (delayed)
            </span>
          </div>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:inline">
            Also tracked: Reliance · TCS · HDFC Bank
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-xs">
          {MARKET_ITEMS.map((item) => (
            <div
              key={item.label}
              className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded px-gutter-sm py-gutter-xs transition-colors duration-state-change ease-state-change hover:border-light-outline dark:hover:border-dark-outline flex flex-col justify-between"
            >
              <div className="font-label text-[12px] leading-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {item.label}
              </div>
              <div className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap mt-0.5">
                {item.value}
              </div>
              {item.change ? (
                <div
                  className={
                    item.direction === 'up'
                      ? 'inline-flex items-center gap-0.5 font-mono text-[11px] leading-[16px] text-positive dark:text-positive-dark tabular-nums whitespace-nowrap'
                      : 'inline-flex items-center gap-0.5 font-mono text-[11px] leading-[16px] text-negative dark:text-negative-dark tabular-nums whitespace-nowrap'
                  }
                >
                  {item.direction === 'up' ? (
                    <TrendingUp className="w-3 h-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.change}</span>
                </div>
              ) : (
                <div className="font-label text-[11px] leading-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {item.note || 'Indicative rate'}
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="font-label text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="sm:hidden">Also tracked: Reliance, TCS, HDFC Bank. </span>
          Indices reflect 28 Dec 2026 closing levels; LIC (post May 2026 1:1 bonus), USD/INR (~Rs. 93.46–93.60), and 24K Kanpur gold (~Rs. 1,26,100–1,27,300 excl. GST/making) are indicative educational figures — not live quotes or investment advice.
        </p>
      </div>
    </section>
  );
}
