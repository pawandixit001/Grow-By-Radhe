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
  calculateStepUpSip,
  formatCompactINR,
  formatINR,
  type CalculatorTabId,
} from '../utils/finance';
import {
  GrowthBarChart,
  ScheduleLedger,
  StepUpControl,
} from './CalculatorVisuals';
import { WhatsAppIcon } from './WhatsAppIcon';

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
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-gutter-sm">
        <label
          htmlFor={id}
          className="font-label text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface"
        >
          {label}
        </label>
        <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap">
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
        className="w-full min-h-[42px] px-gutter-sm py-2 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-[14px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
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
  const [sipLumpSum, setSipLumpSum] = useState('0');
  const [sipYears, setSipYears] = useState('10');
  const [sipRate, setSipRate] = useState('12');
  const [sipInflation, setSipInflation] = useState('6');
  const [sipStepUpEnabled, setSipStepUpEnabled] = useState(false);
  const [sipStepUpPct, setSipStepUpPct] = useState('10');

  // Education state
  const [eduCost, setEduCost] = useState('500000');
  const [eduExisting, setEduExisting] = useState('0');
  const [eduYears, setEduYears] = useState('12');
  const [eduInf, setEduInf] = useState('7');
  const [eduReturn, setEduReturn] = useState('10');
  const [eduStepUpEnabled, setEduStepUpEnabled] = useState(false);
  const [eduStepUpPct, setEduStepUpPct] = useState('10');

  // Retirement state
  const [retExp, setRetExp] = useState('25000');
  const [retExisting, setRetExisting] = useState('0');
  const [retYears, setRetYears] = useState('15');
  const [retInf, setRetInf] = useState('6');
  const [retDuration, setRetDuration] = useState('20');
  const [retReturn, setRetReturn] = useState('10');
  const [retStepUpEnabled, setRetStepUpEnabled] = useState(false);
  const [retStepUpPct, setRetStepUpPct] = useState('10');

  // Formula details disclosure
  const [showFormula, setShowFormula] = useState(false);

  // Compute SIP
  const sipMonthlyNum = Math.max(0, parseFloat(sipMonthly) || 0);
  const sipLumpNum = Math.max(0, parseFloat(sipLumpSum) || 0);
  const sipYearsNum = Math.max(1, Math.min(40, Math.round(parseFloat(sipYears) || 1)));
  const sipRateNum = Math.max(0, Math.min(25, parseFloat(sipRate) || 0));
  const sipInflationNum = Math.max(0, Math.min(15, parseFloat(sipInflation) || 0));
  const activeSipStepUp = sipStepUpEnabled
    ? Math.max(0, Math.min(25, parseFloat(sipStepUpPct) || 0))
    : 0;

  const sipResult = calculateStepUpSip(
    sipMonthlyNum,
    sipYearsNum,
    sipRateNum,
    activeSipStepUp,
    sipLumpNum,
    sipInflationNum,
  );
  const sipFlatResult = calculateStepUpSip(
    sipMonthlyNum,
    sipYearsNum,
    sipRateNum,
    0,
    sipLumpNum,
    sipInflationNum,
  );
  const sipExtraFromStepUp = Math.max(0, sipResult.total - sipFlatResult.total);
  const sipExtraPct =
    sipFlatResult.total > 0 ? (sipExtraFromStepUp / sipFlatResult.total) * 100 : 0;
  const sipDepositedShare =
    sipResult.total > 0 ? Math.min(100, (sipResult.invested / sipResult.total) * 100) : 100;

  // Compute Education
  const eduCostNum = Math.max(0, parseFloat(eduCost) || 0);
  const eduExistingNum = Math.max(0, parseFloat(eduExisting) || 0);
  const eduYearsNum = Math.max(1, Math.min(30, Math.round(parseFloat(eduYears) || 1)));
  const eduInfNum = Math.max(0, Math.min(20, parseFloat(eduInf) || 0));
  const eduReturnNum = Math.max(0, Math.min(25, parseFloat(eduReturn) || 0));
  const activeEduStepUp = eduStepUpEnabled
    ? Math.max(0, Math.min(25, parseFloat(eduStepUpPct) || 0))
    : 0;

  const eduResult = calculateEducation(
    eduCostNum,
    eduYearsNum,
    eduInfNum,
    eduReturnNum,
    activeEduStepUp,
    eduExistingNum,
  );
  const eduBaseShare =
    eduResult.futureCost > 0 ? Math.min(100, (eduCostNum / eduResult.futureCost) * 100) : 100;
  const eduStartReduction = Math.max(0, eduResult.flatMonthlySip - eduResult.monthlySip);
  const eduStartReductionPct =
    eduResult.flatMonthlySip > 0 ? (eduStartReduction / eduResult.flatMonthlySip) * 100 : 0;

  // Compute Retirement
  const retExpNum = Math.max(0, parseFloat(retExp) || 0);
  const retExistingNum = Math.max(0, parseFloat(retExisting) || 0);
  const retYearsNum = Math.max(1, Math.min(40, Math.round(parseFloat(retYears) || 1)));
  const retInfNum = Math.max(0, Math.min(15, parseFloat(retInf) || 0));
  const retDurationNum = Math.max(5, Math.min(35, Math.round(parseFloat(retDuration) || 20)));
  const retReturnNum = Math.max(0, Math.min(25, parseFloat(retReturn) || 10));
  const activeRetStepUp = retStepUpEnabled
    ? Math.max(0, Math.min(25, parseFloat(retStepUpPct) || 0))
    : 0;

  const retResult = calculateRetirement(
    retExpNum,
    retYearsNum,
    retInfNum,
    retDurationNum,
    retReturnNum,
    activeRetStepUp,
    retExistingNum,
  );
  const retStartReduction = Math.max(0, retResult.flatMonthlySip - retResult.monthlySipNeeded);
  const retStartReductionPct =
    retResult.flatMonthlySip > 0 ? (retStartReduction / retResult.flatMonthlySip) * 100 : 0;

  const handleReset = () => {
    if (activeTab === 'sip') {
      setSipMonthly('2000');
      setSipLumpSum('0');
      setSipYears('10');
      setSipRate('12');
      setSipInflation('6');
      setSipStepUpEnabled(false);
      setSipStepUpPct('10');
    } else if (activeTab === 'education') {
      setEduCost('500000');
      setEduExisting('0');
      setEduYears('12');
      setEduInf('7');
      setEduReturn('10');
      setEduStepUpEnabled(false);
      setEduStepUpPct('10');
    } else {
      setRetExp('25000');
      setRetExisting('0');
      setRetYears('15');
      setRetInf('6');
      setRetDuration('20');
      setRetReturn('10');
      setRetStepUpEnabled(false);
      setRetStepUpPct('10');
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

  const whatsappSummaryMessage =
    activeTab === 'sip'
      ? `Namaste Radhe, I ran a SIP calculation on Nivesh by Radhe:\n- Starting SIP: ${formatINR(sipMonthlyNum)}/mo${sipLumpNum > 0 ? `\n- Initial Lump Sum: ${formatINR(sipLumpNum)}` : ''}${activeSipStepUp > 0 ? `\n- Annual Step-Up: ${activeSipStepUp}%/yr (Final SIP: ${formatINR(sipResult.finalMonthly)}/mo)` : ''}\n- Duration: ${sipYearsNum} yrs | Assumed Rate: ${sipRateNum}% p.a.\n- Total Deposited: ${formatCompactINR(sipResult.invested)}\n- Estimated Value: ${formatCompactINR(sipResult.total)} (Real value @ ${sipInflationNum}% inflation: ${formatCompactINR(sipResult.realTotal)})\nPlease help me understand this better.`
      : activeTab === 'education'
        ? `Namaste Radhe, I ran an Education Goal calculation on Nivesh by Radhe:\n- Current Degree Cost: ${formatINR(eduCostNum)}${eduExistingNum > 0 ? `\n- Already Saved: ${formatINR(eduExistingNum)}` : ''}\n- Time Horizon: ${eduYearsNum} yrs | Education Inflation: ${eduInfNum}% p.a.\n- Future Fee Estimate: ${formatCompactINR(eduResult.futureCost)}\n- Assumed Return: ${eduReturnNum}% p.a.${activeEduStepUp > 0 ? ` | Step-Up: ${activeEduStepUp}%/yr` : ''}\n- Starting Monthly SIP Needed: ${formatINR(eduResult.monthlySip)}/mo\nPlease help me plan this milestone.`
        : `Namaste Radhe, I ran a Retirement calculation on Nivesh by Radhe:\n- Current Monthly Expense: ${formatINR(retExpNum)}${retExistingNum > 0 ? `\n- Existing Corpus: ${formatINR(retExistingNum)}` : ''}\n- Years to Retirement: ${retYearsNum} yrs | Duration: ${retDurationNum} yrs\n- Inflation: ${retInfNum}% p.a. | Assumed Return: ${retReturnNum}% p.a.${activeRetStepUp > 0 ? ` | Step-Up: ${activeRetStepUp}%/yr` : ''}\n- Estimated Corpus Needed: ${formatCompactINR(retResult.corpus)}\n- Starting Monthly SIP Needed: ${formatINR(retResult.monthlySipNeeded)}/mo\nPlease explain this estimate in simple Hindi.`;

  const whatsappSummaryUrl = `https://wa.me/919569862667?text=${encodeURIComponent(whatsappSummaryMessage)}`;

  const formulaExplanation =
    activeTab === 'sip'
      ? 'Month-by-month annuity-due compounding: each month Balance = (Balance + P_year) × (1 + r), where r = annual rate ÷ 12 ÷ 100 and P_year = P_start × (1 + stepUp)^(year − 1). When Step-Up = 0% and Lump Sum = Rs. 0, this equals P × [((1 + r)^n − 1) / r] × (1 + r). Today’s Purchasing Power = Final Value ÷ (1 + inflation)^years.'
      : activeTab === 'education'
        ? 'Future Fee = Current Fee × (1 + inflation)^years. Remaining Target = max(0, Future Fee − Existing Saved × (1 + r)^months). Starting Monthly SIP is solved proportionally against the future value of a Rs. 1/mo annuity-due Step-Up SIP with the chosen annual step-up percentage.'
        : 'Monthly Expense at Retirement = Today’s Expense × (1 + inflation)^years. Suggested Corpus = Monthly Expense at Retirement × 12 × Years in Retirement. Remaining Target subtracts compounded existing savings. Starting Monthly SIP is solved proportionally for the chosen return rate and annual step-up percentage.';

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
              Interactive Planning Workbench · Step-Up SIP &amp; Yearly Schedules
            </span>
            <h2 className="font-headline text-headline-md md:text-headline-lg text-light-primary dark:text-dark-primary text-balance">
              Goal &amp; Step-Up SIP Calculators
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Model monthly savings, annual step-up increments, inflation impact, existing savings, and full year-by-year compounding schedules in Indian Rupees. Mathematical illustrations only — not guaranteed returns.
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
                className="lg:col-span-5 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                    SIP Parameters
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

                <div className="flex flex-col gap-1.5">
                  <SliderField
                    id="sip-monthly"
                    label="Starting Monthly SIP (Rs.)"
                    value={sipMonthly}
                    displayValue={formatINR(sipMonthlyNum)}
                    min={500}
                    max={100000}
                    step={500}
                    inputMode="numeric"
                    onChange={setSipMonthly}
                    minLabel="Rs. 500"
                    maxLabel="Rs. 1,00,000"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {SIP_QUICK_AMOUNTS.map((amt) => {
                      const active = Math.round(sipMonthlyNum) === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setSipMonthly(String(amt))}
                          className={
                            active
                              ? 'px-2.5 py-1 rounded text-[11px] font-mono tabular-nums bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold'
                              : 'px-2.5 py-1 rounded text-[11px] font-mono tabular-nums border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors'
                          }
                        >
                          Rs. {amt.toLocaleString('en-IN')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <StepUpControl
                  idPrefix="sip"
                  enabled={sipStepUpEnabled}
                  onToggle={setSipStepUpEnabled}
                  percent={sipStepUpPct}
                  onChangePercent={setSipStepUpPct}
                  helperText="Automatically step up your monthly SIP every 12 months."
                />

                <SliderField
                  id="sip-years"
                  label="Investment Horizon (Years)"
                  value={sipYears}
                  displayValue={`${sipYearsNum} Years`}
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
                  label="Assumed Annual Return (% p.a.)"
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="sip-lump"
                      className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      Initial Lump Sum (Rs.)
                    </label>
                    <input
                      id="sip-lump"
                      type="number"
                      min={0}
                      max={2500000}
                      step={5000}
                      inputMode="numeric"
                      value={sipLumpSum}
                      onChange={(e) => setSipLumpSum(e.target.value)}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-[13px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="sip-inf"
                      className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      Inflation Adjust (% p.a.)
                    </label>
                    <input
                      id="sip-inf"
                      type="number"
                      min={0}
                      max={15}
                      step={0.5}
                      inputMode="decimal"
                      value={sipInflation}
                      onChange={(e) => setSipInflation(e.target.value)}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-[13px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
                    />
                  </div>
                </div>
              </form>

              <article className="lg:col-span-7 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <h4 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                      {activeSipStepUp > 0 ? 'Step-Up SIP Projection' : 'SIP Projection Summary'}
                    </h4>
                    <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                      Not Guaranteed
                    </span>
                  </header>

                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Estimated Total Value ({sipYearsNum} Years{activeSipStepUp > 0 ? ` · +${activeSipStepUp}%/yr Step-Up` : ''})
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-gutter-sm gap-y-1">
                      <span className="font-mono text-[30px] leading-[38px] md:text-[36px] md:leading-[44px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                        {formatINR(sipResult.total)}
                      </span>
                      <span className="font-mono text-[15px] text-light-secondary dark:text-dark-secondary tabular-nums">
                        ({formatCompactINR(sipResult.total)})
                      </span>
                    </div>
                  </div>

                  {activeSipStepUp > 0 && sipExtraFromStepUp > 0 && (
                    <div className="p-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="font-body text-[13px] leading-[20px] text-light-on-secondary-container dark:text-dark-on-secondary-container">
                        <strong>Step-Up Advantage:</strong> +{formatCompactINR(sipExtraFromStepUp)} extra vs. flat SIP (+{sipExtraPct.toFixed(0)}%).
                      </div>
                      <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap tabular-nums">
                        Final Yr: {formatINR(sipResult.finalMonthly)}/mo
                      </span>
                    </div>
                  )}

                  {/* 4-metric KPI strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm py-gutter-sm border-t border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Total Deposited
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatCompactINR(sipResult.invested)}
                      </div>
                      <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {formatINR(sipResult.invested)}
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Est. Wealth Gain
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-positive dark:text-positive-dark tabular-nums">
                        +{formatCompactINR(sipResult.gain)}
                      </div>
                      <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {Math.round(100 - sipDepositedShare)}% of total
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Growth Multiple
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                        {sipResult.multiple.toFixed(2)}×
                      </div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        on invested capital
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Real Value (Today)
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatCompactINR(sipResult.realTotal)}
                      </div>
                      <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        @ {sipInflationNum}% inflation
                      </div>
                    </div>
                  </div>

                  {/* Proportional Bar */}
                  <div className="flex flex-col gap-1.5">
                    <div className="h-3 w-full rounded bg-light-secondary-container dark:bg-dark-secondary-container overflow-hidden flex">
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

                  {/* Flat vs Step-Up Comparison Snapshot */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-[13px]">
                    <div className="p-gutter-sm rounded border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/40 flex flex-col gap-0.5">
                      <span className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Flat SIP (0% Step-Up)
                      </span>
                      <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatINR(sipFlatResult.total)}
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        Deposited {formatCompactINR(sipFlatResult.invested)} · Constant {formatINR(sipMonthlyNum)}/mo
                      </span>
                    </div>
                    <div className="p-gutter-sm rounded border border-light-primary/30 dark:border-dark-primary/30 bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/40 flex flex-col gap-0.5">
                      <span className="font-label text-[11px] text-light-primary dark:text-dark-primary font-semibold">
                        {activeSipStepUp > 0 ? `Step-Up SIP (+${activeSipStepUp}%/yr)` : 'Step-Up Tip'}
                      </span>
                      {activeSipStepUp > 0 ? (
                        <>
                          <span className="font-mono font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                            {formatINR(sipResult.total)}
                          </span>
                          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {formatINR(sipMonthlyNum)} → {formatINR(sipResult.finalMonthly)}/mo
                          </span>
                        </>
                      ) : (
                        <span className="font-body text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Turn on Annual Step-Up SIP on the left to see how raising your SIP by 10%/yr compounds wealth.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="font-label text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Illustration only. Actual mutual fund returns fluctuate with market conditions and are never guaranteed.
                </p>
              </article>
            </div>

            <GrowthBarChart
              title="Year-by-Year Wealth Growth (Principal vs. Estimated Gain)"
              schedule={sipResult.schedule}
              comparisonSchedule={activeSipStepUp > 0 ? sipFlatResult.schedule : undefined}
              comparisonLabel="Flat SIP (0%)"
            />

            <ScheduleLedger
              title="SIP Amortization Schedule"
              filename={`nivesh-sip-schedule-${sipYearsNum}yrs.csv`}
              schedule={sipResult.schedule}
            />
          </div>
        )}

        {/* PANEL 2: EDUCATION */}
        {activeTab === 'education' && (
          <div
            role="tabpanel"
            id="panel-education"
            aria-labelledby="tab-education"
            tabIndex={0}
            className="flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              <form
                onSubmit={handleNoopSubmit}
                className="lg:col-span-5 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                    Education Goal Inputs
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
                  max={5000000}
                  step={25000}
                  inputMode="numeric"
                  onChange={setEduCost}
                  minLabel="Rs. 50,000"
                  maxLabel="Rs. 50,00,000"
                />

                <SliderField
                  id="edu-years"
                  label="Years Until College"
                  value={eduYears}
                  displayValue={`${eduYearsNum} Years`}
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
                  max={18}
                  step={0.5}
                  inputMode="decimal"
                  onChange={setEduReturn}
                  minLabel="4%"
                  maxLabel="18%"
                />

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="edu-existing"
                    className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    Already Saved for This Goal (Rs.)
                  </label>
                  <input
                    id="edu-existing"
                    type="number"
                    min={0}
                    max={2500000}
                    step={5000}
                    inputMode="numeric"
                    value={eduExisting}
                    onChange={(e) => setEduExisting(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-[13px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
                  />
                </div>

                <StepUpControl
                  idPrefix="edu"
                  enabled={eduStepUpEnabled}
                  onToggle={setEduStepUpEnabled}
                  percent={eduStepUpPct}
                  onChangePercent={setEduStepUpPct}
                  helperText="Start smaller today and raise your education SIP every year."
                />
              </form>

              <article className="lg:col-span-7 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <h4 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                      Education Funding Plan
                    </h4>
                    <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                      Illustration Only
                    </span>
                  </header>

                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {activeEduStepUp > 0
                        ? `Starting Year-1 Monthly SIP (@ ${eduReturnNum}% est., +${activeEduStepUp}%/yr step-up)`
                        : `Suggested Monthly SIP (@ ${eduReturnNum}% est.)`}
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-gutter-sm gap-y-1">
                      <span className="font-mono text-[30px] leading-[38px] md:text-[36px] md:leading-[44px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                        {formatINR(eduResult.monthlySip)}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        / month
                      </span>
                    </div>
                  </div>

                  {activeEduStepUp > 0 && eduStartReduction > 0 && (
                    <div className="p-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="font-body text-[13px] leading-[20px] text-light-on-secondary-container dark:text-dark-on-secondary-container">
                        <strong>Easier Start:</strong> {eduStartReductionPct.toFixed(0)}% lower in Year 1 than flat SIP ({formatINR(eduResult.flatMonthlySip)}/mo).
                      </div>
                      <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap tabular-nums">
                        Final Yr: {formatINR(eduResult.finalMonthlySip)}/mo
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm py-gutter-sm border-t border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Future Fee Estimate
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatCompactINR(eduResult.futureCost)}
                      </div>
                      <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {formatINR(eduResult.futureCost)}
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Added by Inflation
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-negative dark:text-negative-dark tabular-nums">
                        +{formatCompactINR(eduResult.inflationImpact)}
                      </div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        over {eduYearsNum} yrs
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Your Total Deposit
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatCompactINR(eduResult.totalDeposited)}
                      </div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        incl. saved amount
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Est. Growth Share
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-positive dark:text-positive-dark tabular-nums">
                        +{formatCompactINR(eduResult.estimatedGain)}
                      </div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        compounding help
                      </div>
                    </div>
                  </div>

                  {/* Current Cost vs Inflation Impact Bar */}
                  <div className="flex flex-col gap-1.5">
                    <div className="h-3 w-full rounded bg-light-secondary-container dark:bg-dark-secondary-container overflow-hidden flex">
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

                  {/* Scenario Sensitivity Table */}
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Return Sensitivity Comparison{activeEduStepUp > 0 ? ` (with ${activeEduStepUp}%/yr Step-Up)` : ''}
                    </span>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                            <th className="py-1.5 pr-2 font-medium">Assumed Return</th>
                            <th className="py-1.5 px-2 font-medium text-right">Start SIP / mo</th>
                            <th className="py-1.5 px-2 font-medium text-right">Final Yr SIP</th>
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
                              activeEduStepUp,
                              eduExistingNum,
                            );
                            return (
                              <tr key={rate}>
                                <td className="py-1.5 pr-2 text-light-on-surface dark:text-dark-on-surface">
                                  {rate}% p.a.
                                </td>
                                <td className="py-1.5 px-2 text-right font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                                  {formatINR(scenario.monthlySip)}
                                </td>
                                <td className="py-1.5 px-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                                  {formatINR(scenario.finalMonthlySip)}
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
                </div>

                <p className="font-label text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Estimated for educational awareness only. Actual college fees and investment returns are not guaranteed.
                </p>
              </article>
            </div>

            <GrowthBarChart
              title="Education Corpus Build-Up (Year-by-Year)"
              schedule={eduResult.schedule}
            />

            <ScheduleLedger
              title="Education Goal Schedule"
              filename={`nivesh-education-plan-${eduYearsNum}yrs.csv`}
              schedule={eduResult.schedule}
            />
          </div>
        )}

        {/* PANEL 3: RETIREMENT */}
        {activeTab === 'retirement' && (
          <div
            role="tabpanel"
            id="panel-retirement"
            aria-labelledby="tab-retirement"
            tabIndex={0}
            className="flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              <form
                onSubmit={handleNoopSubmit}
                className="lg:col-span-5 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                    Retirement Inputs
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
                  max={200000}
                  step={1000}
                  inputMode="numeric"
                  onChange={setRetExp}
                  minLabel="Rs. 5,000"
                  maxLabel="Rs. 2,00,000"
                />

                <SliderField
                  id="ret-years"
                  label="Years to Retirement"
                  value={retYears}
                  displayValue={`${retYearsNum} Years`}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <SliderField
                    id="ret-duration"
                    label="Years After Retirement"
                    value={retDuration}
                    displayValue={`${retDurationNum} Yrs`}
                    min={10}
                    max={35}
                    step={1}
                    inputMode="numeric"
                    onChange={setRetDuration}
                    minLabel="10 yrs"
                    maxLabel="35 yrs"
                  />
                  <SliderField
                    id="ret-return"
                    label="Assumed Return (% p.a.)"
                    value={retReturn}
                    displayValue={`${retReturnNum}%`}
                    min={4}
                    max={18}
                    step={0.5}
                    inputMode="decimal"
                    onChange={setRetReturn}
                    minLabel="4%"
                    maxLabel="18%"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="ret-existing"
                    className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    Existing Retirement Savings (Rs.)
                  </label>
                  <input
                    id="ret-existing"
                    type="number"
                    min={0}
                    max={10000000}
                    step={10000}
                    inputMode="numeric"
                    value={retExisting}
                    onChange={(e) => setRetExisting(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-low text-[13px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
                  />
                </div>

                <StepUpControl
                  idPrefix="ret"
                  enabled={retStepUpEnabled}
                  onToggle={setRetStepUpEnabled}
                  percent={retStepUpPct}
                  onChangePercent={setRetStepUpPct}
                  helperText="Gradually increase retirement savings as salary grows each year."
                />
              </form>

              <article className="lg:col-span-7 bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <h4 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                      Retirement Corpus Plan
                    </h4>
                    <span className="font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                      Illustration Only
                    </span>
                  </header>

                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Suggested {retDurationNum}-Year Retirement Corpus
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-gutter-sm gap-y-1">
                      <span className="font-mono text-[30px] leading-[38px] md:text-[36px] md:leading-[44px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                        {formatINR(retResult.corpus)}
                      </span>
                      <span className="font-mono text-[15px] text-light-secondary dark:text-dark-secondary tabular-nums">
                        ({formatCompactINR(retResult.corpus)})
                      </span>
                    </div>
                  </div>

                  {activeRetStepUp > 0 && retStartReduction > 0 && (
                    <div className="p-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="font-body text-[13px] leading-[20px] text-light-on-secondary-container dark:text-dark-on-secondary-container">
                        <strong>Step-Up Relief:</strong> Start {retStartReductionPct.toFixed(0)}% lower than flat SIP ({formatINR(retResult.flatMonthlySip)}/mo).
                      </div>
                      <span className="font-mono text-[12px] font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap tabular-nums">
                        Final Yr: {formatINR(retResult.finalMonthlySip)}/mo
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm py-gutter-sm border-t border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Monthly Need Then
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatCompactINR(retResult.futureMonthly)}
                      </div>
                      <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {retResult.inflationMultiplier.toFixed(2)}× today
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Start Monthly SIP
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                        {formatINR(retResult.monthlySipNeeded)}
                      </div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        @ {retReturnNum}% p.a. est.
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Total Deposited
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatCompactINR(retResult.totalDeposited)}
                      </div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        incl. existing
                      </div>
                    </div>
                    <div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Est. Wealth Gain
                      </div>
                      <div className="font-mono text-[15px] font-semibold text-positive dark:text-positive-dark tabular-nums">
                        +{formatCompactINR(retResult.estimatedGain)}
                      </div>
                      <div className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        over {retYearsNum} yrs
                      </div>
                    </div>
                  </div>

                  {/* Inflation Sensitivity Table */}
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Inflation Sensitivity ({retDurationNum}-Yr Corpus)
                    </span>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
                            <th className="py-1.5 pr-2 font-medium">Inflation</th>
                            <th className="py-1.5 px-2 font-medium text-right">Monthly Need</th>
                            <th className="py-1.5 px-2 font-medium text-right">Corpus Needed</th>
                            <th className="py-1.5 pl-2 font-medium text-right">Start SIP / mo</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50 font-mono tabular-nums">
                          {RET_INFLATION_SCENARIOS.map((inf) => {
                            const scenario = calculateRetirement(
                              retExpNum,
                              retYearsNum,
                              inf,
                              retDurationNum,
                              retReturnNum,
                              activeRetStepUp,
                              retExistingNum,
                            );
                            return (
                              <tr key={inf}>
                                <td className="py-1.5 pr-2 text-light-on-surface dark:text-dark-on-surface">
                                  {inf}% p.a.
                                </td>
                                <td className="py-1.5 px-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                                  {formatINR(scenario.futureMonthly)}
                                </td>
                                <td className="py-1.5 px-2 text-right font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                                  {formatCompactINR(scenario.corpus)}
                                </td>
                                <td className="py-1.5 pl-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                                  {formatINR(scenario.monthlySipNeeded)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <p className="font-label text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Simple awareness estimate (excludes post-retirement medical shocks and return changes). Not a guarantee of future expenses or returns.
                </p>
              </article>
            </div>

            <GrowthBarChart
              title="Retirement Corpus Build-Up (Year-by-Year)"
              schedule={retResult.schedule}
            />

            <ScheduleLedger
              title="Retirement Accumulation Schedule"
              filename={`nivesh-retirement-plan-${retYearsNum}yrs.csv`}
              schedule={retResult.schedule}
            />
          </div>
        )}

        {/* Formula Transparency Strip + WhatsApp & Next Step Links */}
        <div className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
          <div className="px-gutter-md md:px-gutter-lg py-gutter-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-sm">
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

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={whatsappSummaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[38px] rounded-md bg-whatsapp hover:bg-whatsapp-hover text-on-whatsapp border border-[#09554C]/40 dark:border-white/15 shadow-sm hover:shadow font-label text-[13px] font-semibold tracking-[0.01em] transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>Send This Plan on WhatsApp</span>
              </a>

              <a
                href="#reminders"
                className="inline-flex items-center gap-1.5 font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                <span>Set a reminder</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          {showFormula && (
            <div className="px-gutter-md md:px-gutter-lg py-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low dark:bg-dark-surface-container-low font-mono text-[12px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {formulaExplanation}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
