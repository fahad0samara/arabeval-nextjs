'use client';

import { useMemo } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Bookmark,
  CheckCircle2,
  Scale,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import { EVALUATOR_PRESETS } from '@/lib/arabic-data';
import {
  analyzeArabicText,
  autoScoreRubric,
  computeWeightedTotal,
} from '@/lib/analyzer';
import {
  DIALECT_LABELS,
  REGISTER_LABELS,
  RUBRIC_CRITERIA,
  TARGET_DIALECT_LABELS,
  getUI,
} from '@/lib/i18n';
import {
  EvaluatorPairPreset,
  Locale,
  RubricCriterionId,
  RubricScores,
  TargetDialectOption,
} from '@/lib/types';
import { ComparisonBars } from './Charts';

const TARGET_OPTIONS: TargetDialectOption[] = [
  'any',
  'msa',
  'levantine',
  'egyptian',
  'gulf',
  'maghrebi',
  'iraqi',
  'codeswitch',
];

export interface EvaluatorState {
  benchmarkId?: string;
  targetDialect: TargetDialectOption;
  prompt: string;
  reference: string;
  modelAName: string;
  modelBName: string;
  outputA: string;
  outputB: string;
  scoresA: RubricScores;
  scoresB: RubricScores;
  notes: string;
}

