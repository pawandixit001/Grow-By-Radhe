import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ExternalLink,
  PiggyBank,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

type LearnTab = 'insurance' | 'mf' | 'glossary';

interface FaqItem {
  question: string;
  answer: string;
}

const TAB_ITEMS: { id: LearnTab; label: string; icon: typeof Shield }[] = [
  { id: 'insurance', label: 'Insurance', icon: Shield },
  { id: 'mf', label: 'Mutual Funds', icon: PiggyBank },
  { id: 'glossary', label: 'Terms & Safety', icon: BookOpen },
];

const INSURANCE_COMPARISON = [
  {
    feature: 'Primary Purpose',
    term: 'Pure family protection (Suraksha)',
    endowment: 'Mixed life cover + savings (Bachat)',
  },
  {
    feature: 'Life Cover Amount',
    term: 'High (e.g. Rs. 50L–1Cr+)',
    endowment: 'Lower relative to premium paid',
  },
  {
    feature: 'Annual Premium',
    term: 'Low and affordable',
    endowment: 'Significantly higher',
  },
  {
    feature: 'Maturity Payout',
    term: 'None if you survive the term',
    endowment: 'Sum assured + declared bonuses',
  },
  {
    feature: 'Best Suited For',
    term: 'Income earners with dependents',
    endowment: 'Disciplined long-term forced savings',
  },
];

const POLICY_STAGES = [
  {
    step: '01.',
    title: 'Grace Period',
    duration: '15 or 30 Days',
    summary:
      '15 days for monthly payment mode and 30 days for quarterly, half-yearly, or yearly modes. Full life cover continues during this window without late fees.',
  },
  {
    step: '02.',
    title: 'Lapsed Policy',
    duration: 'After Grace Period',
    summary:
      'If the premium remains unpaid after the grace period, life cover pauses. Policies can generally be revived within the insurer’s revival window with interest and declarations.',
  },
  {
    step: '03.',
    title: 'Paid-Up Status',
    duration: '2–3+ Years Paid',
    summary:
      'If premiums were paid for the minimum qualifying years (typically 2 full years; check older policy bonds for 3 years), cover continues with reduced proportionate benefits.',
  },
];

const INSURANCE_FAQS: FaqItem[] = [
  {
    question: 'Should I check my nominee name on an old LIC policy?',
    answer:
      'Yes. Updating the nominee ensures your family avoids lengthy paperwork during a claim. Verify nominee details directly through the official LIC portal or branch using your original policy bond.',
  },
  {
    question: 'Is stopping a policy early usually a good idea?',
    answer:
      'Surrendering an endowment policy in its early years can result in getting back less than the total premiums paid. Always compare the paid-up option, revival cost, and surrender value quote before deciding.',
  },
  {
    question: 'Where should I pay my LIC premium safely?',
    answer:
      'Pay directly through licindia.in, the official LIC Digital app, authorized bank/UPI billers, or an official LIC branch office — and always keep the digital payment receipt.',
  },
];

const INVESTMENT_COMPARISON = [
  {
    feature: 'Return Nature',
    fd: 'Fixed & known upfront',
    sip: 'Market-linked, not guaranteed',
    etf: 'Tracks index/commodity price',
  },
  {
    feature: 'Price Fluctuation',
    fd: 'Very low (principal steady)',
    sip: 'Moderate to high over short term',
    etf: 'Moves daily on the exchange',
  },
  {
    feature: 'Demat Account',
    fd: 'Not required',
    sip: 'Not required',
    etf: 'Required to buy and hold',
  },
  {
    feature: 'Suggested Horizon',
    fd: 'Emergency fund / 6m–3 yrs',
    sip: '5+ years for equity funds',
    etf: '5+ years for equity/gold tracking',
  },
  {
    feature: 'Liquidity',
    fd: 'Easy (may have small penalty)',
    sip: 'Generally 1–3 business days*',
    etf: 'During market hours on NSE/BSE',
  },
];

const MF_FAQS: FaqItem[] = [
  {
    question: 'What happens if I miss one month’s SIP because of a household expense?',
    answer:
      'Mutual fund SIPs do not work like fixed penalties on loans. A fund house typically does not charge a penalty for skipping an instalment, though your bank may levy a bounce fee if an auto-debit fails due to low balance. You can pause SIPs in advance.',
  },
  {
    question: 'How does Rupee Cost Averaging help regular savers?',
    answer:
      'When you invest a fixed amount every month (for example Rs. 1,000), it automatically buys more units when market prices are lower and fewer units when prices are higher — reducing the pressure to guess the “right” day to start.',
  },
  {
    question: 'Can I start learning with a small monthly amount?',
    answer:
      'Yes. Many mutual fund schemes allow SIPs starting at Rs. 500 per month (and a few from Rs. 100), so families can first keep a 6-month emergency fund safe and then learn slowly with amounts they are comfortable setting aside.',
  },
];

