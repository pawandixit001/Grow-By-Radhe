export type NavSectionId = 'home' | 'learn' | 'goals' | 'calculators' | 'reminders' | 'contact';

export type CalculatorTabId = 'sip' | 'education' | 'retirement';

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

export function calculateSip(monthly: number, years: number, annualRate: number) {
  const p = Math.max(0, Number.isFinite(monthly) ? monthly : 0);
  const y = Math.max(1, Math.min(40, Number.isFinite(years) ? years : 1));
  const rate = Math.max(0, Math.min(20, Number.isFinite(annualRate) ? annualRate : 0));
  const n = Math.round(y * 12);
  const r = rate / 12 / 100;
  const invested = p * n;
  const total = r > 0 ? p * ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : invested;
  const gain = Math.max(0, total - invested);
  return { invested, total, gain };
}

export function getSipMilestones(monthly: number, years: number, annualRate: number) {
  const maxYear = Math.max(1, Math.min(40, Math.round(years)));
  const candidates = [1, 3, 5, 10, 15, 20, 25, 30, 35, 40].filter((yr) => yr < maxYear);
  const selectedYears = [...candidates, maxYear].slice(-5);
  return selectedYears.map((yr) => ({
    year: yr,
    ...calculateSip(monthly, yr, annualRate),
  }));
}

export function calculateEducation(
  currentCost: number,
  years: number,
  inflationRate: number,
  assumedReturnRate = 10,
) {
  const cost = Math.max(0, Number.isFinite(currentCost) ? currentCost : 0);
  const y = Math.max(1, Math.min(30, Number.isFinite(years) ? years : 1));
  const inf = Math.max(0, Math.min(20, Number.isFinite(inflationRate) ? inflationRate : 0));
  const ret = Math.max(0, Math.min(20, Number.isFinite(assumedReturnRate) ? assumedReturnRate : 0));
  const futureCost = cost * Math.pow(1 + inf / 100, y);
  const inflationImpact = Math.max(0, futureCost - cost);
  const n = Math.round(y * 12);
  const r = ret / 12 / 100;
  const monthlySip =
    r > 0 ? futureCost / (((Math.pow(1 + r, n) - 1) / r) * (1 + r)) : futureCost / Math.max(1, n);
  const totalDeposited = monthlySip * n;
  return { futureCost, inflationImpact, monthlySip, totalDeposited };
}

export function calculateRetirement(
  currentMonthlyExpense: number,
  yearsToRetirement: number,
  inflationRate = 6,
  yearsInRetirement = 20,
  assumedReturnRate = 10,
) {
  const exp = Math.max(0, Number.isFinite(currentMonthlyExpense) ? currentMonthlyExpense : 0);
  const y = Math.max(1, Math.min(40, Number.isFinite(yearsToRetirement) ? yearsToRetirement : 1));
  const inf = Math.max(0, Math.min(15, Number.isFinite(inflationRate) ? inflationRate : 6));
  const retYrs = Math.max(5, Math.min(35, Number.isFinite(yearsInRetirement) ? yearsInRetirement : 20));
  const retRate = Math.max(0, Math.min(20, Number.isFinite(assumedReturnRate) ? assumedReturnRate : 10));

  const futureMonthly = exp * Math.pow(1 + inf / 100, y);
  const corpus = futureMonthly * 12 * retYrs;

  const n = Math.round(y * 12);
  const r = retRate / 12 / 100;
  const monthlySipNeeded =
    r > 0 ? corpus / (((Math.pow(1 + r, n) - 1) / r) * (1 + r)) : corpus / Math.max(1, n);

  return { futureMonthly, corpus, monthlySipNeeded };
}

export function isValidIndianMobile(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(digits);
}

export function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 10);
}
