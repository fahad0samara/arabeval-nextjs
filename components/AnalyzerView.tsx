'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Bookmark,
  Eraser,
  Info,
  Play,
} from 'lucide-react';
import { BUNDLED_SAMPLES } from '@/lib/arabic-data';
import {
  CUE_TYPE_LABELS,
  DIALECT_LABELS,
  SENTIMENT_LABELS,
  getUI,
} from '@/lib/i18n';
import { AnalysisResult, DialectCue, DialectId, Locale } from '@/lib/types';
import { ProbabilityBars, RadarChart, RegisterGauge } from './Charts';

function dialectHighlightClasses(dialect: DialectId, active: boolean): string {
  if (dialect === 'codeswitch') {
    return active
      ? 'bg-amber-500/35 text-amber-100 underline decoration-amber-400 underline-offset-4'
      : 'bg-amber-500/18 text-amber-200 hover:bg-amber-500/30 underline decoration-amber-500/70 underline-offset-4';
  }
  if (dialect === 'msa') {
    return active
      ? 'bg-sky-500/35 text-sky-100 underline decoration-sky-400 underline-offset-4'
      : 'bg-sky-500/18 text-sky-200 hover:bg-sky-500/30 underline decoration-sky-500/70 underline-offset-4';
  }
  return active
    ? 'bg-teal-500/35 text-teal-50 underline decoration-teal-300 underline-offset-4'
    : 'bg-teal-500/18 text-teal-200 hover:bg-teal-500/30 underline decoration-teal-400/70 underline-offset-4';
}

function AnnotatedPassage({
  text,
  cues,
  selectedCueId,
  onSelectCue,
  filterDialect,
}: {
  text: string;
  cues: DialectCue[];
  selectedCueId: string | null;
  onSelectCue: (cue: DialectCue) => void;
  filterDialect: DialectId | null;
}) {
  const segments = useMemo(() => {
    const out: ({ kind: 'text'; value: string } | { kind: 'cue'; cue: DialectCue })[] = [];
    let cursor = 0;
    for (const cue of cues) {
      if (cue.start < cursor || cue.end > text.length) continue;
      if (cue.start > cursor) {
        out.push({ kind: 'text', value: text.slice(cursor, cue.start) });
      }
      out.push({ kind: 'cue', cue });
      cursor = cue.end;
    }
    if (cursor < text.length) {
      out.push({ kind: 'text', value: text.slice(cursor) });
    }
    return out;
  }, [text, cues]);

  return (
    <div
      dir="rtl"
      className="arabic-prose text-[17px] text-[#e7eef7] whitespace-pre-wrap break-words leading-[2.15]"
    >
      {segments.map((seg, i) => {
        if (seg.kind === 'text') {
          return <span key={`t-${i}`}>{seg.value}</span>;
        }
        const dimmed = filterDialect !== null && seg.cue.dialect !== filterDialect;
        const isActive = selectedCueId === seg.cue.id;
        return (
          <button
            key={seg.cue.id}
            type="button"
            onClick={() => onSelectCue(seg.cue)}
            onMouseEnter={() => onSelectCue(seg.cue)}
            className={`inline rounded-sm px-1 py-0.5 mx-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${dialectHighlightClasses(
              seg.cue.dialect,
              isActive
            )} ${dimmed ? 'opacity-25' : 'opacity-100'}`}
          >
            {seg.cue.token}
          </button>
        );
      })}
    </div>
  );
}