const GLOSSARY_TERMS = [
  {
    term: 'Sum Assured',
    hindi: 'Bima Rashi',
    meaning: 'The guaranteed base amount an insurance company agrees to pay under the policy terms.',
  },
  {
    term: 'Nominee',
    hindi: 'Varis / Hakdaar',
    meaning: 'The family member named in a policy or account to receive the payout if the holder passes away.',
  },
  {
    term: 'NAV (Net Asset Value)',
    hindi: 'Unit Ki Keemat',
    meaning: 'The per-unit price of a mutual fund calculated at the end of each trading day.',
  },
  {
    term: 'Expense Ratio',
    hindi: 'Prabandhan Shulk',
    meaning: 'The small annual fee charged by a mutual fund to manage the portfolio, already reflected in daily NAV.',
  },
  {
    term: 'Compounding',
    hindi: 'Chakravriddhi Vriddhi',
    meaning: 'When earnings on your savings begin generating their own earnings over longer periods of time.',
  },
  {
    term: 'Inflation',
    hindi: 'Mehngai Dar',
    meaning: 'The yearly rise in everyday prices — such as college fees, groceries, and medical bills — that reduces cash buying power.',
  },
  {
    term: 'Lock-in Period',
    hindi: 'Bandi Avadhi',
    meaning: 'A fixed number of years during which you cannot withdraw money from a scheme (e.g., 3 years for ELSS tax-saver funds).',
  },
  {
    term: 'Diversification',
    hindi: 'Nivesh Ka Bantwara',
    meaning: 'Spreading savings across different asset types and companies instead of depending on a single option.',
  },
];

const SAFETY_RED_FLAGS = [
  {
    title: 'Promises of “Guaranteed” High Market Returns',
    detail:
      'No mutual fund, stock, or market-linked plan can legally promise fixed or doubled returns. Treat fixed-double claims as a serious warning sign.',
  },
  {
    title: 'Requests for OTPs, PINs, or ID Photos on Chat',
    detail:
      'Never share bank OTPs, UPI PINs, ATM numbers, or Aadhaar/PAN photos over unsolicited phone calls or WhatsApp messages.',
  },
  {
    title: 'Urgent “Today Only” Pressure',
    detail:
      'Genuine long-term insurance or savings decisions never need rushed same-hour signatures. Always take time to discuss with family.',
  },
  {
    title: 'Missing Written Policy or Official Receipt',
    detail:
      'Always insist on official brochures, fee disclosures, and payment receipts issued directly by the regulated insurer or fund house.',
  },
];

