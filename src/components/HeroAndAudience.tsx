import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  Lock,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { MarketSnapshot } from './MarketSnapshot';
import type { CalculatorTabId, NavSectionId } from '../utils/finance';

interface HeroAndAudienceProps {
  onNavigate: (section: NavSectionId) => void;
  onOpenCalculator: (tab: CalculatorTabId) => void;
}

const KEY_BENCHMARKS = [
  {
    figure: 'Rs. 500',
    label: 'Typical SIP Starting Point',
    detail: 'Example monthly habit to learn long-term compounding.',
  },
  {
    figure: '15–30 Days',
    label: 'Standard Grace Period',
    detail: '15 days (monthly) or 30 days (other modes) after due date.',
  },
  {
    figure: '6 Months',
    label: 'Emergency Reserve Rule',
    detail: 'Household expenses kept liquid in bank savings or FD.',
  },
  {
    figure: 'Hindi & Local',
    label: 'Plain-Language Support',
    detail: 'English guides online; Hindi and Bundelkhandi on calls.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01.',
    title: 'Understand the fundamentals',
    description:
      'Read plain-language notes comparing term protection with endowment savings, grace periods, paid-up policies, SIPs, and index ETFs.',
  },
  {
    step: '02.',
    title: 'Estimate your family goal',
    description:
      'Test realistic monthly amounts in Indian Rupees for college fees, retirement expenses, and long-term SIP illustrations.',
  },
  {
    step: '03.',
    title: 'Track dates & ask freely',
    description:
      'Note a free policy premium reminder or book an unhurried phone or local Kanpur discussion with zero sales pressure.',
  },
];

const LOCAL_STANDARDS = [
  {
    icon: ShieldCheck,
    title: 'Education First, No Pressure',
    body: 'Currently in our pre-licence educational stage. We do not sell financial products or promise guaranteed market returns.',
  },
  {
    icon: Lock,
    title: 'Privacy-Safe Forms',
    body: 'We never ask for PAN, Aadhaar, OTPs, policy passwords, or bank account numbers anywhere on this website.',
  },
  {
    icon: Building2,
    title: 'Verify on Official Portals',
    body: 'Nivesh by Radhe is not an LIC branch or agent. Always verify policy status and pay premiums directly on licindia.in.',
  },
  {
    icon: MapPin,
    title: 'Kanpur, Uttar Pradesh',
    body: 'Available for local educational conversations in Kanpur, Uttar Pradesh.',
  },
];

const HERO_IMAGE_SRC = '/src/assets/images/hero_family_planning_1798533477108.jpg';

