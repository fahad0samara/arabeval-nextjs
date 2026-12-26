'use client';

import { useState } from 'react';
import {
  CATEGORY_LABELS,
  DIALECT_LABELS,
  RADAR_AXIS_LABELS,
  REGISTER_LABELS,
  RUBRIC_CRITERIA,
} from '@/lib/i18n';
import {
  BenchmarkCategory,
  BenchmarkItem,
  BenchmarkStatus,
  DialectId,
  DialectProbability,
  Locale,
  RadarScores,
  RegisterId,
  RubricScores,
} from '@/lib/types';

/* ── 1. Ranked Dialect Probability Bars ── */
export function ProbabilityBars({
  probabilities,
  locale,
  onSelectDialect,
  activeDialect,
}: {
  probabilities: DialectProbability[];
  locale: Locale;
  onSelectDialect?: (d: DialectId) => void;
  activeDialect?: DialectId | null;
}) {
  const isAr = locale === 'ar';
  return (
    <div className="space-y-2.5">
      {probabilities.map((item, idx) => {
        const isTop = idx === 0 && item.probability > 0;
        const isSelected = activeDialect === item.dialect;
        const label = isAr
          ? DIALECT_LABELS[item.dialect].shortAr
          : DIALECT_LABELS[item.dialect].shortEn;
        return (
          <button
            key={item.dialect}
            type="button"
            onClick={() => onSelectDialect?.(item.dialect)}
            className={`w-full text-start group rounded-md px-2 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
              isSelected ? 'bg-[#162334]' : 'hover:bg-[#131d2c]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`text-xs font-medium truncate ${isTop ? 'text-[#e7eef7]' : 'text-[#b5c3d6]'}`}>
                  {label}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-[#647791] shrink-0">
                  {item.cueCount} {isAr ? 'مؤشر' : item.cueCount === 1 ? 'cue' : 'cues'}
                </span>
              </div>
              <span
                className={`text-xs font-mono tabular-nums font-medium shrink-0 ${
                  isTop ? 'text-teal-400' : 'text-[#93a4bc]'
                }`}
              >
                {item.probability}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#1a2536] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isTop
                    ? 'bg-teal-400'
                    : item.dialect === 'codeswitch'
                      ? 'bg-amber-400/80'
                      : 'bg-[#4b6282]'
                }`}
                style={{ width: `${Math.max(item.probability > 0 ? 2 : 0, item.probability)}%` }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ── 2. Calibrated Register Continuum Gauge ── */
export function RegisterGauge({
  register,
  position,
  locale,
}: {
  register: RegisterId;
  position: number;
  locale: Locale;
}) {
  const isAr = locale === 'ar';
  const clamped = Math.max(0, Math.min(100, position));
  const zones: { id: RegisterId; label: string; width: string; color: string }[] = [
    {
      id: 'formal_msa',
      label: isAr ? REGISTER_LABELS.formal_msa.ar : REGISTER_LABELS.formal_msa.en,
      width: '26%',
      color: '#14b8a6',
    },
    {
      id: 'educated_spoken',
      label: isAr ? REGISTER_LABELS.educated_spoken.ar : REGISTER_LABELS.educated_spoken.en,
      width: '26%',
      color: '#38bdf8',
    },
    {
      id: 'colloquial',
      label: isAr ? REGISTER_LABELS.colloquial.ar : REGISTER_LABELS.colloquial.en,
      width: '26%',
      color: '#f59e0b',
    },
    {
      id: 'mixed_codeswitch',
      label: isAr ? 'مزيج' : 'Mixed',
      width: '22%',
      color: '#fb923c',
    },
  ];

  // Gauge uses LTR numeric scale for spatial calibration regardless of UI direction
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-[#e7eef7]">
            {isAr ? REGISTER_LABELS[register].ar : REGISTER_LABELS[register].en}
          </p>
          <p className="text-xs text-[#93a4bc] mt-0.5 leading-relaxed">
            {isAr ? REGISTER_LABELS[register].descAr : REGISTER_LABELS[register].descEn}
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-[#93a4bc] shrink-0">
          {clamped}/100
        </span>
      </div>

      <div dir="ltr" className="relative pt-3 pb-1">
        {/* Track */}
        <div className="flex h-2.5 w-full rounded-sm overflow-hidden gap-px bg-[#090d14]">
          {zones.map((z) => {
            const active = z.id === register;
            return (
              <div
                key={z.id}
                style={{ width: z.width, backgroundColor: z.color, opacity: active ? 0.92 : 0.24 }}
                className="h-full transition-opacity duration-200"
              />
            );
          })}
        </div>

        {/* Needle indicator */}
        <div
          className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-300"
          style={{ left: `${clamped}%` }}
        >
          <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#e7eef7]" />
          <div className="w-0.5 h-3.5 bg-[#e7eef7]" />
        </div>

        {/* Scale ticks */}
        <div className="grid grid-cols-4 gap-1 mt-2 text-[11px] text-[#7c8fa9]">
          <span className="text-left truncate">{isAr ? 'فصحى' : 'Formal'}</span>
          <span className="text-center truncate">{isAr ? 'مثقفة' : 'Educated'}</span>
          <span className="text-center truncate">{isAr ? 'عامية' : 'Colloquial'}</span>
          <span className="text-right truncate">{isAr ? 'مزيج' : 'Mixed'}</span>
        </div>
      </div>
    </div>
  );
}

/* ── 3. 6-Axis Quality Radar Chart ── */
const RADAR_KEYS: (keyof Omit<RadarScores, 'overall'>)[] = [
  'fluency',
  'grammar',
  'coherence',
  'dialectAuthenticity',
  'registerConsistency',
  'culturalAppropriateness',
];

export function RadarChart({
  scores,
  locale,
}: {
  scores: RadarScores;
  locale: Locale;
}) {
  const isAr = locale === 'ar';
  const [hoveredKey, setHoveredKey] = useState<keyof Omit<RadarScores, 'overall'> | null>(null);

  const cx = 160;
  const cy = 148;
  const maxR = 96;
  const rings = [25, 50, 75, 100];

  const angleFor = (idx: number) => -Math.PI / 2 + (idx * 2 * Math.PI) / RADAR_KEYS.length;

  const pointAt = (idx: number, value: number) => {
    const r = (Math.max(0, Math.min(100, value)) / 100) * maxR;
    const angle = angleFor(idx);
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const dataPolygon = RADAR_KEYS.map((k, i) => {
    const p = pointAt(i, scores[k]);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  const hoveredMeta = hoveredKey ? RADAR_AXIS_LABELS[hoveredKey] : null;

  return (
    <div className="space-y-3">
      <div className="relative flex justify-center">
        <svg
          viewBox="0 0 320 296"
          className="w-full max-w-[330px] h-auto overflow-visible"
          role="img"
          aria-label={isAr ? 'مخطط الجودة متعدد المحاور' : 'Quality dimension radar chart'}
        >
          {/* Polygonal grid rings */}
          {rings.map((pct) => {
            const pts = RADAR_KEYS.map((_, i) => {
              const p = pointAt(i, pct);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={pct}
                points={pts}
                fill="none"
                stroke={pct === 100 ? '#2b3b52' : '#1b2638'}
                strokeWidth="1"
              />
            );
          })}

          {/* Ring scale numbers on top vertical axis */}
          {rings.map((pct) => {
            const p = pointAt(0, pct);
            return (
              <text
                key={`lbl-${pct}`}
                x={p.x + 6}
                y={p.y + 3}
                className="fill-[#596d87] text-[9px] font-mono tabular-nums"
              >
                {pct}
              </text>
            );
          })}

          {/* Radial axes */}
          {RADAR_KEYS.map((key, i) => {
            const end = pointAt(i, 100);
            return (
              <line
                key={`axis-${key}`}
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke={hoveredKey === key ? '#2dd4bf' : '#1e2c40'}
                strokeWidth={hoveredKey === key ? '1.4' : '1'}
              />
            );
          })}

          {/* Filled data polygon */}
          <polygon
            points={dataPolygon}
            fill="rgba(20, 184, 166, 0.20)"
            stroke="#2dd4bf"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Vertices + interactive labels */}
          {RADAR_KEYS.map((key, i) => {
            const p = pointAt(i, scores[key]);
            const lp = pointAt(i, 122);
            const anchor =
              Math.abs(lp.x - cx) < 12 ? 'middle' : lp.x > cx ? 'start' : 'end';
            const isActive = hoveredKey === key;

            return (
              <g
                key={key}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredKey(key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(key)}
                onBlur={() => setHoveredKey(null)}
                tabIndex={0}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 5.5 : 3.5}
                  fill={isActive ? '#fbbf24' : '#2dd4bf'}
                  stroke="#090d14"
                  strokeWidth="1.5"
                />
                <text
                  x={lp.x}
                  y={lp.y - 2}
                  textAnchor={anchor}
                  className={`text-[11px] font-medium transition-colors ${
                    isActive ? 'fill-[#e7eef7]' : 'fill-[#93a4bc]'
                  }`}
                >
                  {isAr ? RADAR_AXIS_LABELS[key].ar : RADAR_AXIS_LABELS[key].en}
                </text>
                <text
                  x={lp.x}
                  y={lp.y + 12}
                  textAnchor={anchor}
                  className="text-[10.5px] font-mono tabular-nums fill-teal-300"
                >
                  {scores[key]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive rationale footer */}
      <div className="min-h-[44px] rounded-md bg-[#0b111b] border border-[#1a2536] px-3 py-2 flex items-center justify-between gap-3">
        {hoveredMeta && hoveredKey ? (
          <>
            <p className="text-xs text-[#b5c3d6] leading-relaxed">
              <span className="font-semibold text-[#e7eef7]">
                {isAr ? hoveredMeta.ar : hoveredMeta.en}:
              </span>{' '}
              {isAr ? hoveredMeta.tipAr : hoveredMeta.tipEn}
            </p>
            <span className="text-sm font-mono tabular-nums font-semibold text-teal-400 shrink-0">
              {scores[hoveredKey]}/100
            </span>
          </>
        ) : (
          <p className="text-xs text-[#7c8fa9]">
            {isAr
              ? 'مرّر فوق أي محور في المخطط لعرض طريقة تقديره الاستدلالي.'
              : 'Hover or focus any axis vertex to inspect how its demo score is estimated.'}
          </p>
        )}
      </div>
    </div>
  );
}

/* ── 4. Evaluator Model A vs B Paired Comparison Bars ── */
export function ComparisonBars({
  scoresA,
  scoresB,
  modelAName,
  modelBName,
  locale,
}: {
  scoresA: RubricScores;
  scoresB: RubricScores;
  modelAName: string;
  modelBName: string;
  locale: Locale;
}) {
  const isAr = locale === 'ar';
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-5 text-xs text-[#93a4bc]">
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-teal-400 inline-block" />
          <span className="truncate max-w-[180px] text-[#e7eef7] font-medium">{modelAName}</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
          <span className="truncate max-w-[180px] text-[#e7eef7] font-medium">{modelBName}</span>
        </span>
      </div>

      <div className="space-y-3">
        {RUBRIC_CRITERIA.map((c) => {
          const a = scoresA[c.id];
          const b = scoresB[c.id];
          const delta = a - b;
          return (
            <div key={c.id} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[#d6e1f0] font-medium truncate">
                    {isAr ? c.ar : c.en}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#647791]">
                    {c.weight}%
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono tabular-nums shrink-0 text-[11px]">
                  <span className="text-teal-300">{a}</span>
                  <span className="text-[#4a5d78]">/</span>
                  <span className="text-amber-300">{b}</span>
                  <span
                    className={`w-10 text-end ${
                      delta > 0
                        ? 'text-teal-400'
                        : delta < 0
                          ? 'text-amber-400'
                          : 'text-[#647791]'
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="h-2 w-full rounded-sm bg-[#162030] overflow-hidden">
                  <div
                    className="h-full bg-teal-400 transition-all duration-200"
                    style={{ width: `${Math.max(0, Math.min(100, a))}%` }}
                  />
                </div>
                <div className="h-2 w-full rounded-sm bg-[#162030] overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-200"
                    style={{ width: `${Math.max(0, Math.min(100, b))}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── 5. Dialect × Category Benchmark Heatmap ── */
const HEATMAP_DIALECTS: DialectId[] = [
  'msa',
  'levantine',
  'egyptian',
  'gulf',
  'maghrebi',
  'iraqi',
  'codeswitch',
];

const HEATMAP_CATEGORIES: BenchmarkCategory[] = [
  'qa',
  'translation',
  'summarization',
  'instruction',
  'cultural',
  'codeswitch',
];

function scoreToHeatBg(avg: number | null): string {
  if (avg === null) return '#0d1420';
  if (avg >= 88) return '#0f5c57';
  if (avg >= 82) return '#114d4d';
  if (avg >= 76) return '#143c47';
  if (avg >= 70) return '#3b3520';
  return '#54321c';
}

function scoreToHeatText(avg: number | null): string {
  if (avg === null) return '#42556f';
  if (avg >= 76) return '#a7f3d0';
  return '#fde68a';
}

export function BenchmarkHeatmap({
  items,
  statuses,
  locale,
  selectedCell,
  onSelectCell,
}: {
  items: BenchmarkItem[];
  statuses: Record<string, BenchmarkStatus>;
  locale: Locale;
  selectedCell: { dialect: DialectId; category: BenchmarkCategory } | null;
  onSelectCell: (cell: { dialect: DialectId; category: BenchmarkCategory } | null) => void;
}) {
  const isAr = locale === 'ar';
  const [hovered, setHovered] = useState<{
    dialect: DialectId;
    category: BenchmarkCategory;
    count: number;
    avg: number;
    passCount: number;
  } | null>(null);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          {/* Header Row */}
          <div className="grid grid-cols-[128px_repeat(6,minmax(0,1fr))] gap-1 mb-1">
            <div />
            {HEATMAP_CATEGORIES.map((cat) => (
              <div
                key={cat}
                className="text-[11px] font-medium text-[#93a4bc] text-center truncate px-1 py-1"
              >
                {isAr ? CATEGORY_LABELS[cat].ar : CATEGORY_LABELS[cat].en}
              </div>
            ))}
          </div>

          {/* Matrix Rows */}
          <div className="space-y-1">
            {HEATMAP_DIALECTS.map((dialect) => (
              <div
                key={dialect}
                className="grid grid-cols-[128px_repeat(6,minmax(0,1fr))] gap-1 items-center"
              >
                <div className="text-xs text-[#c6d3e5] font-medium truncate pe-2">
                  {isAr ? DIALECT_LABELS[dialect].shortAr : DIALECT_LABELS[dialect].shortEn}
                </div>
                {HEATMAP_CATEGORIES.map((category) => {
                  const cellItems = items.filter(
                    (it) => it.dialect === dialect && it.category === category
                  );
                  const count = cellItems.length;
                  const avg =
                    count > 0
                      ? Math.round(
                          cellItems.reduce((sum, it) => sum + it.demoScore, 0) / count
                        )
                      : null;
                  const passCount = cellItems.filter(
                    (it) => statuses[it.id] === 'pass'
                  ).length;
                  const isSelected =
                    selectedCell?.dialect === dialect &&
                    selectedCell?.category === category;

                  return (
                    <button
                      key={`${dialect}-${category}`}
                      type="button"
                      disabled={count === 0}
                      onClick={() => {
                        if (count === 0) return;
                        if (isSelected) onSelectCell(null);
                        else onSelectCell({ dialect, category });
                      }}
                      onMouseEnter={() => {
                        if (count > 0 && avg !== null) {
                          setHovered({ dialect, category, count, avg, passCount });
                        }
                      }}
                      onMouseLeave={() => setHovered(null)}
                      style={{
                        backgroundColor: scoreToHeatBg(avg),
                        color: scoreToHeatText(avg),
                      }}
                      className={`h-10 rounded-sm border text-xs font-mono tabular-nums transition-all flex items-center justify-center ${
                        isSelected
                          ? 'border-teal-300 ring-1 ring-teal-300'
                          : count > 0
                            ? 'border-transparent hover:border-[#93a4bc]/60 cursor-pointer'
                            : 'border-[#152030] cursor-default'
                      }`}
                    >
                      {avg !== null ? avg : '—'}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Color Legend + Hover Readout */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1 border-t border-[#182334] text-xs">
        <div className="flex items-center gap-2 text-[#93a4bc]">
          <span>{isAr ? 'أقل' : 'Lower'}</span>
          <div className="flex items-center gap-0.5">
            {['#54321c', '#3b3520', '#143c47', '#114d4d', '#0f5c57'].map((c) => (
              <span
                key={c}
                style={{ backgroundColor: c }}
                className="w-5 h-2.5 rounded-[2px] inline-block"
              />
            ))}
          </div>
          <span>{isAr ? 'أعلى' : 'Higher'}</span>
          <span className="font-mono tabular-nums text-[#647791] ms-1">65–95</span>
        </div>

        <div className="text-[#b5c3d6] min-h-[18px]">
          {hovered ? (
            <span className="font-mono tabular-nums">
              {isAr
                ? `${DIALECT_LABELS[hovered.dialect].shortAr} × ${CATEGORY_LABELS[hovered.category].ar}: متوسط ${hovered.avg} (${hovered.count} مهمة · ${hovered.passCount} ناجح)`
                : `${DIALECT_LABELS[hovered.dialect].shortEn} × ${CATEGORY_LABELS[hovered.category].en}: avg ${hovered.avg} (${hovered.count} ${hovered.count === 1 ? 'item' : 'items'} · ${hovered.passCount} passed)`}
            </span>
          ) : (
            <span className="text-[#647791]">
              {isAr
                ? 'مرّر أو انقر على خلية لعرض التفاصيل أو التصفية.'
                : 'Hover or click a populated cell to inspect or filter.'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