function FaqAccordion({ items, idPrefix }: { items: FaqItem[]; idPrefix: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `${idPrefix}-faq-${index}`;
        const buttonId = `${idPrefix}-btn-${index}`;
        return (
          <div key={item.question}>
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="w-full px-gutter-lg py-gutter-md min-h-[48px] flex items-center justify-between gap-gutter-md text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                {item.question}
              </span>
              <ChevronDown
                className={
                  isOpen
                    ? 'w-[18px] h-[18px] text-light-primary dark:text-dark-primary shrink-0 transition-transform duration-state-change ease-state-change rotate-180'
                    : 'w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 transition-transform duration-state-change ease-state-change'
                }
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="px-gutter-lg pb-gutter-md font-body text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function LearnSection() {
  const [activeTab, setActiveTab] = useState<LearnTab>('insurance');

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = TAB_ITEMS.findIndex((t) => t.id === activeTab);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActiveTab(TAB_ITEMS[(idx + 1) % TAB_ITEMS.length].id);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveTab(TAB_ITEMS[(idx - 1 + TAB_ITEMS.length) % TAB_ITEMS.length].id);
    }
  };

  return (
    <section
      id="learn"
      className="scroll-mt-28 bg-light-surface-container-low dark:bg-dark-surface-container-low px-page-margin md:px-gutter-lg py-section border-b border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
        {/* Section Heading & Tabs Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              Financial Literacy Library · Plain English &amp; Hinglish
            </span>
            <h2 className="font-headline text-headline-md md:text-headline-lg text-light-primary dark:text-dark-primary text-balance">
              Simple guides to Insurance and Mutual Funds
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              No confusing jargon. Understand how life policies, mutual fund SIPs, and essential financial terms work before taking any family decision.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Learning topics"
            onKeyDown={handleKeyDown}
            className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shrink-0 w-full sm:w-auto"
          >
            {TAB_ITEMS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  className={
                    selected
                      ? 'inline-flex items-center justify-center gap-1.5 min-h-[44px] px-gutter-sm md:px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm md:text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap'
                      : 'inline-flex items-center justify-center gap-1.5 min-h-[44px] px-gutter-sm md:px-gutter-md py-gutter-xs rounded bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm md:text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high whitespace-nowrap'
                  }
                >
                  <Icon className="w-4 h-4 shrink-0 hidden sm:block" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel 1: Insurance */}
        {activeTab === 'insurance' && (
          <div
            role="tabpanel"
            id="panel-insurance"
            aria-labelledby="tab-insurance"
            tabIndex={0}
            className="flex flex-col gap-gutter-lg"
          >
            {/* Term vs Endowment Structured Comparison Table */}
            <article className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
              <header className="px-gutter-lg pt-gutter-lg pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                  Suraksha vs. Bachat · Side-by-Side Comparison
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  Term Insurance vs. Endowment Policy
                </h3>
              </header>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[540px]">
                  <thead>
                    <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                      <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant w-[28%]">
                        Aspect
                      </th>
                      <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary w-[36%]">
                        Term Plan (Pure Cover)
                      </th>
                      <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary w-[36%]">
                        Endowment Policy (Cover + Savings)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70">
                    {INSURANCE_COMPARISON.map((row) => (
                      <tr key={row.feature}>
                        <td className="px-gutter-lg py-gutter-sm font-label text-label-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                          {row.feature}
                        </td>
                        <td className="px-gutter-lg py-gutter-sm font-body text-[15px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {row.term}
                        </td>
                        <td className="px-gutter-lg py-gutter-sm font-body text-[15px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {row.endowment}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            {/* 3-Stage Policy Status Timeline */}
            <article className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                  Policy Continuity Guide
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  What Happens If You Miss a Premium?
                </h3>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                {POLICY_STAGES.map((stage, idx) => (
                  <div
                    key={stage.step}
                    className={`pt-gutter-md flex flex-col gap-1.5 ${
                      idx < POLICY_STAGES.length - 1
                        ? 'pb-gutter-md md:pb-0 md:pr-gutter-lg border-b md:border-b-0 border-light-outline-variant/60 dark:border-dark-outline-variant/60'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-label-sm font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                        {stage.step}
                      </span>
                      <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {stage.duration}
                      </span>
                    </div>
                    <h4 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface">
                      {stage.title}
                    </h4>
                    <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                      {stage.summary}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            {/* Official Resources Notice + FAQs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
              <div className="lg:col-span-5 p-gutter-lg rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  Official LIC &amp; IRDAI Verification
                </h3>
                <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Nivesh by Radhe is an independent educational platform — not an LIC branch or agent. Always verify policy status, revival amounts, or premium receipts on official portals:
                </p>
                <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <a
                    href="https://licindia.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between py-1 font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline underline-offset-4"
                  >
                    <span>LIC of India Official Portal (licindia.in)</span>
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                  <a
                    href="https://bimabharosa.irdai.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between py-1 font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline underline-offset-4"
                  >
                    <span>IRDAI Bima Bharosa Grievance Portal</span>
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary px-1">
                  Common Policyholder Questions
                </span>
                <FaqAccordion items={INSURANCE_FAQS} idPrefix="ins" />
              </div>
            </div>
          </div>
        )}

        {/* Panel 2: Mutual Funds */}
        {activeTab === 'mf' && (
          <div
            role="tabpanel"
            id="panel-mf"
            aria-labelledby="tab-mf"
            tabIndex={0}
            className="flex flex-col gap-gutter-lg"
          >
            {/* Core Concepts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
              <article className="h-full bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
                <header className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                    Local Shopkeeper Example
                  </span>
                  <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                    What is a Mutual Fund &amp; SIP?
                  </h3>
                </header>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  A <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">Mutual Fund</strong> pools money from many families and invests in a basket of companies or bonds managed by SEBI-regulated asset management teams.
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  An <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">SIP (Systematic Investment Plan)</strong> is simply the habit of setting aside a fixed amount — like Rs. 500 or Rs. 2,000 — every month, similar to saving a small portion from daily shop earnings.
                </p>
              </article>

              <article className="h-full bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
                <header className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                    Index Tracking Basics
                  </span>
                  <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                    What are ETFs (Exchange Traded Funds)?
                  </h3>
                </header>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  An <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">ETF</strong> follows a broad benchmark such as the Nifty 50 index or Gold prices, allowing exposure to a basket of assets instead of picking a single company share.
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Unlike regular mutual fund schemes, ETFs trade on stock exchanges during market hours and require a Demat and trading account.
                </p>
              </article>
            </div>

            {/* FD vs Mutual Fund SIP vs ETF Table */}
            <article className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
              <header className="px-gutter-lg pt-gutter-lg pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                  Educational Overview
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  Fixed Deposit vs. Mutual Fund SIP vs. Index ETF
                </h3>
              </header>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                      <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Factor
                      </th>
                      <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
                        Bank FD
                      </th>
                      <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
                        Mutual Fund SIP
                      </th>
                      <th className="px-gutter-lg py-gutter-sm font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
                        Index / Gold ETF
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70">
                    {INVESTMENT_COMPARISON.map((row) => (
                      <tr key={row.feature}>
                        <td className="px-gutter-lg py-gutter-sm font-label text-label-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                          {row.feature}
                        </td>
                        <td className="px-gutter-lg py-gutter-sm font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {row.fd}
                        </td>
                        <td className="px-gutter-lg py-gutter-sm font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {row.sip}
                        </td>
                        <td className="px-gutter-lg py-gutter-sm font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {row.etf}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-gutter-lg py-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                *Except schemes with statutory lock-in periods such as ELSS (3 years).
              </div>
            </article>

            {/* Market Risk Notice + FAQs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
              <div className="lg:col-span-5 p-gutter-lg rounded-lg bg-light-error-container dark:bg-dark-error-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <ShieldAlert
                    className="w-5 h-5 text-light-on-error-container dark:text-dark-on-error-container shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-lg text-light-on-error-container dark:text-dark-on-error-container">
                    Market Risk Note
                  </span>
                </div>
                <p className="font-body text-[15px] leading-[24px] text-light-on-error-container dark:text-dark-on-error-container text-pretty">
                  Mutual funds and ETFs do not offer guaranteed or fixed returns. Values fluctuate with market conditions, and short-term losses are possible. Consider equity-oriented funds only for goals at least 5+ years away after setting aside an emergency reserve.
                </p>
              </div>

              <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary px-1">
                  Common Beginner Questions
                </span>
                <FaqAccordion items={MF_FAQS} idPrefix="mf" />
              </div>
            </div>
          </div>
        )}

        {/* Panel 3: Terms & Safety */}
        {activeTab === 'glossary' && (
          <div
            role="tabpanel"
            id="panel-glossary"
            aria-labelledby="tab-glossary"
            tabIndex={0}
            className="flex flex-col gap-gutter-lg"
          >
            {/* Plain-Language Glossary */}
            <article className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                  English &amp; Hinglish Dictionary
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  8 Everyday Terms Explained Simply
                </h3>
              </header>

              <dl className="grid grid-cols-1 md:grid-cols-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                {GLOSSARY_TERMS.map((entry, idx) => (
                  <div
                    key={entry.term}
                    className={`py-gutter-md flex flex-col gap-1 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 ${
                      idx % 2 === 0 ? 'md:pr-gutter-lg' : 'md:pl-gutter-lg md:border-l'
                    }`}
                  >
                    <dt className="flex flex-wrap items-baseline gap-x-gutter-sm gap-y-0.5">
                      <span className="font-headline text-[17px] leading-[22px] font-bold text-light-primary dark:text-dark-primary">
                        {entry.term}
                      </span>
                      <span className="font-label text-[12px] text-light-secondary dark:text-dark-secondary">
                        · {entry.hindi}
                      </span>
                    </dt>
                    <dd className="font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                      {entry.meaning}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>

            {/* Family Safety & Red Flags Checklist */}
            <article className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                  Household Protection Checklist
                </span>
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  4 Warning Signs of Financial Scams &amp; Mis-selling
                </h3>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {SAFETY_RED_FLAGS.map((flag, idx) => (
                  <div
                    key={flag.title}
                    className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1"
                  >
                    <span className="font-mono text-[12px] font-semibold text-negative dark:text-negative-dark tabular-nums">
                      0{idx + 1}. Red Flag
                    </span>
                    <h4 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      {flag.title}
                    </h4>
                    <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                      {flag.detail}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        )}

        {/* Calm Next-Step Bridge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
          <p className="font-body text-[15px] leading-[22px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Want to test these ideas with your own monthly numbers in Indian Rupees?
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
            <a
              href="#calculators"
              className="inline-flex items-center gap-1.5 font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap"
            >
              <span>Open Goal Calculators</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="#reminders"
              className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap"
            >
              Ask a question →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