export function AnalyzerView({
  locale,
  text,
  setText,
  result,
  onAnalyze,
  onClear,
  onSave,
  onSendToEvaluator,
}: {
  locale: Locale;
  text: string;
  setText: (val: string) => void;
  result: AnalysisResult | null;
  onAnalyze: (input?: string) => void;
  onClear: () => void;
  onSave: () => void;
  onSendToEvaluator: (slot: 'A' | 'B', content: string) => void;
}) {
  const ui = getUI(locale);
  const isAr = locale === 'ar';

  const [selectedCueId, setSelectedCueId] = useState<string | null>(null);
  const [filterDialect, setFilterDialect] = useState<DialectId | null>(null);

  const liveCharCount = text.length;
  const liveWordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
  const liveSentCount = text.trim()
    ? text
        .split(/[.!?؟؛\n]+/)
        .map((s) => s.trim())
        .filter(Boolean).length
    : 0;

  const activeCue = useMemo(() => {
    if (!result) return null;
    return result.cues.find((c) => c.id === selectedCueId) ?? result.cues[0] ?? null;
  }, [result, selectedCueId]);

  const filteredCues = useMemo(() => {
    if (!result) return [];
    if (!filterDialect) return result.cues;
    return result.cues.filter((c) => c.dialect === filterDialect);
  }, [result, filterDialect]);

  const uniqueDetectedDialects = useMemo(() => {
    if (!result) return [];
    return Array.from(new Set(result.cues.map((c) => c.dialect)));
  }, [result]);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#e7eef7] [text-wrap:balance]">
            {ui.analyzerTitle}
          </h1>
          <p className="text-sm text-[#93a4bc] leading-relaxed">
            {ui.analyzerSubtitle}
          </p>
        </div>
        <p className="text-xs text-[#7c8fa9] whitespace-nowrap shrink-0">
          {ui.demoEstimate}
        </p>
      </div>

      {/* Input Workbench Panel */}
      <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
        {/* Bundled Sample Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
          <span className="text-xs font-medium text-[#93a4bc] whitespace-nowrap shrink-0">
            {ui.samplePresets}:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {BUNDLED_SAMPLES.map((sample) => {
              const isCurrent = text.trim() === sample.text.trim();
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setText(sample.text);
                    setSelectedCueId(null);
                    setFilterDialect(null);
                    onAnalyze(sample.text);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    isCurrent
                      ? 'bg-teal-500/18 border-teal-400/60 text-teal-200'
                      : 'bg-[#141d2c] border-[#223045] text-[#c3d0e2] hover:bg-[#192538] hover:text-[#e7eef7]'
                  }`}
                >
                  {isAr ? sample.titleAr : sample.titleEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="arabic-analyzer-input"
              className="text-xs font-medium text-[#93a4bc]"
            >
              {ui.inputLabel}
            </label>
            <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#7c8fa9]">
              <span>
                {liveCharCount} {ui.chars}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {liveWordCount} {ui.words}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {liveSentCount} {ui.sentences}
              </span>
            </div>
          </div>

          <textarea
            id="arabic-analyzer-input"
            dir="rtl"
            lang="ar"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={ui.inputPlaceholder}
            className="w-full rounded-md bg-[#0a0f18] border border-[#223045] focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400/50 px-4 py-3 text-[16px] leading-[1.9] arabic-prose text-[#e7eef7] placeholder:text-[#4e617c] resize-y"
          />
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCueId(null);
                setFilterDialect(null);
                onAnalyze();
              }}
              disabled={liveWordCount === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-teal-500 text-[#041112] hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            >
              <Play className="w-3.5 h-3.5" />
              {ui.analyzeBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCueId(null);
                setFilterDialect(null);
                onClear();
              }}
              disabled={!text && !result}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#26364c] text-[#b5c3d6] hover:bg-[#162030] hover:text-[#e7eef7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" />
              {ui.clearBtn}
            </button>
          </div>

          {result && result.readability.wordCount > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onSave}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#26364c] text-[#d6e1f0] hover:bg-[#162030] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5 text-teal-400" />
                {ui.saveBtn}
              </button>
              <button
                type="button"
                onClick={() => onSendToEvaluator('A', result.text)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#26364c] text-[#b5c3d6] hover:bg-[#162030] hover:text-teal-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                {ui.sendToA}
              </button>
              <button
                type="button"
                onClick={() => onSendToEvaluator('B', result.text)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#26364c] text-[#b5c3d6] hover:bg-[#162030] hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                {ui.sendToB}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Empty State */}
      {!result || result.readability.wordCount === 0 ? (
        <section className="rounded-lg bg-[#0f1622] border border-dashed border-[#26364c] px-6 py-14 text-center space-y-2">
          <h2 className="text-base font-semibold text-[#d6e1f0]">
            {ui.emptyAnalyzerTitle}
          </h2>
          <p className="text-sm text-[#7c8fa9] max-w-md mx-auto">
            {ui.emptyAnalyzerDesc}
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Short text caution */}
          {result.isShortText && (
            <div className="rounded-md bg-amber-500/10 border border-amber-500/30 px-4 py-2.5 flex items-center gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{ui.shortTextWarning}</span>
            </div>
          )}

          {/* Top Summary Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#1e2a3c] rounded-lg overflow-hidden border border-[#1e2a3c]">
            <div className="bg-[#0f1622] p-5 space-y-1.5">
              <p className="text-xs text-[#7c8fa9]">{ui.predictedDialect}</p>
              <p className="text-xl font-semibold text-[#e7eef7] leading-snug">
                {isAr
                  ? DIALECT_LABELS[result.predictedDialect].shortAr
                  : DIALECT_LABELS[result.predictedDialect].shortEn}
              </p>
              <p className="text-xs text-[#93a4bc]">
                {isAr
                  ? DIALECT_LABELS[result.predictedDialect].ar
                  : DIALECT_LABELS[result.predictedDialect].en}
              </p>
            </div>

            <div className="bg-[#0f1622] p-5 space-y-1.5">
              <p className="text-xs text-[#7c8fa9]">{ui.confidence}</p>
              <p className="text-3xl font-mono tabular-nums font-semibold text-teal-400">
                {result.confidence}%
              </p>
              <p className="text-xs text-[#93a4bc]">
                {result.cues.length}{' '}
                {isAr ? 'مؤشر لغوي مرصود' : 'marker cues matched'}
              </p>
            </div>

            <div className="bg-[#0f1622] p-5 space-y-1.5">
              <p className="text-xs text-[#7c8fa9]">{ui.sentimentHeading}</p>
              <p className="text-xl font-semibold text-[#e7eef7]">
                {isAr
                  ? SENTIMENT_LABELS[result.sentiment.label].ar
                  : SENTIMENT_LABELS[result.sentiment.label].en}
              </p>
              <p className="text-xs text-[#93a4bc]">
                {isAr ? result.sentiment.toneAr : result.sentiment.toneEn} ·{' '}
                <span className="font-mono tabular-nums">
                  {result.sentiment.polarity > 0
                    ? `+${result.sentiment.polarity}`
                    : result.sentiment.polarity}
                </span>
              </p>
            </div>

            <div className="bg-[#0f1622] p-5 space-y-1.5">
              <p className="text-xs text-[#7c8fa9]">{ui.overallScore}</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-mono tabular-nums font-semibold text-amber-400">
                  {result.radar.overall}
                </span>
                <span className="text-xs font-mono text-[#647791]">/100</span>
              </div>
              <p className="text-xs text-[#93a4bc]">{ui.demoEstimate}</p>
            </div>
          </section>

          {/* Main 2-Column Analytical Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Column 1: Probability Ranking + Register Gauge + Readability */}
            <div className="lg:col-span-5 space-y-6">
              <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#e7eef7]">
                    {ui.dialectRanking}
                  </h2>
                  {filterDialect && (
                    <button
                      type="button"
                      onClick={() => setFilterDialect(null)}
                      className="text-xs text-teal-400 hover:text-teal-300 cursor-pointer"
                    >
                      {ui.allDialectsFilter}
                    </button>
                  )}
                </div>
                <ProbabilityBars
                  probabilities={result.probabilities}
                  locale={locale}
                  activeDialect={filterDialect}
                  onSelectDialect={(d) =>
                    setFilterDialect((prev) => (prev === d ? null : d))
                  }
                />
              </section>

              <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[#e7eef7]">
                  {ui.registerHeading}
                </h2>
                <RegisterGauge
                  register={result.register}
                  position={result.registerPosition}
                  locale={locale}
                />
              </section>

              <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[#e7eef7]">
                  {ui.readabilityHeading}
                </h2>
                <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                  <div className="border-t border-[#1c283a] pt-2.5">
                    <p className="text-xs text-[#7c8fa9]">{ui.avgSentence}</p>
                    <p className="text-lg font-mono tabular-nums text-[#e7eef7] mt-0.5">
                      {result.readability.avgSentenceLength}
                      <span className="text-[11px] text-[#647791] ms-1.5 font-sans">
                        {ui.wordsPerSent}
                      </span>
                    </p>
                  </div>
                  <div className="border-t border-[#1c283a] pt-2.5">
                    <p className="text-xs text-[#7c8fa9]">{ui.lexicalDiversity}</p>
                    <p className="text-lg font-mono tabular-nums text-[#e7eef7] mt-0.5">
                      {result.readability.lexicalDiversity}%
                    </p>
                  </div>
                  <div className="border-t border-[#1c283a] pt-2.5">
                    <p className="text-xs text-[#7c8fa9]">{ui.diacriticsRatio}</p>
                    <p className="text-lg font-mono tabular-nums text-[#e7eef7] mt-0.5">
                      {result.readability.diacriticsRatio}%
                    </p>
                  </div>
                  <div className="border-t border-[#1c283a] pt-2.5">
                    <p className="text-xs text-[#7c8fa9]">{ui.latinRatio}</p>
                    <p className="text-lg font-mono tabular-nums text-[#e7eef7] mt-0.5">
                      {result.readability.latinRatio}%
                    </p>
                  </div>
                  <div className="border-t border-[#1c283a] pt-2.5">
                    <p className="text-xs text-[#7c8fa9]">{ui.avgWord}</p>
                    <p className="text-lg font-mono tabular-nums text-[#e7eef7] mt-0.5">
                      {result.readability.avgWordLength}
                      <span className="text-[11px] text-[#647791] ms-1.5 font-sans">
                        {ui.charsPerWord}
                      </span>
                    </p>
                  </div>
                  <div className="border-t border-[#1c283a] pt-2.5">
                    <p className="text-xs text-[#7c8fa9]">
                      {isAr ? 'توزيع الكلمات' : 'Script mix'}
                    </p>
                    <p className="text-sm font-mono tabular-nums text-[#e7eef7] mt-1">
                      {result.readability.arabicWordCount} AR · {result.readability.latinWordCount} EN
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Column 2: Annotated Highlighter + Radar Chart */}
            <div className="lg:col-span-7 space-y-6">
              <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-[#e7eef7]">
                      {ui.annotatedText}
                    </h2>
                    <p className="text-xs text-[#7c8fa9] mt-0.5">
                      {ui.annotatedHint}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-[#93a4bc]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-teal-500/40 inline-block" />
                      {isAr ? 'لهجة' : 'Dialect'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/40 inline-block" />
                      {isAr ? 'فصحى' : 'MSA'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/40 inline-block" />
                      {isAr ? 'مزيج' : 'EN / Loan'}
                    </span>
                  </div>
                </div>

                <div className="rounded-md bg-[#0a0f18] border border-[#1c283a] p-4">
                  <AnnotatedPassage
                    text={result.text}
                    cues={result.cues}
                    selectedCueId={activeCue?.id ?? null}
                    onSelectCue={(c) => setSelectedCueId(c.id)}
                    filterDialect={filterDialect}
                  />
                </div>

                {/* Selected Cue Inspector */}
                {activeCue ? (
                  <div className="rounded-md bg-[#121c2b] border border-[#223045] px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Info className="w-4 h-4 text-teal-400 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            dir="rtl"
                            className="font-semibold text-[#e7eef7] arabic-prose"
                          >
                            «{activeCue.token}»
                          </span>
                          <span aria-hidden="true" className="text-[#4b6282]">·</span>
                          <span className="text-teal-300">
                            {isAr
                              ? DIALECT_LABELS[activeCue.dialect].shortAr
                              : DIALECT_LABELS[activeCue.dialect].shortEn}
                          </span>
                          <span aria-hidden="true" className="text-[#4b6282]">·</span>
                          <span className="text-[#93a4bc]">
                            {isAr
                              ? CUE_TYPE_LABELS[activeCue.type].ar
                              : CUE_TYPE_LABELS[activeCue.type].en}
                          </span>
                        </div>
                        <p className="text-xs text-[#b5c3d6] mt-0.5 leading-relaxed">
                          {isAr ? activeCue.explanationAr : activeCue.explanationEn}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-amber-300 shrink-0">
                      w {activeCue.weight.toFixed(1)}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-[#7c8fa9]">{ui.noCuesFound}</p>
                )}

                {/* Filterable cue table */}
                {result.cues.length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-[#182334]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-medium text-[#93a4bc]">
                        {ui.detectedCuesList} ({filteredCues.length})
                      </h3>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setFilterDialect(null)}
                          className={`px-2 py-1 text-[11px] rounded transition-colors cursor-pointer ${
                            filterDialect === null
                              ? 'bg-[#223045] text-[#e7eef7]'
                              : 'text-[#7c8fa9] hover:text-[#e7eef7]'
                          }`}
                        >
                          {ui.allDialectsFilter}
                        </button>
                        {uniqueDetectedDialects.map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setFilterDialect((p) => (p === d ? null : d))}
                            className={`px-2 py-1 text-[11px] rounded transition-colors cursor-pointer ${
                              filterDialect === d
                                ? 'bg-teal-500/20 text-teal-200'
                                : 'text-[#7c8fa9] hover:text-[#e7eef7]'
                            }`}
                          >
                            {isAr ? DIALECT_LABELS[d].shortAr : DIALECT_LABELS[d].shortEn}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="max-h-52 overflow-y-auto border border-[#1a2536] rounded-md">
                      <table className="w-full text-xs">
                        <thead className="bg-[#0b111b] text-[#7c8fa9] sticky top-0">
                          <tr>
                            <th className="text-start font-medium px-3 py-2">{isAr ? 'الكلمة' : 'Token'}</th>
                            <th className="text-start font-medium px-3 py-2">{isAr ? 'اللهجة' : 'Variety'}</th>
                            <th className="text-start font-medium px-3 py-2">{isAr ? 'النوع' : 'Cue type'}</th>
                            <th className="text-end font-medium px-3 py-2">{isAr ? 'الوزن' : 'Weight'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#162030]">
                          {filteredCues.map((c) => {
                            const active = activeCue?.id === c.id;
                            return (
                              <tr
                                key={c.id}
                                onClick={() => setSelectedCueId(c.id)}
                                className={`cursor-pointer transition-colors ${
                                  active ? 'bg-[#172436]' : 'hover:bg-[#121b29]'
                                }`}
                              >
                                <td dir="rtl" className="px-3 py-2 font-medium text-[#e7eef7] arabic-prose text-start">
                                  {c.token}
                                </td>
                                <td className="px-3 py-2 text-[#b5c3d6]">
                                  {isAr ? DIALECT_LABELS[c.dialect].shortAr : DIALECT_LABELS[c.dialect].shortEn}
                                </td>
                                <td className="px-3 py-2 text-[#93a4bc]">
                                  {isAr ? CUE_TYPE_LABELS[c.type].ar : CUE_TYPE_LABELS[c.type].en}
                                </td>
                                <td className="px-3 py-2 text-end font-mono tabular-nums text-amber-300">
                                  {c.weight.toFixed(1)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>

              <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#e7eef7]">
                    {ui.radarHeading}
                  </h2>
                  <span className="text-xs text-[#7c8fa9]">
                    {ui.demoEstimate}
                  </span>
                </div>
                <RadarChart scores={result.radar} locale={locale} />
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
