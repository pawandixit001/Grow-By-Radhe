import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { formatINR, type CalculatorTabId } from '../utils/finance';

interface GoalsSectionProps {
  onOpenCalculator: (tab: CalculatorTabId) => void;
}

const PRIORITY_STEPS = [
  {
    step: '01.',
    title: 'Emergency Reserve',
    meta: '0–6 Months · Bank / FD',
  },
  {
    step: '02.',
    title: 'Family Protection',
    meta: 'Pure Term Cover · Dependents',
  },
  {
    step: '03.',
    title: 'Children’s Education',
    meta: '10–15 Years · Rising Fees',
  },
  {
    step: '04.',
    title: 'Retirement Independence',
    meta: '15–25+ Years · Monthly Income',
  },
];

const INFLATION_PRESETS = [
  { label: '6% Household', rate: 6 },
  { label: '7% Education', rate: 7 },
  { label: '8% Healthcare', rate: 8 },
];

const BASE_COSTS = [
  { label: 'Monthly Household Expense', amount: 25000 },
  { label: 'College Degree Fee', amount: 500000 },
  { label: 'Family Medical Buffer', amount: 300000 },
  { label: 'Family Function / Wedding', amount: 800000 },
];

function futureValue(amount: number, ratePercent: number, years: number): number {
  return amount * Math.pow(1 + ratePercent / 100, years);
}