export function HeroAndAudience({ onNavigate, onOpenCalculator }: HeroAndAudienceProps) {
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  return (
    <div id="home" className="scroll-mt-28">
      <MarketSnapshot />

      {/* Elevated Split Hero Section */}
      <section className="bg-light-surface dark:bg-dark-surface px-page-margin md:px-gutter-lg py-gutter-xl md:py-16 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-5xl mx-auto flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-stretch">
            {/* Hero Copy Column */}
            <div className="lg:col-span-7 flex flex-col justify-center gap-gutter-md">
              <div className="flex flex-wrap items-center gap-x-gutter-sm gap-y-1 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>Kanpur, Uttar Pradesh</span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
                  ·
                </span>
                <span>Independent Financial Education</span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-headline-lg lg:text-display-lg text-light-primary dark:text-dark-primary text-balance">
                Clear financial education for families in Kanpur, Uttar Pradesh.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
                Understand your existing LIC policies, learn how mutual fund SIPs work, and plan for your children&apos;s education with calm, honest, jargon-free guidance.
              </p>

              <div className="flex flex-col sm:flex-row gap-gutter-sm pt-gutter-xs">
                <a
                  href="#calculators"
                  onClick={() => onNavigate('calculators')}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container dark:hover:bg-dark-secondary whitespace-nowrap"
                >
                  <span>Try Goal Calculators</span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
                <a
                  href="#learn"
                  onClick={() => onNavigate('learn')}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container whitespace-nowrap"
                >
                  <span>Learn Insurance &amp; SIP Basics</span>
                </a>
              </div>

              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-gutter-xs flex flex-wrap items-center gap-x-gutter-sm gap-y-1">
                <span>Simple English guides</span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
                  ·
                </span>
                <span>Hindi &amp; Bundelkhandi calls</span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
                  ·
                </span>
                <span>No PAN or Aadhaar asked</span>
              </p>
            </div>

            {/* Hero Editorial Media Column */}
            <div className="lg:col-span-5 flex flex-col">
              <figure className="relative flex-1 min-h-[260px] lg:min-h-[340px] aspect-[4/3] lg:aspect-auto rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container">
                {!heroImageFailed ? (
                  <img
                    src={HERO_IMAGE_SRC}
                    alt="Sunlit Indian home study desk with open planning notebook, fountain pen, and reading glasses"
                    width={800}
                    height={600}
                    decoding="async"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-gutter-sm p-gutter-lg text-center bg-gradient-to-br from-light-surface-container-low to-light-secondary-container dark:from-dark-surface-container dark:to-dark-primary-container">
                    <BookOpen
                      className="w-10 h-10 text-light-primary dark:text-dark-primary"
                      aria-hidden="true"
                    />
                    <span className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                      Thoughtful Family Planning
                    </span>
                  </div>
                )}
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-gutter-md py-gutter-md pt-10">
                  <div className="font-label text-label-sm text-white/95 font-medium">
                    Education First · Pre-Licence Stage
                  </div>
                  <div className="font-label text-[12px] leading-[18px] text-white/80">
                    Serving families in Kanpur, Uttar Pradesh
                  </div>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Full-Width 4-Column Key Reference Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-lg gap-gutter-lg">
            {KEY_BENCHMARKS.map((item) => (
              <div key={item.label} className="flex flex-col gap-1">
                <div className="font-mono text-title-lg text-light-primary dark:text-dark-primary tabular-nums">
                  {item.figure}
                </div>
                <div className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {item.label}
                </div>
                <p className="font-label text-[13px] leading-[19px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three Audience Segments */}
      <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low px-page-margin md:px-gutter-lg py-section border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md md:text-headline-lg text-light-primary dark:text-dark-primary text-balance">
                Built for every stage of family life
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
                Whether you run a shop, teach, or manage a household budget in Kanpur, Uttar Pradesh, start with what matters most to your family.
              </p>
            </div>
            <a
              href="#goals"
              onClick={() => onNavigate('goals')}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Explore family milestones →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            {/* Segment 1 (Prioritized): Parents & LIC Policyholders */}
            <article className="h-full bg-light-surface dark:bg-dark-surface-container border border-light-primary/35 dark:border-dark-primary/40 rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                  01. Priority Focus
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary text-balance">
                  Parents &amp; LIC Policyholders
                </h3>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Age 35–50 · Policy Clarity &amp; Education
                </p>
              </header>

              <div className="flex-1 flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Already hold an LIC policy but unsure about due dates, lapsed status, or maturity value? Get clear explanations and free reminders.
                </p>
                <ul className="flex flex-col gap-1.5 pt-gutter-xs border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Grace period, lapsed &amp; paid-up basics</span>
                  </li>
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Free annual premium month reminders</span>
                  </li>
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>College fee inflation estimates</span>
                  </li>
                </ul>
              </div>

              <footer>
                <a
                  href="#reminders"
                  onClick={() => onNavigate('reminders')}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container dark:hover:bg-dark-secondary whitespace-nowrap"
                >
                  <span>Set Policy Reminder</span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
              </footer>
            </article>

            {/* Segment 2: Young Earners */}
            <article className="h-full bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                  02. Building Habits
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary text-balance">
                  Young Earners
                </h3>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Age 25–35 · Start from Rs. 500/month
                </p>
              </header>

              <div className="flex-1 flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Understand how mutual fund SIPs differ from fixed deposits and why steady monthly discipline beats trying to time the market.
                </p>
                <ul className="flex flex-col gap-1.5 pt-gutter-xs border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Pure term cover vs. endowment plans</span>
                  </li>
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>6-month emergency savings first</span>
                  </li>
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>How SIPs &amp; Nifty ETFs actually work</span>
                  </li>
                </ul>
              </div>

              <footer>
                <a
                  href="#calculators"
                  onClick={() => onOpenCalculator('sip')}
                  className="inline-flex items-center gap-gutter-xs min-h-[44px] font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap"
                >
                  <span>Try SIP Calculator</span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
              </footer>
            </article>

            {/* Segment 3: Approaching Retirement */}
            <article className="h-full bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                  03. Capital Awareness
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary text-balance">
                  Approaching Retirement
                </h3>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Age 50–60 · Safety &amp; Steady Income
                </p>
              </header>

              <div className="flex-1 flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Compare post-retirement income needs, inflation impact on household bills, and how to avoid lock-in surprises or misleading calls.
                </p>
                <ul className="flex flex-col gap-1.5 pt-gutter-xs border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Impact of 6% yearly inflation at 60</span>
                  </li>
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Balancing safe bank/govt. schemes</span>
                  </li>
                  <li className="flex items-start gap-2 font-label text-[13px] leading-[19px] text-light-on-surface dark:text-dark-on-surface">
                    <Check
                      className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Spotting guaranteed-return scams</span>
                  </li>
                </ul>
              </div>

              <footer>
                <a
                  href="#calculators"
                  onClick={() => onOpenCalculator('retirement')}
                  className="inline-flex items-center gap-gutter-xs min-h-[44px] font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap"
                >
                  <span>Estimate Retirement Need</span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
              </footer>
            </article>
          </div>
        </div>
      </section>

      {/* How It Works + Local Trust & Standards */}
      <section className="bg-light-surface dark:bg-dark-surface px-page-margin md:px-gutter-lg py-section border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-5xl mx-auto flex flex-col gap-gutter-xl">
          {/* 3-Step Process Strip */}
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary text-balance">
                How families use Nivesh by Radhe
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
                Three calm, practical steps — completely free and without product pitches.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="pt-gutter-md pb-gutter-sm md:pr-gutter-lg flex flex-col gap-gutter-xs border-b md:border-b-0 border-light-outline-variant/60 dark:border-dark-outline-variant/60 last:border-b-0"
                >
                  <span className="font-mono text-label-sm font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Local Trust & Standards */}
          <div className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary text-balance">
                Local presence in Kanpur, plain language in Hindi
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
                Website guides are written in simple English. When you call, message on WhatsApp, or meet in Kanpur, Uttar Pradesh, we explain everything in Hindi and Bundelkhandi.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
              {LOCAL_STANDARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-gutter-sm p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <Icon
                      className="w-[22px] h-[22px] text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                        {item.title}
                      </span>
                      <span className="font-body text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.body}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
