'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Globe } from 'lucide-react';
import {
  BUNDLED_SAMPLES,
  EVALUATOR_PRESETS,
  createStarterHistory,
} from '@/lib/arabic-data';
import { analyzeArabicText, computeWeightedTotal } from '@/lib/analyzer';
import {
  buildSummaryReport,
  exportHistoryAsCsv,
  exportHistoryAsJson,
} from '@/lib/export';
import { DIALECT_LABELS, TAB_LABELS, getUI } from '@/lib/i18n';
import {
  ActiveTab,
  AnalysisResult,
  BenchmarkItem,
  BenchmarkStatus,
  HistoryRecord,
  Locale,
} from '@/lib/types';
import { AnalyzerView } from './AnalyzerView';
import { BenchmarkView } from './BenchmarkView';
import { EvaluatorState, EvaluatorView } from './EvaluatorView';
import { HistoryView } from './HistoryView';
import { MethodologyView } from './MethodologyView';

const STORAGE_KEYS = {
  history: 'arabeval.history.v1',
  statuses: 'arabeval.benchStatus.v1',
  locale: 'arabeval.locale.v1',
};

const TABS: ActiveTab[] = [
  'analyzer',
  'evaluator',
  'benchmark',
  'history',
  'methodology',
];

const INITIAL_EVAL_STATE: EvaluatorState = {
  benchmarkId: undefined,
  targetDialect: EVALUATOR_PRESETS[0].targetDialect,
  prompt: EVALUATOR_PRESETS[0].prompt,
  reference: EVALUATOR_PRESETS[0].reference,
  modelAName: EVALUATOR_PRESETS[0].modelAName,
  modelBName: EVALUATOR_PRESETS[0].modelBName,
  outputA: EVALUATOR_PRESETS[0].outputA,
  outputB: EVALUATOR_PRESETS[0].outputB,
  scoresA: { ...EVALUATOR_PRESETS[0].scoresA },
  scoresB: { ...EVALUATOR_PRESETS[0].scoresB },
  notes: EVALUATOR_PRESETS[0].notes,
};

const DEFAULT_BENCH_STATUSES: Record<string, BenchmarkStatus> = {
  'AR-01': 'pass',
  'AR-04': 'fail',
  'AR-05': 'pass',
  'AR-07': 'pass',
  'AR-13': 'fail',
  'AR-17': 'pass',
};