export function GoalsSection({ onOpenCalculator }: GoalsSectionProps) {
  const [selectedRate, setSelectedRate] = useState<number>(7);

  const edu12Yr = futureValue(500000, 7, 12);
  const ret15YrMonthly = futureValue(25000, 6, 15);
  const ret20YrCorpus = ret15YrMonthly * 12 * 20;

  return (
    <section
      id="goals"
      className="scroll-mt-28 bg-light-surface dark:bg-dark-surface px-page-margin md:px-gutter-lg py-section border-b border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-gutter-xl">
        {/* Header */}
        <div className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
            Goal-Based Planning · Indian Family Milestones
          </span>
          <h2 className="font-headline text-headline-md md:text-headline-lg text-light-primary dark:text-dark-primary text-balance">
            Plan for your family&apos;s real milestones
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Understand how inflation quietly raises future costs and why separating emergency safety from long-term goals protects your household from sudden borrowing.
          </p>
        </div>

        {/* 4-Step Recommended Financial Order Strip */}
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
            Recommended Order of Priority
          </span>
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-light-outline-variant dark:border-dark-outline-variant py-gutter-md gap-gutter-md">
            {PRIORITY_STEPS.map((item) => (
              <div key={item.step} className="flex flex-col gap-0.5">
                <span className="font-mono text-label-sm font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                  {item.step}
                </span>
                <span className="font-headline text-[17px] leading-[23px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  {item.title}
                </span>
                <span className="font-label text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.meta}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Three Enriched Milestone Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          {/* Milestone 1: Children's Education */}
          <article className="h-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-col gap-1">
              <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                Milestone 01 · 10–15 Years
              </span>
              <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary text-balance">
                Children&apos;s Higher Education
              </h3>
            </header>

            <div className="flex-1 flex flex-col gap-gutter-md">
              <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                College fees in Kanpur, Uttar Pradesh and across India rise faster than everyday prices. Starting modest monthly savings early reduces reliance on high-interest education loans.
              </p>

              <div className="rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant/80 dark:border-dark-outline-variant/80 p-gutter-sm flex flex-col gap-1">
                <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Illustrative Example (7% p.a. fee inflation)
                </div>
                <div className="flex items-baseline justify-between gap-2 font-mono text-[13px] tabular-nums">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Today: {formatINR(500000)}
                  </span>
                  <span className="font-semibold text-light-primary dark:text-dark-primary">
                    12 yrs: {formatINR(edu12Yr)}
                  </span>
                </div>
              </div>

              <ul className="flex flex-col gap-1.5">
                <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                  <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Keep a separate bucket from retirement savings</span>
                </li>
                <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                  <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Reduce market exposure 2–3 years before admission</span>
                </li>
              </ul>
            </div>

            <footer>
              <a
                href="#calculators"
                onClick={() => onOpenCalculator('education')}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container dark:hover:bg-dark-secondary whitespace-nowrap"
              >
                <span>Estimate Education Goal</span>
                <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </a>
            </footer>
          </article>

          {/* Milestone 2: Retirement Income */}
          <article className="h-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-col gap-1">
              <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                Milestone 02 · 15–25+ Years
              </span>
              <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary text-balance">
                Retirement Income Awareness
              </h3>
            </header>

            <div className="flex-1 flex flex-col gap-gutter-md">
              <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                After age 60, household bills and medical costs continue even when salary stops. Relying purely on idle cash loses real buying power over decades.
              </p>

              <div className="rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant/80 dark:border-dark-outline-variant/80 p-gutter-sm flex flex-col gap-1">
                <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Illustrative Example (6% p.a., 15 yrs away)
                </div>
                <div className="flex items-baseline justify-between gap-2 font-mono text-[13px] tabular-nums">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {formatINR(25000)}/mo
                  </span>
                  <span className="font-semibold text-light-primary dark:text-dark-primary">
                    At 60: {formatINR(ret15YrMonthly)}/mo
                  </span>
                </div>
                <div className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  20-yr corpus est.: {formatINR(ret20YrCorpus)}
                </div>
              </div>

              <ul className="flex flex-col gap-1.5">
                <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                  <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Helpful for salaried, shop owners &amp; farmers</span>
                </li>
                <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                  <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Balance safe bank/govt. schemes with steady draws</span>
                </li>
              </ul>
            </div>

            <footer>
              <a
                href="#calculators"
                onClick={() => onOpenCalculator('retirement')}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container dark:hover:bg-dark-secondary whitespace-nowrap"
              >
                <span>Estimate Retirement Corpus</span>
                <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </a>
            </footer>
          </article>

          {/* Milestone 3: Family Emergency Fund */}
          <article className="h-full md:col-span-2 lg:col-span-1 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-col gap-1">
              <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                Milestone 03 · Build First
              </span>
              <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary text-balance">
                Family Emergency Fund First
              </h3>
            </header>

            <div className="flex-1 flex flex-col gap-gutter-md">
              <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Before starting any market-linked investment, keep 6 months of essential household expenses in a liquid, safe bank savings account or FD so emergencies never force breaking a long-term plan.
              </p>

              <div className="rounded bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant/80 dark:border-dark-outline-variant/80 p-gutter-sm flex flex-col gap-1">
                <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  6-Month Liquid Reserve Targets
                </div>
                <div className="flex items-baseline justify-between gap-2 font-mono text-[13px] tabular-nums">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {formatINR(20000)}/mo bills
                  </span>
                  <span className="font-semibold text-light-primary dark:text-dark-primary">
                    {formatINR(120000)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 font-mono text-[13px] tabular-nums">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {formatINR(30000)}/mo bills
                  </span>
                  <span className="font-semibold text-light-primary dark:text-dark-primary">
                    {formatINR(180000)}
                  </span>
                </div>
              </div>

              <ul className="flex flex-col gap-1.5">
                <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                  <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Keep separate from daily UPI spending account</span>
                </li>
                <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                  <Check className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Rebuild first after any medical or home emergency</span>
                </li>
              </ul>
            </div>

            <footer>
              <a
                href="#learn"
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high whitespace-nowrap"
              >
                <span>Compare FD vs. SIP Basics</span>
              </a>
            </footer>
          </article>
        </div>

        {/* Interactive Inflation Impact Quick Reference Table */}
        <article className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
          <header className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                Interactive Compounding Table
              </span>
              <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                How Inflation Changes Today&apos;s Costs
              </h3>
            </div>

            <div
              role="group"
              aria-label="Assumed annual inflation rate"
              className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
            >
              {INFLATION_PRESETS.map((preset) => {
                const active = selectedRate === preset.rate;
                return (
                  <button
                    key={preset.rate}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedRate(preset.rate)}
                    className={
                      active
                        ? 'px-gutter-sm py-1.5 min-h-[38px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] md:text-label-sm font-semibold transition-colors duration-state-change ease-state-change whitespace-nowrap'
                        : 'px-gutter-sm py-1.5 min-h-[38px] rounded bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px] md:text-label-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high whitespace-nowrap'
                    }
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </header>

          <div className="overflow-x-auto bg-light-surface dark:bg-dark-surface-container">
            <table className="w-full text-left border-collapse min-w-[580px]">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60">
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Household Goal
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Today
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    In 5 Years
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    In 10 Years
                  </th>
                  <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary text-right">
                    In 15 Years
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70">
                {BASE_COSTS.map((row) => (
                  <tr key={row.label}>
                    <td className="px-gutter-lg py-gutter-sm font-label text-label-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                      {row.label}
                    </td>
                    <td className="px-gutter-lg py-gutter-sm font-mono text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums whitespace-nowrap">
                      {formatINR(row.amount)}
                    </td>
                    <td className="px-gutter-lg py-gutter-sm font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap">
                      {formatINR(futureValue(row.amount, selectedRate, 5))}
                    </td>
                    <td className="px-gutter-lg py-gutter-sm font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface text-right tabular-nums whitespace-nowrap">
                      {formatINR(futureValue(row.amount, selectedRate, 10))}
                    </td>
                    <td className="px-gutter-lg py-gutter-sm font-mono text-[14px] font-semibold text-light-primary dark:text-dark-primary text-right tabular-nums whitespace-nowrap">
                      {formatINR(futureValue(row.amount, selectedRate, 15))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-gutter-lg py-gutter-xs border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Shown at {selectedRate}% p.a. assumed annual inflation for mathematical awareness only. Actual future costs vary by city, course, and market conditions.
          </div>
        </article>
      </div>
    </section>
  );
}
