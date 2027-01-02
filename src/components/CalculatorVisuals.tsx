import { Download, Layers, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import {
  formatCompactINR,
  formatINR,
  type YearlyScheduleRow,
} from '../utils/finance';

const STEP_UP_PRESETS = [5, 10, 15, 20];

interface StepUpControlProps {
  idPrefix: string;
  enabled: boolean;
  onToggle: (next: boolean) => void;
  percent: string;
  onChangePercent: (value: string) => void;
  helperText?: string;
}

export function StepUpControl({
  idPrefix,
  enabled,
  onToggle,
  percent,
  onChangePercent,
  helperText = 'Increase your monthly SIP once every year as income grows.',
}: StepUpControlProps) {
  const numPct = Math.max(0, Math.min(25, parseFloat(percent) || 0));

  return (
    <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/70 dark:bg-dark-surface-container-low/60 p-gutter-sm flex flex-col gap-gutter-sm">
      <div className="flex items-start justify-between gap-gutter-sm">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-1.5">
            <TrendingUp
              className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0"
              aria-hidden="true"
            />
            <span className="font-label text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Annual Step-Up SIP
            </span>
          </div>
          <p className="font-label text-[11px] leading-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {helperText}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Toggle annual step-up SIP"
          onClick={() => onToggle(!enabled)}
          className={
            enabled
              ? 'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-light-primary dark:bg-dark-primary transition-colors duration-150'
              : 'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-light-outline-variant dark:bg-dark-outline transition-colors duration-150'
          }
        >
          <span
            className={
              enabled
                ? 'inline-block h-4 w-4 transform rounded-full bg-light-on-primary dark:bg-dark-on-primary shadow-sm transition-transform duration-150 translate-x-6'
                : 'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-150 translate-x-1'
            }
          />
        </button>
      </div>

      {enabled && (
        <div className="flex flex-col gap-gutter-xs pt-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-stepup`}
              className="font-label text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface"
            >
              Yearly Increase (%)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id={`${idPrefix}-stepup`}
                type="number"
                min={1}
                max={25}
                step={1}
                inputMode="numeric"
                value={percent}
                onChange={(e) => onChangePercent(e.target.value)}
                className="w-20 min-h-[34px] px-2 py-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container text-right font-mono text-[13px] font-semibold text-light-primary dark:text-dark-primary tabular-nums focus:border-light-primary dark:focus:border-dark-primary focus:outline-none"
              />
              <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                % / yr
              </span>
            </div>
          </div>

          <input
            type="range"
            aria-label="Annual step-up percentage slider"
            min={1}
            max={25}
            step={1}
            value={Math.max(1, numPct)}
            onChange={(e) => onChangePercent(e.target.value)}
            className="w-full accent-light-primary dark:accent-dark-primary h-2 cursor-pointer"
          />

          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap gap-1">
              {STEP_UP_PRESETS.map((preset) => {
                const active = Math.round(numPct) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangePercent(String(preset))}
                    className={
                      active
                        ? 'px-2 py-0.5 rounded text-[11px] font-mono tabular-nums bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold'
                        : 'px-2 py-0.5 rounded text-[11px] font-mono tabular-nums border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors'
                    }
                  >
                    +{preset}%/yr
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              1%–25%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

interface GrowthBarChartProps {
  title: string;
  schedule: YearlyScheduleRow[];
  comparisonSchedule?: YearlyScheduleRow[];
  comparisonLabel?: string;
}

export function GrowthBarChart({
  title,
  schedule,
  comparisonSchedule,
  comparisonLabel,
}: GrowthBarChartProps) {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  if (schedule.length === 0) return null;

  const maxScheduleVal = Math.max(
    1,
    ...schedule.map((r) => r.closingBalance),
    ...(comparisonSchedule ? comparisonSchedule.map((r) => r.closingBalance) : [0]),
  );

  // Clean SVG dimensions
  const width = 640;
  const height = 220;
  const padLeft = 64;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 28;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const slotW = chartW / schedule.length;
  const barW = Math.max(4, Math.min(26, slotW * 0.68));

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelEvery =
    schedule.length <= 12 ? 1 : schedule.length <= 24 ? 3 : 5;

  const activeRow =
    (selectedYear !== null ? schedule.find((r) => r.year === selectedYear) : undefined) ??
    schedule[schedule.length - 1];

  const comparisonPath =
    comparisonSchedule && comparisonSchedule.length === schedule.length
      ? comparisonSchedule
          .map((row, i) => {
            const x = padLeft + i * slotW + slotW / 2;
            const y = padTop + chartH - (row.closingBalance / maxScheduleVal) * chartH;
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(' ')
      : null;

  return (
    <div className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-gutter-xs border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
          <h4 className="font-headline text-[15px] leading-[22px] font-bold text-light-primary dark:text-dark-primary">
            {title}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-light-secondary dark:bg-dark-secondary inline-block" />
            Deposited
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-light-primary dark:bg-dark-primary inline-block" />
            Est. Gain
          </span>
          {comparisonPath && comparisonLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-negative dark:border-negative-dark inline-block" />
              {comparisonLabel}
            </span>
          )}
        </div>
      </div>

      {/* Live Inspected Year Readout */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 px-gutter-sm py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low font-mono text-[12px] tabular-nums">
        <div>
          <span className="block font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Year {activeRow.year} Monthly SIP
          </span>
          <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
            {formatINR(activeRow.monthlySip)}
          </span>
        </div>
        <div>
          <span className="block font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Cum. Deposited
          </span>
          <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
            {formatCompactINR(activeRow.cumulativeInvested)}
          </span>
        </div>
        <div>
          <span className="block font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Est. Wealth Gain
          </span>
          <span className="font-semibold text-positive dark:text-positive-dark">
            +{formatCompactINR(activeRow.cumulativeGain)}
          </span>
        </div>
        <div>
          <span className="block font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Year-End Value
          </span>
          <span className="font-semibold text-light-primary dark:text-dark-primary">
            {formatCompactINR(activeRow.closingBalance)}
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[340px] h-auto select-none"
          role="img"
          aria-label={title}
        >
          {/* Horizontal gridlines & Y ticks */}
          {yTicks.map((ratio) => {
            const val = maxScheduleVal * ratio;
            const y = padTop + chartH - ratio * chartH;
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  className="stroke-light-outline-variant/60 dark:stroke-dark-outline-variant/50"
                  strokeWidth={ratio === 0 ? 1.2 : 0.75}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono"
                  fontSize="10"
                >
                  {ratio === 0 ? 'Rs. 0' : formatCompactINR(val).replace('Rs. ', '')}
                </text>
              </g>
            );
          })}

          {/* Stacked bars */}
          {schedule.map((row, idx) => {
            const x = padLeft + idx * slotW + (slotW - barW) / 2;
            const investedH = (row.cumulativeInvested / maxScheduleVal) * chartH;
            const gainH = (row.cumulativeGain / maxScheduleVal) * chartH;
            const investedY = padTop + chartH - investedH;
            const gainY = investedY - gainH;
            const isActive = activeRow.year === row.year;
            const showLabel =
              row.year === 1 || row.year === schedule.length || row.year % labelEvery === 0;

            return (
              <g
                key={row.year}
                className="cursor-pointer"
                onMouseEnter={() => setSelectedYear(row.year)}
                onClick={() => setSelectedYear(row.year)}
              >
                <rect
                  x={padLeft + idx * slotW}
                  y={padTop}
                  width={slotW}
                  height={chartH}
                  fill="transparent"
                />
                <rect
                  x={x}
                  y={Math.max(padTop, investedY)}
                  width={barW}
                  height={Math.max(0, investedH)}
                  rx={1.5}
                  className={
                    isActive
                      ? 'fill-light-secondary dark:fill-dark-secondary opacity-100'
                      : 'fill-light-secondary dark:fill-dark-secondary opacity-80'
                  }
                />
                <rect
                  x={x}
                  y={Math.max(padTop, gainY)}
                  width={barW}
                  height={Math.max(0, gainH)}
                  rx={1.5}
                  className={
                    isActive
                      ? 'fill-light-primary dark:fill-dark-primary opacity-100'
                      : 'fill-light-primary dark:fill-dark-primary opacity-80'
                  }
                />
                {showLabel && (
                  <text
                    x={padLeft + idx * slotW + slotW / 2}
                    y={height - 8}
                    textAnchor="middle"
                    className={
                      isActive
                        ? 'fill-light-primary dark:fill-dark-primary font-mono font-semibold'
                        : 'fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono'
                    }
                    fontSize="10"
                  >
                    Y{row.year}
                  </text>
                )}
              </g>
            );
          })}

          {/* Optional flat SIP comparison dashed line */}
          {comparisonPath && (
            <path
              d={comparisonPath}
              fill="none"
              className="stroke-negative dark:stroke-negative-dark"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          )}
        </svg>
      </div>
    </div>
  );
}

interface ScheduleLedgerProps {
  title: string;
  filename: string;
  schedule: YearlyScheduleRow[];
}

export function ScheduleLedger({ title, filename, schedule }: ScheduleLedgerProps) {
  const [view, setView] = useState<'milestones' | 'full'>('milestones');

  const maxYear = schedule.length;
  const milestoneCandidates = new Set(
    [...[1, 3, 5, 10, 15, 20, 25, 30, 35, 40].filter((yr) => yr < maxYear), maxYear].slice(-6),
  );
  const rows =
    view === 'full' ? schedule : schedule.filter((r) => milestoneCandidates.has(r.year));

  const handleDownloadCsv = () => {
    const header = [
      'Year',
      'Monthly SIP (INR)',
      'Yearly Deposited (INR)',
      'Cumulative Deposited (INR)',
      'Interest Earned in Year (INR)',
      'Cumulative Gain (INR)',
      'Year-End Balance (INR)',
    ];
    const lines = [
      header.join(','),
      ...schedule.map((r) =>
        [
          r.year,
          Math.round(r.monthlySip),
          Math.round(r.annualInvested),
          Math.round(r.cumulativeInvested),
          Math.round(r.interestEarnedYear),
          Math.round(r.cumulativeGain),
          Math.round(r.closingBalance),
        ].join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
      <div className="px-gutter-md md:px-gutter-lg py-gutter-sm border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h4 className="font-headline text-[15px] leading-[22px] font-bold text-light-primary dark:text-dark-primary">
          {title}
        </h4>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
            <button
              type="button"
              onClick={() => setView('milestones')}
              className={
                view === 'milestones'
                  ? 'px-2.5 py-1 text-[12px] font-label font-semibold bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'px-2.5 py-1 text-[12px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
              }
            >
              Milestones
            </button>
            <button
              type="button"
              onClick={() => setView('full')}
              className={
                view === 'full'
                  ? 'px-2.5 py-1 text-[12px] font-label font-semibold bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'px-2.5 py-1 text-[12px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
              }
            >
              Full Schedule ({schedule.length} Yrs)
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-background text-[12px] font-label font-medium text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
        <table className="w-full text-left border-collapse text-[13px] min-w-[680px]">
          <thead className="sticky top-0 z-10 bg-light-surface-container-low dark:bg-dark-background">
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[12px]">
              <th className="py-2 pl-gutter-md pr-2 font-semibold">Year</th>
              <th className="py-2 px-2 font-semibold text-right">Monthly SIP</th>
              <th className="py-2 px-2 font-semibold text-right">Yearly Deposit</th>
              <th className="py-2 px-2 font-semibold text-right">Cum. Deposited</th>
              <th className="py-2 px-2 font-semibold text-right">Gain (Yr)</th>
              <th className="py-2 px-2 font-semibold text-right">Total Gain</th>
              <th className="py-2 pl-2 pr-gutter-md font-semibold text-right text-light-primary dark:text-dark-primary">
                Year-End Value
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50 font-mono tabular-nums text-[12.5px]">
            {rows.map((row, idx) => (
              <tr
                key={row.year}
                className={
                  idx % 2 === 1
                    ? 'bg-light-surface-container-low/45 dark:bg-dark-surface-container-low/30'
                    : ''
                }
              >
                <td className="py-2 pl-gutter-md pr-2 font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                  Year {row.year}
                </td>
                <td className="py-2 px-2 text-right text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                  {formatINR(row.monthlySip)}
                </td>
                <td className="py-2 px-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  {formatCompactINR(row.annualInvested)}
                </td>
                <td className="py-2 px-2 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  {formatCompactINR(row.cumulativeInvested)}
                </td>
                <td className="py-2 px-2 text-right text-positive dark:text-positive-dark whitespace-nowrap">
                  +{formatCompactINR(row.interestEarnedYear)}
                </td>
                <td className="py-2 px-2 text-right text-positive dark:text-positive-dark whitespace-nowrap">
                  +{formatCompactINR(row.cumulativeGain)}
                </td>
                <td className="py-2 pl-2 pr-gutter-md text-right font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                  {formatCompactINR(row.closingBalance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
