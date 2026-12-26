'use client';

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { BENCHMARK_ITEMS } from '@/lib/arabic-data';
import {
  CATEGORY_LABELS,
  DIALECT_LABELS,
  DIFFICULTY_LABELS,
  getUI,
} from '@/lib/i18n';
import {
  BenchmarkCategory,
  BenchmarkItem,
  BenchmarkStatus,
  DialectId,
  Difficulty,
  Locale,
} from '@/lib/types';
import { BenchmarkHeatmap } from './Charts';

const DIALECT_FILTER_OPTIONS: DialectId[] = [
  'msa',
  'levantine',
  'egyptian',
  'gulf',
  'maghrebi',
  'iraqi',
  'codeswitch',
];

const CATEGORY_FILTER_OPTIONS: BenchmarkCategory[] = [
  'qa',
  'translation',
  'summarization',
  'instruction',
  'cultural',
  'codeswitch',
];

const DIFFICULTY_FILTER_OPTIONS: Difficulty[] = ['easy', 'medium', 'hard'];

export function BenchmarkView({
  locale,
  statuses,
  onSetStatus,
  onLoadItem,
}: {
  locale: Locale;
  statuses: Record<string, BenchmarkStatus>;
  onSetStatus: (id: string, status: BenchmarkStatus) => void;
  onLoadItem: (item: BenchmarkItem) => void;
}) {
  const ui = getUI(locale);
  const isAr = locale === 'ar';

  const [search, setSearch] = useState('');
  const [dialectFilter, setDialectFilter] = useState<DialectId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<BenchmarkCategory | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<BenchmarkStatus | 'all'>('all');

  const selectedCell =
    dialectFilter !== 'all' && categoryFilter !== 'all'
      ? { dialect: dialectFilter, category: categoryFilter }
      : null;

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BENCHMARK_ITEMS.filter((item) => {
      if (dialectFilter !== 'all' && item.dialect !== dialectFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      const st = statuses[item.id] ?? 'pending';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (q) {
        const hay = `${item.id} ${item.prompt} ${item.expectedBehaviorEn} ${item.expectedBehaviorAr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, dialectFilter, categoryFilter, difficultyFilter, statusFilter, statuses]);

  // Aggregate stats over full dataset
  const stats = useMemo(() => {
    const total = BENCHMARK_ITEMS.length;
    let passed = 0;
    let failed = 0;
    let scoreSum = 0;
    for (const item of BENCHMARK_ITEMS) {
      const st = statuses[item.id] ?? 'pending';
      if (st === 'pass') passed++;
      if (st === 'fail') failed++;
      scoreSum += item.demoScore;
    }
    const evaluated = passed + failed;
    const passRate = evaluated > 0 ? Math.round((passed / evaluated) * 100) : 0;
    const avgScore = Math.round(scoreSum / total);
    return { total, passed, failed, evaluated, passRate, avgScore };
  }, [statuses]);

  const hasFilters =
    search.trim().length > 0 ||
    dialectFilter !== 'all' ||
    categoryFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    statusFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setDialectFilter('all');
    setCategoryFilter('all');
    setDifficultyFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#e7eef7] [text-wrap:balance]">
            {ui.benchTitle}
          </h1>
          <p className="text-sm text-[#93a4bc] leading-relaxed">
            {ui.benchSubtitle}
          </p>
        </div>
        <span className="text-xs text-[#7c8fa9] whitespace-nowrap shrink-0">
          {ui.demoEstimate}
        </span>
      </div>

      {/* Aggregate KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#1e2a3c] rounded-lg overflow-hidden border border-[#1e2a3c]">
        <div className="bg-[#0f1622] p-5 space-y-1">
          <p className="text-xs text-[#7c8fa9]">{ui.totalItems}</p>
          <p className="text-2xl font-mono tabular-nums font-semibold text-[#e7eef7]">
            {stats.total}
          </p>
          <p className="text-xs text-[#93a4bc]">
            {isAr ? '7 فئات لهجوية' : '7 dialect groups'}
          </p>
        </div>
        <div className="bg-[#0f1622] p-5 space-y-1">
          <p className="text-xs text-[#7c8fa9]">{ui.evaluatedCount}</p>
          <p className="text-2xl font-mono tabular-nums font-semibold text-[#e7eef7]">
            {stats.evaluated}
            <span className="text-sm font-normal text-[#647791]">/{stats.total}</span>
          </p>
          <p className="text-xs text-[#93a4bc] font-mono tabular-nums">
            {stats.passed} {ui.passLabel} · {stats.failed} {ui.failLabel}
          </p>
        </div>
        <div className="bg-[#0f1622] p-5 space-y-1">
          <p className="text-xs text-[#7c8fa9]">{ui.passRate}</p>
          <p className="text-2xl font-mono tabular-nums font-semibold text-teal-400">
            {stats.evaluated > 0 ? `${stats.passRate}%` : '—'}
          </p>
          <p className="text-xs text-[#93a4bc]">
            {stats.evaluated > 0
              ? isAr
                ? 'من المهام المقيّمة'
                : 'of marked items'
              : isAr
                ? 'لا توجد تقييمات بعد'
                : 'Mark items below'}
          </p>
        </div>
        <div className="bg-[#0f1622] p-5 space-y-1">
          <p className="text-xs text-[#7c8fa9]">{ui.avgDemoScore}</p>
          <p className="text-2xl font-mono tabular-nums font-semibold text-amber-400">
            {stats.avgScore}
            <span className="text-xs font-normal text-[#647791] ms-1">/100</span>
          </p>
          <p className="text-xs text-[#93a4bc]">{ui.demoEstimate}</p>
        </div>
      </section>

      {/* Heatmap Matrix */}
      <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#e7eef7]">{ui.heatmapTitle}</h2>
            <p className="text-xs text-[#7c8fa9] mt-0.5">{ui.heatmapHint}</p>
          </div>
          {selectedCell && (
            <button
              type="button"
              onClick={() => {
                setDialectFilter('all');
                setCategoryFilter('all');
              }}
              className="text-xs text-teal-400 hover:text-teal-300 cursor-pointer"
            >
              {ui.resetFilters}
            </button>
          )}
        </div>
        <BenchmarkHeatmap
          items={BENCHMARK_ITEMS}
          statuses={statuses}
          locale={locale}
          selectedCell={selectedCell}
          onSelectCell={(cell) => {
            if (!cell) {
              setDialectFilter('all');
              setCategoryFilter('all');
            } else {
              setDialectFilter(cell.dialect);
              setCategoryFilter(cell.category);
            }
          }}
        />
      </section>

      {/* Filter Bar + Table */}
      <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-[#182334] flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#647791] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full rounded-md bg-[#0a0f18] border border-[#223045] focus:border-teal-400 focus:outline-none ps-9 pe-3 py-2 text-xs text-[#e7eef7] placeholder:text-[#556982]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={ui.colDialect}
              value={dialectFilter}
              onChange={(e) => setDialectFilter(e.target.value as DialectId | 'all')}
              className="rounded-md bg-[#0a0f18] border border-[#223045] px-2.5 py-2 text-xs text-[#d6e1f0] focus:border-teal-400 focus:outline-none cursor-pointer"
            >
              <option value="all">{ui.colDialect}: {ui.filterAll}</option>
              {DIALECT_FILTER_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {isAr ? DIALECT_LABELS[d].shortAr : DIALECT_LABELS[d].shortEn}
                </option>
              ))}
            </select>

            <select
              aria-label={ui.colCategory}
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as BenchmarkCategory | 'all')
              }
              className="rounded-md bg-[#0a0f18] border border-[#223045] px-2.5 py-2 text-xs text-[#d6e1f0] focus:border-teal-400 focus:outline-none cursor-pointer"
            >
              <option value="all">{ui.colCategory}: {ui.filterAll}</option>
              {CATEGORY_FILTER_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {isAr ? CATEGORY_LABELS[c].ar : CATEGORY_LABELS[c].en}
                </option>
              ))}
            </select>

            <select
              aria-label={ui.colDifficulty}
              value={difficultyFilter}
              onChange={(e) =>
                setDifficultyFilter(e.target.value as Difficulty | 'all')
              }
              className="rounded-md bg-[#0a0f18] border border-[#223045] px-2.5 py-2 text-xs text-[#d6e1f0] focus:border-teal-400 focus:outline-none cursor-pointer"
            >
              <option value="all">{ui.colDifficulty}: {ui.filterAll}</option>
              {DIFFICULTY_FILTER_OPTIONS.map((df) => (
                <option key={df} value={df}>
                  {isAr ? DIFFICULTY_LABELS[df].ar : DIFFICULTY_LABELS[df].en}
                </option>
              ))}
            </select>

            <select
              aria-label={ui.colStatus}
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as BenchmarkStatus | 'all')
              }
              className="rounded-md bg-[#0a0f18] border border-[#223045] px-2.5 py-2 text-xs text-[#d6e1f0] focus:border-teal-400 focus:outline-none cursor-pointer"
            >
              <option value="all">{ui.colStatus}: {ui.filterAll}</option>
              <option value="pass">{ui.passLabel}</option>
              <option value="fail">{ui.failLabel}</option>
              <option value="pending">{ui.pendingLabel}</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs text-[#93a4bc] hover:text-[#e7eef7] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {ui.resetFilters}
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        {filteredItems.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-3">
            <p className="text-sm text-[#93a4bc]">{ui.noBenchMatches}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#26364c] text-[#d6e1f0] hover:bg-[#162030] cursor-pointer"
            >
              {ui.resetFilters}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#0b111b] text-[#7c8fa9] border-b border-[#182334]">
                <tr>
                  <th className="text-start font-medium px-4 py-3 whitespace-nowrap">{ui.colId}</th>
                  <th className="text-start font-medium px-3 py-3 whitespace-nowrap">{ui.colDialect}</th>
                  <th className="text-start font-medium px-3 py-3 whitespace-nowrap">{ui.colCategory}</th>
                  <th className="text-start font-medium px-3 py-3 min-w-[280px]">{ui.colPrompt}</th>
                  <th className="text-start font-medium px-3 py-3 whitespace-nowrap">{ui.colDifficulty}</th>
                  <th className="text-end font-medium px-3 py-3 whitespace-nowrap">{ui.colScore}</th>
                  <th className="text-center font-medium px-3 py-3 whitespace-nowrap">{ui.colStatus}</th>
                  <th className="text-end font-medium px-4 py-3 whitespace-nowrap">{ui.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#162030]">
                {filteredItems.map((item) => {
                  const status = statuses[item.id] ?? 'pending';
                  return (
                    <tr
                      key={item.id}
                      onClick={() => onLoadItem(item)}
                      className="hover:bg-[#131d2c] transition-colors cursor-pointer group"
                    >
                      <td className="px-4 py-3.5 font-mono tabular-nums text-[#93a4bc] whitespace-nowrap align-top">
                        {item.id}
                      </td>
                      <td className="px-3 py-3.5 text-[#d6e1f0] whitespace-nowrap align-top">
                        {isAr ? DIALECT_LABELS[item.dialect].shortAr : DIALECT_LABELS[item.dialect].shortEn}
                      </td>
                      <td className="px-3 py-3.5 text-[#93a4bc] whitespace-nowrap align-top">
                        {isAr ? CATEGORY_LABELS[item.category].ar : CATEGORY_LABELS[item.category].en}
                      </td>
                      <td className="px-3 py-3.5 align-top space-y-1">
                        <p dir="rtl" className="text-[13px] text-[#e7eef7] arabic-prose leading-relaxed text-start">
                          {item.prompt}
                        </p>
                        <p className="text-[11px] text-[#7c8fa9] leading-relaxed">
                          {isAr ? item.expectedBehaviorAr : item.expectedBehaviorEn}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap align-top">
                        <span
                          className={
                            item.difficulty === 'hard'
                              ? 'text-amber-300'
                              : item.difficulty === 'medium'
                                ? 'text-[#c3d0e2]'
                                : 'text-teal-300'
                          }
                        >
                          {isAr ? DIFFICULTY_LABELS[item.difficulty].ar : DIFFICULTY_LABELS[item.difficulty].en}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-end font-mono tabular-nums text-[#e7eef7] whitespace-nowrap align-top">
                        {item.demoScore}
                      </td>
                      <td
                        className="px-3 py-3.5 align-top whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center rounded-md bg-[#0a0f18] border border-[#1f2d42] p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              onSetStatus(item.id, status === 'pass' ? 'pending' : 'pass')
                            }
                            aria-label={`${item.id} ${ui.passLabel}`}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                              status === 'pass'
                                ? 'bg-teal-500/25 text-teal-200'
                                : 'text-[#647791] hover:text-[#d6e1f0]'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                            <span>{ui.passLabel}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onSetStatus(item.id, status === 'fail' ? 'pending' : 'fail')
                            }
                            aria-label={`${item.id} ${ui.failLabel}`}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                              status === 'fail'
                                ? 'bg-amber-500/25 text-amber-200'
                                : 'text-[#647791] hover:text-[#d6e1f0]'
                            }`}
                          >
                            <X className="w-3 h-3" />
                            <span>{ui.failLabel}</span>
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-end whitespace-nowrap align-top">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onLoadItem(item);
                          }}
                          className="inline-flex items-center gap-1 text-teal-400 group-hover:text-teal-300 font-medium cursor-pointer"
                        >
                          {ui.loadInEval}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