export function EvaluatorView({
  locale,
  state,
  setState,
  onSave,
  onAutoScored,
}: {
  locale: Locale;
  state: EvaluatorState;
  setState: React.Dispatch<React.SetStateAction<EvaluatorState>>;
  onSave: () => void;
  onAutoScored: () => void;
}) {
  const ui = getUI(locale);
  const isAr = locale === 'ar';

  const analysisA = useMemo(() => analyzeArabicText(state.outputA), [state.outputA]);
  const analysisB = useMemo(() => analyzeArabicText(state.outputB), [state.outputB]);

  const totalA = useMemo(() => computeWeightedTotal(state.scoresA), [state.scoresA]);
  const totalB = useMemo(() => computeWeightedTotal(state.scoresB), [state.scoresB]);
  const delta = Number((totalA - totalB).toFixed(1));
  const winner: 'A' | 'B' | 'tie' =
    Math.abs(delta) < 0.05 ? 'tie' : delta > 0 ? 'A' : 'B';

  const updateScore = (
    model: 'A' | 'B',
    criterion: RubricCriterionId,
    val: number
  ) => {
    setState((prev) => ({
      ...prev,
      [model === 'A' ? 'scoresA' : 'scoresB']: {
        ...prev[model === 'A' ? 'scoresA' : 'scoresB'],
        [criterion]: val,
      },
    }));
  };

  const applyPreset = (preset: EvaluatorPairPreset) => {
    setState({
      benchmarkId: undefined,
      targetDialect: preset.targetDialect,
      prompt: preset.prompt,
      reference: preset.reference,
      modelAName: preset.modelAName,
      modelBName: preset.modelBName,
      outputA: preset.outputA,
      outputB: preset.outputB,
      scoresA: { ...preset.scoresA },
      scoresB: { ...preset.scoresB },
      notes: preset.notes,
    });
  };

  const swapModels = () => {
    setState((prev) => ({
      ...prev,
      modelAName: prev.modelBName,
      modelBName: prev.modelAName,
      outputA: prev.outputB,
      outputB: prev.outputA,
      scoresA: { ...prev.scoresB },
      scoresB: { ...prev.scoresA },
    }));
  };

  const runAutoScore = () => {
    const nextA = autoScoreRubric(state.outputA, state.targetDialect, state.reference);
    const nextB = autoScoreRubric(state.outputB, state.targetDialect, state.reference);
    setState((prev) => ({
      ...prev,
      scoresA: nextA,
      scoresB: nextB,
    }));
    onAutoScored();
  };

  const renderDialectCheck = (analysis: typeof analysisA) => {
    if (analysis.readability.wordCount === 0) {
      return (
        <span className="text-xs text-[#647791]">
          {isAr ? 'أدخل نصاً للتحقق من اللهجة' : 'Enter output to detect dialect'}
        </span>
      );
    }
    const dialectName = isAr
      ? DIALECT_LABELS[analysis.predictedDialect].shortAr
      : DIALECT_LABELS[analysis.predictedDialect].shortEn;
    const regName = isAr
      ? REGISTER_LABELS[analysis.register].ar
      : REGISTER_LABELS[analysis.register].en;

    if (state.targetDialect === 'any') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-[#b5c3d6]">
          <Scale className="w-3.5 h-3.5 text-[#7c8fa9]" />
          <span>
            {ui.detectedLabel}: <strong className="text-[#e7eef7]">{dialectName}</strong> ({analysis.confidence}%) · {regName}
          </span>
        </span>
      );
    }
    const matches = analysis.predictedDialect === state.targetDialect;
    return (
      <span
        className={`inline-flex flex-wrap items-center gap-1.5 text-xs ${
          matches ? 'text-teal-300' : 'text-amber-300'
        }`}
      >
        {matches ? (
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>
          {ui.detectedLabel}: <strong>{dialectName}</strong> ({analysis.confidence}%) ·{' '}
          {matches ? ui.matchTarget : ui.mismatchTarget}
        </span>
      </span>
    );
  };

  const canSave =
    state.prompt.trim().length > 0 ||
    state.outputA.trim().length > 0 ||
    state.outputB.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#e7eef7] [text-wrap:balance]">
            {ui.evalTitle}
          </h1>
          <p className="text-sm text-[#93a4bc] leading-relaxed">
            {ui.evalSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={swapModels}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#26364c] text-[#c3d0e2] hover:bg-[#162030] transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {ui.swapModels}
          </button>
          <button
            type="button"
            onClick={runAutoScore}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 transition-colors whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {ui.autoScoreBtn}
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={!canSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-teal-500 text-[#041112] hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            {ui.saveEvalBtn}
          </button>
        </div>
      </div>

      {/* Presets & Target Dialect Bar */}
      <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-[#182334]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#93a4bc] whitespace-nowrap">
              {ui.loadPreset}:
            </span>
            {EVALUATOR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#141d2c] border border-[#223045] text-[#c3d0e2] hover:bg-[#1a273b] hover:text-[#e7eef7] transition-colors whitespace-nowrap cursor-pointer"
              >
                {isAr ? preset.labelAr : preset.labelEn}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <label
              htmlFor="target-dialect-select"
              className="text-xs font-medium text-[#93a4bc] whitespace-nowrap"
            >
              {ui.targetDialect}
            </label>
            <select
              id="target-dialect-select"
              value={state.targetDialect}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  targetDialect: e.target.value as TargetDialectOption,
                }))
              }
              className="rounded-md bg-[#0a0f18] border border-[#26364c] px-3 py-1.5 text-xs text-[#e7eef7] focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400/50 cursor-pointer"
            >
              {TARGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {isAr ? TARGET_DIALECT_LABELS[opt].ar : TARGET_DIALECT_LABELS[opt].en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Prompt + Reference */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="eval-prompt" className="text-xs font-medium text-[#93a4bc]">
              {ui.promptLabel}
              {state.benchmarkId && (
                <span className="ms-2 font-mono text-teal-400">{state.benchmarkId}</span>
              )}
            </label>
            <textarea
              id="eval-prompt"
              dir="rtl"
              rows={2}
              value={state.prompt}
              onChange={(e) => setState((prev) => ({ ...prev, prompt: e.target.value }))}
              placeholder={ui.outputPlaceholder}
              className="w-full rounded-md bg-[#0a0f18] border border-[#223045] focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm arabic-prose text-[#e7eef7] placeholder:text-[#4e617c] resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="eval-ref" className="text-xs font-medium text-[#93a4bc]">
              {ui.referenceLabel}
            </label>
            <textarea
              id="eval-ref"
              dir="auto"
              rows={2}
              value={state.reference}
              onChange={(e) =>
                setState((prev) => ({ ...prev, reference: e.target.value }))
              }
              className="w-full rounded-md bg-[#0a0f18] border border-[#223045] focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm text-[#d6e1f0] placeholder:text-[#4e617c] resize-y"
            />
          </div>
        </div>
      </section>

      {/* Side-by-Side Outputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Model A */}
        <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="w-2.5 h-2.5 rounded-sm bg-teal-400 shrink-0" />
              <input
                type="text"
                value={state.modelAName}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, modelAName: e.target.value }))
                }
                aria-label="Model A name"
                placeholder={ui.modelNamePlaceholder}
                className="bg-transparent border-b border-transparent hover:border-[#2b3b52] focus:border-teal-400 focus:outline-none text-sm font-semibold text-[#e7eef7] w-full py-0.5"
              />
            </div>
            <span className="text-lg font-mono tabular-nums font-semibold text-teal-400 shrink-0">
              {totalA.toFixed(1)}
            </span>
          </div>

          <textarea
            dir="rtl"
            lang="ar"
            rows={5}
            value={state.outputA}
            onChange={(e) => setState((prev) => ({ ...prev, outputA: e.target.value }))}
            placeholder={ui.outputPlaceholder}
            className="w-full flex-1 rounded-md bg-[#0a0f18] border border-[#223045] focus:border-teal-400 focus:outline-none px-4 py-3 text-[15px] arabic-prose text-[#e7eef7] placeholder:text-[#4e617c] resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#182334]">
            {renderDialectCheck(analysisA)}
            <span className="text-[11px] font-mono tabular-nums text-[#647791]">
              {analysisA.readability.wordCount} {ui.words}
            </span>
          </div>
        </section>

        {/* Model B */}
        <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 shrink-0" />
              <input
                type="text"
                value={state.modelBName}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, modelBName: e.target.value }))
                }
                aria-label="Model B name"
                placeholder={ui.modelNamePlaceholder}
                className="bg-transparent border-b border-transparent hover:border-[#2b3b52] focus:border-amber-400 focus:outline-none text-sm font-semibold text-[#e7eef7] w-full py-0.5"
              />
            </div>
            <span className="text-lg font-mono tabular-nums font-semibold text-amber-400 shrink-0">
              {totalB.toFixed(1)}
            </span>
          </div>

          <textarea
            dir="rtl"
            lang="ar"
            rows={5}
            value={state.outputB}
            onChange={(e) => setState((prev) => ({ ...prev, outputB: e.target.value }))}
            placeholder={ui.outputPlaceholder}
            className="w-full flex-1 rounded-md bg-[#0a0f18] border border-[#223045] focus:border-amber-400 focus:outline-none px-4 py-3 text-[15px] arabic-prose text-[#e7eef7] placeholder:text-[#4e617c] resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#182334]">
            {renderDialectCheck(analysisB)}
            <span className="text-[11px] font-mono tabular-nums text-[#647791]">
              {analysisB.readability.wordCount} {ui.words}
            </span>
          </div>
        </section>
      </div>

      {/* Winner Summary Strip */}
      <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Trophy
            className={`w-5 h-5 shrink-0 ${
              winner === 'A'
                ? 'text-teal-400'
                : winner === 'B'
                  ? 'text-amber-400'
                  : 'text-[#93a4bc]'
            }`}
          />
          <div>
            <p className="text-xs text-[#7c8fa9]">{ui.winnerHeading}</p>
            <p className="text-lg font-semibold text-[#e7eef7]">
              {winner === 'tie'
                ? ui.tieLabel
                : `${winner === 'A' ? state.modelAName : state.modelBName} ${ui.winsLabel}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono tabular-nums text-sm">
          <div>
            <span className="text-xs text-[#7c8fa9] block font-sans">{state.modelAName}</span>
            <span className="text-xl font-semibold text-teal-400">{totalA.toFixed(1)}</span>
            <span className="text-xs text-[#647791] ms-1">/100</span>
          </div>
          <div className="text-xs text-[#93a4bc] border-x border-[#1e2a3c] px-5 py-1">
            Δ {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)}
          </div>
          <div>
            <span className="text-xs text-[#7c8fa9] block font-sans">{state.modelBName}</span>
            <span className="text-xl font-semibold text-amber-400">{totalB.toFixed(1)}</span>
            <span className="text-xs text-[#647791] ms-1">/100</span>
          </div>
        </div>
      </section>

      {/* Sliders + Comparison Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#e7eef7]">
              {ui.rubricSliders}
            </h2>
            <span className="text-[11px] font-mono text-[#647791]">Σ weight = 100%</span>
          </div>

          <div className="divide-y divide-[#182334]">
            {RUBRIC_CRITERIA.map((c) => (
              <div key={c.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[#e7eef7]">
                      {isAr ? c.ar : c.en}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[#647791] ms-2">
                      {c.weight}%
                    </span>
                    <p className="text-[11px] text-[#7c8fa9] mt-0.5">
                      {isAr ? c.descAr : c.descEn}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-teal-300 truncate max-w-[160px]">{state.modelAName}</span>
                      <span className="font-mono tabular-nums text-[#e7eef7]">
                        {state.scoresA[c.id]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={state.scoresA[c.id]}
                      onChange={(e) => updateScore('A', c.id, Number(e.target.value))}
                      style={{ '--slider-accent': '#2dd4bf' } as React.CSSProperties}
                      className="lab-slider"
                      aria-label={`${state.modelAName} ${c.en}`}
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-amber-300 truncate max-w-[160px]">{state.modelBName}</span>
                      <span className="font-mono tabular-nums text-[#e7eef7]">
                        {state.scoresB[c.id]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={state.scoresB[c.id]}
                      onChange={(e) => updateScore('B', c.id, Number(e.target.value))}
                      style={{ '--slider-accent': '#fbbf24' } as React.CSSProperties}
                      className="lab-slider"
                      aria-label={`${state.modelBName} ${c.en}`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#e7eef7]">
              {ui.criterionComparison}
            </h2>
            <ComparisonBars
              scoresA={state.scoresA}
              scoresB={state.scoresB}
              modelAName={state.modelAName}
              modelBName={state.modelBName}
              locale={locale}
            />
          </section>

          <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-2.5">
            <label htmlFor="eval-notes" className="text-sm font-semibold text-[#e7eef7] block">
              {ui.notesLabel}
            </label>
            <textarea
              id="eval-notes"
              dir="auto"
              rows={4}
              value={state.notes}
              onChange={(e) => setState((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder={ui.notesPlaceholder}
              className="w-full rounded-md bg-[#0a0f18] border border-[#223045] focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-xs leading-relaxed text-[#d6e1f0] placeholder:text-[#4e617c] resize-y"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