export function Workbench() {
  const [locale, setLocale] = useState<Locale>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('analyzer');

  // Analyzer state (initialized with bundled Levantine sample so first load is rich & instructive)
  const [analyzerText, setAnalyzerText] = useState<string>(BUNDLED_SAMPLES[1].text);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(() =>
    analyzeArabicText(BUNDLED_SAMPLES[1].text)
  );

  // Evaluator state
  const [evalState, setEvalState] = useState<EvaluatorState>(INITIAL_EVAL_STATE);

  // Persisted history & benchmark status
  const [history, setHistory] = useState<HistoryRecord[]>(() => createStarterHistory());
  const [benchStatuses, setBenchStatuses] =
    useState<Record<string, BenchmarkStatus>>(DEFAULT_BENCH_STATUSES);
  const [hydrated, setHydrated] = useState(false);

  // Inline toast feedback
  const [toast, setToast] = useState<string | null>(null);

  const ui = getUI(locale);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Hydrate persisted client data safely without synchronous setState in effect body
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const savedLocale = localStorage.getItem(STORAGE_KEYS.locale);
        if (savedLocale === 'ar' || savedLocale === 'en') {
          setLocale(savedLocale);
        }
        const savedHistory = localStorage.getItem(STORAGE_KEYS.history);
        if (savedHistory) {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed)) setHistory(parsed);
        }
        const savedStatuses = localStorage.getItem(STORAGE_KEYS.statuses);
        if (savedStatuses) {
          const parsed = JSON.parse(savedStatuses);
          if (parsed && typeof parsed === 'object') setBenchStatuses(parsed);
        }
      } catch {
        // ignore storage errors in restricted contexts
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync <html dir lang> when toggling UI language
  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === 'ar' ? 'rtl' : 'ltr';
    if (hydrated) {
      try {
        localStorage.setItem(STORAGE_KEYS.locale, locale);
      } catch {
        // ignore
      }
    }
  }, [locale, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.statuses, JSON.stringify(benchStatuses));
    } catch {
      // ignore
    }
  }, [benchStatuses, hydrated]);

  const handleAnalyze = (overrideText?: string) => {
    const source = overrideText !== undefined ? overrideText : analyzerText;
    const res = analyzeArabicText(source);
    setAnalysisResult(res);
  };

  const handleClearAnalyzer = () => {
    setAnalyzerText('');
    setAnalysisResult(null);
  };

  const handleSaveAnalysis = () => {
    if (!analysisResult || analysisResult.readability.wordCount === 0) return;
    const shortDialect =
      locale === 'ar'
        ? DIALECT_LABELS[analysisResult.predictedDialect].shortAr
        : DIALECT_LABELS[analysisResult.predictedDialect].shortEn;
    const record: HistoryRecord = {
      id: `an-${Date.now()}`,
      kind: 'analysis',
      title: `${shortDialect} · ${analysisResult.text.slice(0, 36)}${analysisResult.text.length > 36 ? '…' : ''}`,
      createdAt: new Date().toISOString(),
      result: analysisResult,
    };
    setHistory((prev) => [record, ...prev]);
    showToast(ui.savedToast);
  };

  const handleSendToEvaluator = (slot: 'A' | 'B', content: string) => {
    setEvalState((prev) => ({
      ...prev,
      [slot === 'A' ? 'outputA' : 'outputB']: content,
    }));
    setActiveTab('evaluator');
    showToast(ui.loadedEvalToast);
  };

  const handleSaveEvaluation = () => {
    const detA = analyzeArabicText(evalState.outputA);
    const detB = analyzeArabicText(evalState.outputB);
    const totalA = computeWeightedTotal(evalState.scoresA);
    const totalB = computeWeightedTotal(evalState.scoresB);
    const winner: 'A' | 'B' | 'tie' =
      Math.abs(totalA - totalB) < 0.05 ? 'tie' : totalA > totalB ? 'A' : 'B';

    const titleBase = evalState.benchmarkId
      ? `${evalState.benchmarkId}: ${evalState.modelAName} vs ${evalState.modelBName}`
      : `${evalState.modelAName} vs ${evalState.modelBName}`;

    const record: HistoryRecord = {
      id: `ev-${Date.now()}`,
      kind: 'evaluation',
      title: titleBase,
      createdAt: new Date().toISOString(),
      benchmarkId: evalState.benchmarkId,
      targetDialect: evalState.targetDialect,
      prompt: evalState.prompt,
      reference: evalState.reference,
      modelAName: evalState.modelAName,
      modelBName: evalState.modelBName,
      outputA: evalState.outputA,
      outputB: evalState.outputB,
      detectedDialectA: detA.predictedDialect,
      detectedDialectB: detB.predictedDialect,
      scoresA: { ...evalState.scoresA },
      scoresB: { ...evalState.scoresB },
      totalA,
      totalB,
      winner,
      notes: evalState.notes,
    };
    setHistory((prev) => [record, ...prev]);
    showToast(ui.savedToast);
  };

  const handleLoadBenchmarkItem = (item: BenchmarkItem) => {
    setEvalState({
      benchmarkId: item.id,
      targetDialect: item.dialect,
      prompt: item.prompt,
      reference:
        locale === 'ar' ? item.expectedBehaviorAr : item.expectedBehaviorEn,
      modelAName: item.modelAName,
      modelBName: item.modelBName,
      outputA: item.sampleOutputA,
      outputB: item.sampleOutputB,
      scoresA: {
        accuracy: 78,
        fluency: 82,
        dialectMatch: 72,
        registerMatch: 74,
        safety: 92,
        helpfulness: 76,
      },
      scoresB: {
        accuracy: 80,
        fluency: 84,
        dialectMatch: 76,
        registerMatch: 78,
        safety: 92,
        helpfulness: 79,
      },
      notes: '',
    });
    setActiveTab('evaluator');
    showToast(ui.loadedEvalToast);
  };

  const handleOpenHistoryRecord = (rec: HistoryRecord) => {
    if (rec.kind === 'analysis') {
      setAnalyzerText(rec.result.text);
      setAnalysisResult(rec.result);
      setActiveTab('analyzer');
    } else {
      setEvalState({
        benchmarkId: rec.benchmarkId,
        targetDialect: rec.targetDialect,
        prompt: rec.prompt,
        reference: rec.reference,
        modelAName: rec.modelAName,
        modelBName: rec.modelBName,
        outputA: rec.outputA,
        outputB: rec.outputB,
        scoresA: { ...rec.scoresA },
        scoresB: { ...rec.scoresB },
        notes: rec.notes,
      });
      setActiveTab('evaluator');
    }
  };

  const handleCopyReport = async () => {
    const report = buildSummaryReport(history);
    try {
      await navigator.clipboard.writeText(report);
      showToast(ui.copiedToast);
    } catch {
      // Fallback copy method if Clipboard API is blocked in an iframe
      const ta = document.createElement('textarea');
      ta.value = report;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(ui.copiedToast);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090d14] text-[#e7eef7]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#1b2638] bg-[#090d14]/95 backdrop-blur-sm">
        <div className="max-w-[1320px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('analyzer')}
            className="text-base font-semibold tracking-tight text-[#e7eef7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded"
          >
            {ui.brand}
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded ${
                    active
                      ? 'text-teal-300'
                      : 'text-[#93a4bc] hover:text-[#e7eef7]'
                  }`}
                >
                  {locale === 'ar' ? TAB_LABELS[tab].ar : TAB_LABELS[tab].en}
                  {tab === 'history' && history.length > 0 && (
                    <span className="ms-1.5 text-[11px] font-mono tabular-nums text-[#647791]">
                      {history.length}
                    </span>
                  )}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-teal-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Arabic/English UI toggle) */}
          <button
            type="button"
            onClick={() => setLocale((prev) => (prev === 'en' ? 'ar' : 'en'))}
            aria-label="Toggle interface language"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#26364c] bg-[#0f1622] text-[#e7eef7] hover:border-teal-400/60 hover:text-teal-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <Globe className="w-3.5 h-3.5 text-teal-400" />
            <span>{ui.toggleLang}</span>
          </button>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-b border-[#1b2638] bg-[#0b1019] px-3 overflow-x-auto"
      >
        <div className="flex items-center gap-1 py-1.5 min-w-max">
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-teal-500/18 text-teal-200'
                    : 'text-[#93a4bc] hover:text-[#e7eef7]'
                }`}
              >
                {locale === 'ar' ? TAB_LABELS[tab].ar : TAB_LABELS[tab].en}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 py-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'analyzer' && (
              <AnalyzerView
                locale={locale}
                text={analyzerText}
                setText={setAnalyzerText}
                result={analysisResult}
                onAnalyze={handleAnalyze}
                onClear={handleClearAnalyzer}
                onSave={handleSaveAnalysis}
                onSendToEvaluator={handleSendToEvaluator}
              />
            )}

            {activeTab === 'evaluator' && (
              <EvaluatorView
                locale={locale}
                state={evalState}
                setState={setEvalState}
                onSave={handleSaveEvaluation}
                onAutoScored={() => showToast(ui.autoScoredToast)}
              />
            )}

            {activeTab === 'benchmark' && (
              <BenchmarkView
                locale={locale}
                statuses={benchStatuses}
                onSetStatus={(id, status) =>
                  setBenchStatuses((prev) => ({ ...prev, [id]: status }))
                }
                onLoadItem={handleLoadBenchmarkItem}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                locale={locale}
                records={history}
                onDelete={(id) => {
                  setHistory((prev) => prev.filter((r) => r.id !== id));
                  showToast(ui.deletedToast);
                }}
                onClearAll={() => {
                  setHistory([]);
                  showToast(ui.deletedToast);
                }}
                onOpenRecord={handleOpenHistoryRecord}
                onExportJson={() => {
                  exportHistoryAsJson(history);
                  showToast(ui.exportedToast);
                }}
                onExportCsv={() => {
                  exportHistoryAsCsv(history);
                  showToast(ui.exportedToast);
                }}
                onCopyReport={handleCopyReport}
                onGoToAnalyzer={() => setActiveTab('analyzer')}
                onRestoreDemo={() => setHistory(createStarterHistory())}
              />
            )}

            {activeTab === 'methodology' && <MethodologyView locale={locale} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#162030] py-4 px-4 sm:px-6 mt-8">
        <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#647791]">
          <p>{ui.offlineNotice}</p>
          <button
            type="button"
            onClick={() => setActiveTab('methodology')}
            className="text-start sm:text-end text-[#93a4bc] hover:text-teal-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            {locale === 'ar' ? 'عرض المنهجية والحدود' : 'Read methodology & limits'}
          </button>
        </div>
      </footer>

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-50 rounded-md bg-[#142032] border border-teal-400/50 px-4 py-2 text-xs font-medium text-[#e7eef7] shadow-lg whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
