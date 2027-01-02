export type NavSectionId = 'home' | 'learn' | 'goals' | 'calculators' | 'reminders' | 'contact';

export type CalculatorTabId = 'sip' | 'education' | 'retirement';

export interface YearlyScheduleRow {
  year: number;
  monthlySip: number;
  annualInvested: number;
  cumulativeInvested: number;
  interestEarnedYear: number;
  cumulativeGain: number;
  closingBalance: number;
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return 'Rs. ' + Math.round(safe).toLocaleString('en-IN');
}

export function formatCompactINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (safe >= 10000000) {
    return `Rs. ${(safe / 10000000).toFixed(2)} Cr`;
  }
  if (safe >= 100000) {
    return `Rs. ${(safe / 100000).toFixed(2)} L`;
  }
  if (safe >= 1000) {
    return `Rs. ${(safe / 1000).toFixed(1)} K`;
  }
  return formatINR(safe);
}

/**
 * Computes SIP projection with optional annual step-up percentage,
 * optional initial lump sum, and optional inflation adjustment.
 * Uses annuity-due monthly compounding (deposit at start of each month)
 * so stepUp = 0 and initialLumpSum = 0 matches the classic SIP formula.
 */
export function calculateStepUpSip(
  monthly: number,
  years: number,
  annualRate: number,
  annualStepUpPct = 0,
  initialLumpSum = 0,
  inflationRate = 0,
) {
  const p0 = Math.max(0, Number.isFinite(monthly) ? monthly : 0);
  const y = Math.max(1, Math.min(40, Math.round(Number.isFinite(years) ? years : 1)));
  const rate = Math.max(0, Math.min(25, Number.isFinite(annualRate) ? annualRate : 0));
  const stepUp = Math.max(0, Math.min(30, Number.isFinite(annualStepUpPct) ? annualStepUpPct : 0));
  const lump = Math.max(0, Number.isFinite(initialLumpSum) ? initialLumpSum : 0);
  const inf = Math.max(0, Math.min(15, Number.isFinite(inflationRate) ? inflationRate : 0));

  const monthlyRate = rate / 12 / 100;
  let balance = lump;
  let cumulativeInvested = lump;
  let currentMonthly = p0;
  const schedule: YearlyScheduleRow[] = [];

  for (let yr = 1; yr <= y; yr++) {
    if (yr > 1 && stepUp > 0) {
      currentMonthly = currentMonthly * (1 + stepUp / 100);
    }
    const startBalance = balance;
    const annualInvested = currentMonthly * 12;

    for (let m = 0; m < 12; m++) {
      balance = (balance + currentMonthly) * (1 + monthlyRate);
    }

    cumulativeInvested += annualInvested;
    const interestEarnedYear = Math.max(0, balance - startBalance - annualInvested);
    const cumulativeGain = Math.max(0, balance - cumulativeInvested);

    schedule.push({
      year: yr,
      monthlySip: currentMonthly,
      annualInvested,
      cumulativeInvested,
      interestEarnedYear,
      cumulativeGain,
      closingBalance: balance,
    });
  }

  const total = balance;
  const invested = cumulativeInvested;
  const gain = Math.max(0, total - invested);
  const multiple = invested > 0 ? total / invested : 0;
  const realTotal = inf > 0 ? total / Math.pow(1 + inf / 100, y) : total;

  return {
    invested,
    total,
    gain,
    multiple,
    finalMonthly: currentMonthly,
    realTotal,
    schedule,
  };
}

export function calculateSip(monthly: number, years: number, annualRate: number) {
  const res = calculateStepUpSip(monthly, years, annualRate, 0, 0, 0);
  return { invested: res.invested, total: res.total, gain: res.gain };
}

export function getSipMilestones(
  monthly: number,
  years: number,
  annualRate: number,
  annualStepUpPct = 0,
  initialLumpSum = 0,
) {
  const maxYear = Math.max(1, Math.min(40, Math.round(years)));
  const full = calculateStepUpSip(monthly, maxYear, annualRate, annualStepUpPct, initialLumpSum);
  const candidates = [1, 3, 5, 10, 15, 20, 25, 30, 35, 40].filter((yr) => yr < maxYear);
  const selectedYears = new Set([...candidates, maxYear].slice(-5));
  return full.schedule.filter((row) => selectedYears.has(row.year));
}

