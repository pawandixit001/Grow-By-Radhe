import {
  ArrowRight,
  ChevronDown,
  GraduationCap,
  RotateCcw,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  calculateEducation,
  calculateRetirement,
  calculateSip,
  formatCompactINR,
  formatINR,
  getSipMilestones,
  type CalculatorTabId,
} from '../utils/finance';

interface CalculatorsSectionProps {
  activeTab: CalculatorTabId;
  onChangeTab: (tab: CalculatorTabId) => void;
}

const TAB_ORDER: { id: CalculatorTabId; label: string; icon: typeof TrendingUp }[] = [
  { id: 'sip', label: 'SIP', icon: TrendingUp },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'retirement', label: 'Retirement', icon: Wallet },
];

const SIP_QUICK_AMOUNTS = [500, 2000, 5000, 10000];
const EDU_RETURN_SCENARIOS = [8, 10, 12];
const RET_INFLATION_SCENARIOS = [5, 6, 7];

interface SliderFieldProps {
  id: string;
  label: string;
  value: string;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  inputMode: 'numeric' | 'decimal';
  onChange: (value: string) => void;
  minLabel: string;
  maxLabel: string;
}

function SliderField({
  id,
  label,
  value,
  displayValue,
  min,
  max,
  step,
  inputMode,
  onChange,
  minLabel,
  maxLabel,
}: SliderFieldProps) {
  const numericVal = Math.max(min, Math.min(max, parseFloat(value) || min));

  return (
    <div className="flex flex-col gap-gutter-xs">
      <div className="flex items-baseline justify-between gap-gutter-sm">
        <label
          htmlFor={id}
          className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
        >
          {label}
        </label>
        <span className="font-mono text-label-sm font-semibold text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap">
          {displayValue}
        </span>
      </div>

      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode={inputMode}
        className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-body-md font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
      />

      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={numericVal}
        onChange={(e) => onChange(e.target.value)}
        className="w-full accent-light-primary dark:accent-dark-primary h-2 cursor-pointer"
      />
      <div className="flex items-center justify-between font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

export function CalculatorsSection({ activeTab, onChangeTab }: CalculatorsSectionProps) {
  // SIP state
  const [sipMonthly, setSipMonthly] = useState('2000');
  const [sipYears, setSipYears] = useState('10');
  const [sipRate, setSipRate] = useState('12');

  // Education state
  const [eduCost, setEduCost] = useState('500000');
  const [eduYears, setEduYears] = useState('12');
  const [eduInf, setEduInf] = useState('7');
  const [eduReturn, setEduReturn] = useState('10');

  // Retirement state
  const [retExp, setRetExp] = useState('25000');
  const [retYears, setRetYears] = useState('15');
  const [retInf, setRetInf] = useState('6');
  const [retDuration, setRetDuration] = useState('20');

  // Formula details disclosure
  const [showFormula, setShowFormula] = useState(false);

  const sipMonthlyNum = parseFloat(sipMonthly) || 0;
  const sipYearsNum = parseFloat(sipYears) || 1;
  const sipRateNum = parseFloat(sipRate) || 0;
  const sipResult = calculateSip(sipMonthlyNum, sipYearsNum, sipRateNum);
  const sipMilestones = getSipMilestones(sipMonthlyNum, sipYearsNum, sipRateNum);
  const sipDepositedShare =
    sipResult.total > 0 ? Math.min(100, (sipResult.invested / sipResult.total) * 100) : 100;
  const sipMultiple = sipResult.invested > 0 ? sipResult.total / sipResult.invested : 0;

  const eduCostNum = parseFloat(eduCost) || 0;
  const eduYearsNum = parseFloat(eduYears) || 1;
  const eduInfNum = parseFloat(eduInf) || 0;
  const eduReturnNum = parseFloat(eduReturn) || 0;
  const eduResult = calculateEducation(eduCostNum, eduYearsNum, eduInfNum, eduReturnNum);
  const eduBaseShare =
    eduResult.futureCost > 0
      ? Math.min(100, (eduCostNum / eduResult.futureCost) * 100)
      : 100;

  const retExpNum = parseFloat(retExp) || 0;
  const retYearsNum = parseFloat(retYears) || 1;
  const retInfNum = parseFloat(retInf) || 6;
  const retDurationNum = parseFloat(retDuration) || 20;
  const retResult = calculateRetirement(retExpNum, retYearsNum, retInfNum, retDurationNum, 10);

  const handleReset = () => {
    if (activeTab === 'sip') {
      setSipMonthly('2000');
      setSipYears('10');
      setSipRate('12');
    } else if (activeTab === 'education') {
      setEduCost('500000');
      setEduYears('12');
      setEduInf('7');
      setEduReturn('10');
    } else {
      setRetExp('25000');
      setRetYears('15');
      setRetInf('6');
      setRetDuration('20');
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = TAB_ORDER.findIndex((t) => t.id === activeTab);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onChangeTab(TAB_ORDER[(idx + 1) % TAB_ORDER.length].id);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onChangeTab(TAB_ORDER[(idx - 1 + TAB_ORDER.length) % TAB_ORDER.length].id);
    }
  };

  const handleNoopSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  const formulaExplanation =
    activeTab === 'sip'
      ? 'SIP Future Value = P × [((1 + r)^n − 1) / r] × (1 + r), where P is monthly saving, r is monthly assumed rate (annual rate ÷ 12 ÷ 100), and n is total months (years × 12).'
      : activeTab === 'education'
        ? 'Future Fee = Current Fee × (1 + inflation)^years. Monthly SIP Needed is solved from that future goal using the assumed annual return compounded monthly.'
        : 'Monthly Expense at Retirement = Today’s Expense × (1 + inflation)^years. Suggested Corpus = Monthly Expense at Retirement × 12 × Years in Retirement. Monthly SIP illustration assumes 10% p.a. compounding until retirement.';

  return (
    <section
      id="calculators"
      className="scroll-mt-28 bg-light-surface-container-low dark:bg-dark-surface-container-low px-page-margin md:px-gutter-lg py-section border-b border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
        {/* Heading & Segmented Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              Interactive Planning Tools · Indian Rupee Illustrations
            </span>
            <h2 className="font-headline text-headline-md md:text-headline-lg text-light-primary dark:text-dark-primary text-balance">
              Educational Goal Calculators
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Explore monthly amounts, inflation impact, and time horizons in Indian Rupees. All numbers update live and are mathematical illustrations only — not guaranteed returns.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Calculator sections"
            onKeyDown={handleTabKeyDown}
            className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shrink-0 w-full sm:w-auto"
          >
            {TAB_ORDER.map((tab) => {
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
                  onClick={() => onChangeTab(tab.id)}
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

        {/* PANEL 1: SIP */}
        {activeTab === 'sip' && (
          <div
            role="tabpanel"
            id="panel-sip"
            aria-labelledby="tab-sip"
            tabIndex={0}
            className="flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              <form
                onSubmit={handleNoopSubmit}
                className="lg:col-span-6 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                    SIP Illustration Calculator
                  </h3>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <SliderField
                    id="sip-monthly"
                    label="Monthly Saving (Rs.)"
                    value={sipMonthly}
                    displayValue={formatINR(sipMonthlyNum)}
                    min={500}
                    max={50000}
                    step={500}
                    inputMode="numeric"
                    onChange={setSipMonthly}
                    minLabel="Rs. 500"
                    maxLabel="Rs. 50,000"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {SIP_QUICK_AMOUNTS.map((amt) => {
                      const active = Math.round(sipMonthlyNum) === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setSipMonthly(String(amt))}
                          className={
                            active
                              ? 'px-2.5 py-1 rounded text-[12px] font-mono tabular-nums bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold'
                              : 'px-2.5 py-1 rounded text-[12px] font-mono tabular-nums border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors'
                          }
                        >
                          Rs. {amt.toLocaleString('en-IN')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SliderField
                  id="sip-years"
                  label="Time Period (Years)"
                  value={sipYears}
                  displayValue={`${Math.max(1, Math.min(40, Math.round(sipYearsNum)))} Years`}
                  min={1}
                  max={40}
                  step={1}
                  inputMode="numeric"
                  onChange={setSipYears}
                  minLabel="1 yr"
                  maxLabel="40 yrs"
                />

                <SliderField
                  id="sip-rate"
                  label="Assumed Annual Rate (% p.a.)"
                  value={sipRate}
                  displayValue={`${sipRateNum}% p.a.`}
                  min={1}
                  max={20}
                  step={0.5}
                  inputMode="decimal"
                  onChange={setSipRate}
                  minLabel="1%"
                  maxLabel="20%"
                />
              </form>

              <article className="lg:col-span-6 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <h4 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                      Estimated Value
                    </h4>
                    <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                      Not Guaranteed
                    </span>
                  </header>

                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Estimated Total ({Math.max(1, Math.round(sipYearsNum))} Years)
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-gutter-sm gap-y-1">
                      <span className="font-mono text-[28px] leading-[36px] md:text-[32px] md:leading-[40px] font-medium text-light-primary dark:text-dark-primary tabular-nums">
                        {formatINR(sipResult.total)}
                      </span>
                      <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                        ({formatCompactINR(sipResult.total)})
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-gutter-sm py-gutter-sm border-t border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <div>
                      <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Total Deposited
                      </div>
                      <div className="font-mono text-[15px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatINR(sipResult.invested)}
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Estimated Gain
                      </div>
                      <div className="font-mono text-[15px] font-medium text-positive dark:text-positive-dark tabular-nums">
                        +{formatINR(sipResult.gain)}
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Growth Multiple
                      </div>
                      <div className="font-mono text-[15px] font-medium text-light-primary dark:text-dark-primary tabular-nums">
                        {sipMultiple.toFixed(2)}×
                      </div>
                    </div>
                  </div>

                  {/* Proportional Bar */}
                  <div className="flex flex-col gap-1.5">
                    <div className="h-2.5 w-full rounded bg-light-secondary-container dark:bg-dark-secondary-container overflow-hidden flex">
                      <div
                        className="h-full bg-light-secondary dark:bg-dark-secondary transition-all duration-200"
                        style={{ width: `${sipDepositedShare}%` }}
                      />
                      <div
                        className="h-full bg-light-primary dark:bg-dark-primary transition-all duration-200"
                        style={{ width: `${100 - sipDepositedShare}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      <span>Deposited ({Math.round(sipDepositedShare)}%)</span>
                      <span>Estimated Gain ({Math.round(100 - sipDepositedShare)}%)</span>
                    </div>
                  </div>

                  {/* Milestone Growth Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
                          <th className="py-1.5 pr-2 font-medium">Year</th>
                          <th className="py-1.5 px-2 font-medium text-right">Deposited</th>
                          <th className="py-1.5 px-2 font-medium text-right">Est. Gain</th>
                          <th className="py-1.5 pl-2 font-medium text-right text-light-primary dark:text-dark-primary">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50 font-mono tabular-nums">
                        {sipMilestones.map((row) => (
                          <tr key={row.year}>
                            <td className="py-1.5 pr-2 text-light-on-surface dark:text-dark-on-surface">
                              Yr {row.year}
                            </td>
                            <td className="py-1.5 px-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                              {formatCompactINR(row.invested)}
                            </td>
                            <td className="py-1.5 px-2 text-right text-positive dark:text-positive-dark whitespace-nowrap">
                              +{formatCompactINR(row.gain)}
                            </td>
                            <td className="py-1.5 pl-2 text-right font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                              {formatCompactINR(row.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <p className="font-label text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Illustration only. Actual mutual fund returns fluctuate with market conditions and are never guaranteed.
                </p>
              </article>
            </div>
          </div>
        )}

        {/* PANEL 2: EDUCATION */}
        {activeTab === 'education' && (
          <div
            role="tabpanel"
            id="panel-education"
            aria-labelledby="tab-education"
            tabIndex={0}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"
          >
            <form
              onSubmit={handleNoopSubmit}
              className="lg:col-span-6 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  Children&apos;s Education Goal
                </h3>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <SliderField
                id="edu-cost"
                label="Current Cost of Degree (Rs.)"
                value={eduCost}
                displayValue={formatINR(eduCostNum)}
                min={50000}
                max={3000000}
                step={25000}
                inputMode="numeric"
                onChange={setEduCost}
                minLabel="Rs. 50,000"
                maxLabel="Rs. 30,00,000"
              />

              <SliderField
                id="edu-years"
                label="Years Until College"
                value={eduYears}
                displayValue={`${Math.max(1, Math.round(eduYearsNum))} Years`}
                min={2}
                max={25}
                step={1}
                inputMode="numeric"
                onChange={setEduYears}
                minLabel="2 yrs"
                maxLabel="25 yrs"
              />

              <SliderField
                id="edu-inf"
                label="Education Inflation (% p.a.)"
                value={eduInf}
                displayValue={`${eduInfNum}% p.a.`}
                min={3}
                max={15}
                step={0.5}
                inputMode="decimal"
                onChange={setEduInf}
                minLabel="3%"
                maxLabel="15%"
              />

              <SliderField
                id="edu-return"
                label="Assumed Saving Return (% p.a.)"
                value={eduReturn}
                displayValue={`${eduReturnNum}% p.a.`}
                min={4}
                max={16}
                step={0.5}
                inputMode="decimal"
                onChange={setEduReturn}
                minLabel="4%"
                maxLabel="16%"
              />
            </form>

            <article className="lg:col-span-6 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <h4 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                    Estimated Goal
                  </h4>
                  <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    Illustration Only
                  </span>
                </header>

                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Suggested Monthly Saving (@ {eduReturnNum}% est.)
                  </span>
                  <div className="flex flex-wrap items-baseline gap-x-gutter-sm gap-y-1">
                    <span className="font-mono text-[28px] leading-[36px] md:text-[32px] md:leading-[40px] font-medium text-light-primary dark:text-dark-primary tabular-nums">
                      {formatINR(eduResult.monthlySip)}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      / month
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-gutter-md py-gutter-sm border-t border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <div>
                    <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Future Fee Estimate
                    </div>
                    <div className="font-mono text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {formatINR(eduResult.futureCost)}
                    </div>
                    <div className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      ({formatCompactINR(eduResult.futureCost)})
                    </div>
                  </div>
                  <div>
                    <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Added by Inflation
                    </div>
                    <div className="font-mono text-[16px] font-semibold text-negative dark:text-negative-dark tabular-nums">
                      +{formatINR(eduResult.inflationImpact)}
                    </div>
                    <div className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      over {Math.max(1, Math.round(eduYearsNum))} years
                    </div>
                  </div>
                </div>

                {/* Current Cost vs Inflation Impact Bar */}
                <div className="flex flex-col gap-1.5">
                  <div className="h-2.5 w-full rounded bg-light-secondary-container dark:bg-dark-secondary-container overflow-hidden flex">
                    <div
                      className="h-full bg-light-primary dark:bg-dark-primary transition-all duration-200"
                      style={{ width: `${eduBaseShare}%` }}
                    />
                    <div
                      className="h-full bg-negative/75 dark:bg-negative-dark/75 transition-all duration-200"
                      style={{ width: `${100 - eduBaseShare}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    <span>Today&apos;s Fee ({Math.round(eduBaseShare)}%)</span>
                    <span>Inflation Increase ({Math.round(100 - eduBaseShare)}%)</span>
                  </div>
                </div>

                {/* Scenario Table */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Monthly Saving Sensitivity Comparison
                  </span>
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
                        <th className="py-1.5 pr-2 font-medium">Assumed Return</th>
                        <th className="py-1.5 px-2 font-medium text-right">Monthly SIP</th>
                        <th className="py-1.5 pl-2 font-medium text-right">Total Deposited</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50 font-mono tabular-nums">
                      {EDU_RETURN_SCENARIOS.map((rate) => {
                        const scenario = calculateEducation(
                          eduCostNum,
                          eduYearsNum,
                          eduInfNum,
                          rate,
                        );
                        return (
                          <tr key={rate}>
                            <td className="py-1.5 pr-2 text-light-on-surface dark:text-dark-on-surface">
                              {rate}% p.a.
                            </td>
                            <td className="py-1.5 px-2 text-right font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                              {formatINR(scenario.monthlySip)}
                            </td>
                            <td className="py-1.5 pl-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                              {formatCompactINR(scenario.totalDeposited)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="font-label text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Estimated for educational awareness only. Actual college fees and investment returns are not guaranteed.
              </p>
            </article>
          </div>
        )}

        {/* PANEL 3: RETIREMENT */}
        {activeTab === 'retirement' && (
          <div
            role="tabpanel"
            id="panel-retirement"
            aria-labelledby="tab-retirement"
            tabIndex={0}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"
          >
            <form
              onSubmit={handleNoopSubmit}
              className="lg:col-span-6 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                  Retirement Corpus Estimate
                </h3>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <SliderField
                id="ret-exp"
                label="Current Monthly Expense (Rs.)"
                value={retExp}
                displayValue={formatINR(retExpNum)}
                min={5000}
                max={150000}
                step={1000}
                inputMode="numeric"
                onChange={setRetExp}
                minLabel="Rs. 5,000"
                maxLabel="Rs. 1,50,000"
              />

              <SliderField
                id="ret-years"
                label="Years to Retirement"
                value={retYears}
                displayValue={`${Math.max(1, Math.round(retYearsNum))} Years`}
                min={1}
                max={35}
                step={1}
                inputMode="numeric"
                onChange={setRetYears}
                minLabel="1 yr"
                maxLabel="35 yrs"
              />

              <SliderField
                id="ret-inf"
                label="Assumed Inflation (% p.a.)"
                value={retInf}
                displayValue={`${retInfNum}% p.a.`}
                min={3}
                max={10}
                step={0.5}
                inputMode="decimal"
                onChange={setRetInf}
                minLabel="3%"
                maxLabel="10%"
              />

              <SliderField
                id="ret-duration"
                label="Years After Retirement"
                value={retDuration}
                displayValue={`${Math.max(5, Math.round(retDurationNum))} Years`}
                min={10}
                max={30}
                step={1}
                inputMode="numeric"
                onChange={setRetDuration}
                minLabel="10 yrs"
                maxLabel="30 yrs"
              />
            </form>

            <article className="lg:col-span-6 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <h4 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                    Estimated Requirement
                  </h4>
                  <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    Illustration Only
                  </span>
                </header>

                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Suggested {Math.max(5, Math.round(retDurationNum))}-Yr Corpus
                  </span>
                  <div className="flex flex-wrap items-baseline gap-x-gutter-sm gap-y-1">
                    <span className="font-mono text-[28px] leading-[36px] md:text-[32px] md:leading-[40px] font-medium text-light-primary dark:text-dark-primary tabular-nums">
                      {formatINR(retResult.corpus)}
                    </span>
                    <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                      ({formatCompactINR(retResult.corpus)})
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-gutter-md py-gutter-sm border-t border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <div>
                    <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Monthly Expense at Retirement
                    </div>
                    <div className="font-mono text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {formatINR(retResult.futureMonthly)}
                    </div>
                    <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      at {retInfNum}% p.a. inflation
                    </div>
                  </div>
                  <div>
                    <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Monthly SIP Illustration
                    </div>
                    <div className="font-mono text-[16px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                      {formatINR(retResult.monthlySipNeeded)}
                    </div>
                    <div className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      @ 10% p.a. assumed return
                    </div>
                  </div>
                </div>

                {/* Inflation Sensitivity Table */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Inflation Sensitivity ({Math.max(5, Math.round(retDurationNum))}-Yr Corpus)
                  </span>
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label">
                        <th className="py-1.5 pr-2 font-medium">Inflation</th>
                        <th className="py-1.5 px-2 font-medium text-right">Monthly Need</th>
                        <th className="py-1.5 pl-2 font-medium text-right">Corpus Needed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50 font-mono tabular-nums">
                      {RET_INFLATION_SCENARIOS.map((inf) => {
                        const scenario = calculateRetirement(
                          retExpNum,
                          retYearsNum,
                          inf,
                          retDurationNum,
                          10,
                        );
                        return (
                          <tr key={inf}>
                            <td className="py-1.5 pr-2 text-light-on-surface dark:text-dark-on-surface">
                              {inf}% p.a.
                            </td>
                            <td className="py-1.5 px-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                              {formatINR(scenario.futureMonthly)}
                            </td>
                            <td className="py-1.5 pl-2 text-right font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                              {formatCompactINR(scenario.corpus)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="font-label text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Simple awareness estimate (excludes post-retirement medical shocks and return changes). Not a guarantee of future expenses or returns.
              </p>
            </article>
          </div>
        )}

        {/* Formula Transparency Strip + Next Step Link */}
        <div className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
          <div className="px-gutter-lg py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <button
              type="button"
              aria-expanded={showFormula}
              onClick={() => setShowFormula((prev) => !prev)}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm font-medium text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors text-left"
            >
              <ChevronDown
                className={
                  showFormula
                    ? 'w-4 h-4 shrink-0 transition-transform duration-state-change ease-state-change rotate-180'
                    : 'w-4 h-4 shrink-0 transition-transform duration-state-change ease-state-change'
                }
                aria-hidden="true"
              />
              <span>How this calculation works (formula transparency)</span>
            </button>

            <a
              href="#reminders"
              className="inline-flex items-center gap-1.5 font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span>Discuss these numbers in Hindi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
          {showFormula && (
            <div className="px-gutter-lg py-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low dark:bg-dark-surface-container-low font-mono text-[12px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {formulaExplanation}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