export function solveStepUpSipForTarget(
  targetCorpus: number,
  years: number,
  annualRate: number,
  annualStepUpPct = 0,
) {
  const target = Math.max(0, Number.isFinite(targetCorpus) ? targetCorpus : 0);
  if (target === 0) return 0;
  const unit = calculateStepUpSip(1, years, annualRate, annualStepUpPct, 0, 0);
  return unit.total > 0 ? target / unit.total : 0;
}

export function calculateEducation(
  currentCost: number,
  years: number,
  inflationRate: number,
  assumedReturnRate = 10,
  annualStepUpPct = 0,
  existingSaved = 0,
) {
  const cost = Math.max(0, Number.isFinite(currentCost) ? currentCost : 0);
  const y = Math.max(1, Math.min(30, Math.round(Number.isFinite(years) ? years : 1)));
  const inf = Math.max(0, Math.min(20, Number.isFinite(inflationRate) ? inflationRate : 0));
  const ret = Math.max(0, Math.min(25, Number.isFinite(assumedReturnRate) ? assumedReturnRate : 0));
  const stepUp = Math.max(0, Math.min(30, Number.isFinite(annualStepUpPct) ? annualStepUpPct : 0));
  const existing = Math.max(0, Number.isFinite(existingSaved) ? existingSaved : 0);

  const futureCost = cost * Math.pow(1 + inf / 100, y);
  const inflationImpact = Math.max(0, futureCost - cost);
  const existingFutureValue = existing * Math.pow(1 + ret / 12 / 100, y * 12);
  const remainingTarget = Math.max(0, futureCost - existingFutureValue);

  const flatMonthlySip = solveStepUpSipForTarget(remainingTarget, y, ret, 0);
  const monthlySip = solveStepUpSipForTarget(remainingTarget, y, ret, stepUp);
  const proj = calculateStepUpSip(monthlySip, y, ret, stepUp, existing, 0);

  return {
    futureCost,
    inflationImpact,
    existingFutureValue,
    remainingTarget,
    monthlySip,
    flatMonthlySip,
    finalMonthlySip: proj.finalMonthly,
    totalDeposited: proj.invested,
    estimatedGain: proj.gain,
    schedule: proj.schedule,
  };
}

export function calculateRetirement(
  currentMonthlyExpense: number,
  yearsToRetirement: number,
  inflationRate = 6,
  yearsInRetirement = 20,
  assumedReturnRate = 10,
  annualStepUpPct = 0,
  existingCorpus = 0,
) {
  const exp = Math.max(0, Number.isFinite(currentMonthlyExpense) ? currentMonthlyExpense : 0);
  const y = Math.max(1, Math.min(40, Math.round(Number.isFinite(yearsToRetirement) ? yearsToRetirement : 1)));
  const inf = Math.max(0, Math.min(15, Number.isFinite(inflationRate) ? inflationRate : 6));
  const retYrs = Math.max(5, Math.min(35, Math.round(Number.isFinite(yearsInRetirement) ? yearsInRetirement : 20)));
  const retRate = Math.max(0, Math.min(25, Number.isFinite(assumedReturnRate) ? assumedReturnRate : 10));
  const stepUp = Math.max(0, Math.min(30, Number.isFinite(annualStepUpPct) ? annualStepUpPct : 0));
  const existing = Math.max(0, Number.isFinite(existingCorpus) ? existingCorpus : 0);

  const inflationMultiplier = Math.pow(1 + inf / 100, y);
  const futureMonthly = exp * inflationMultiplier;
  const corpus = futureMonthly * 12 * retYrs;
  const existingFutureValue = existing * Math.pow(1 + retRate / 12 / 100, y * 12);
  const remainingTarget = Math.max(0, corpus - existingFutureValue);

  const flatMonthlySip = solveStepUpSipForTarget(remainingTarget, y, retRate, 0);
  const monthlySipNeeded = solveStepUpSipForTarget(remainingTarget, y, retRate, stepUp);
  const proj = calculateStepUpSip(monthlySipNeeded, y, retRate, stepUp, existing, 0);

  return {
    futureMonthly,
    inflationMultiplier,
    corpus,
    existingFutureValue,
    remainingTarget,
    monthlySipNeeded,
    flatMonthlySip,
    finalMonthlySip: proj.finalMonthly,
    totalDeposited: proj.invested,
    estimatedGain: proj.gain,
    schedule: proj.schedule,
  };
}

export function isValidIndianMobile(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(digits);
}

export function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 10);
}
