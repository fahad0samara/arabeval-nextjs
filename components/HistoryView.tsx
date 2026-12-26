'use client';

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Copy,
  Download,
  FileJson,
  FileSpreadsheet,
  Trash2,
} from 'lucide-react';
import {
  DIALECT_LABELS,
  REGISTER_LABELS,
  TARGET_DIALECT_LABELS,
  getUI,
} from '@/lib/i18n';
import { HistoryRecord, Locale } from '@/lib/types';

function formatTimestamp(iso: string, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

export function HistoryView({
  locale,
  records,
  onDelete,
  onClearAll,
  onOpenRecord,
  onExportJson,
  onExportCsv,
  onCopyReport,
  onGoToAnalyzer,
  onRestoreDemo,
}: {
  locale: Locale;
  records: HistoryRecord[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onOpenRecord: (record: HistoryRecord) => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onCopyReport: () => void;
  onGoToAnalyzer: () => void;
  onRestoreDemo: () => void;
}) {
  const ui = getUI(locale);
  const isAr = locale === 'ar';

  const [kindFilter, setKindFilter] = useState<'all' | 'analysis' | 'evaluation'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(records[0]?.id ?? null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    if (kindFilter === 'all') return records;
    return records.filter((r) => r.kind === kindFilter);
  }, [records, kindFilter]);

  const activeRecord =
    filtered.find((r) => r.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#e7eef7] [text-wrap:balance]">
            {ui.historyTitle}
          </h1>
          <p className="text-sm text-[#93a4bc] leading-relaxed">
            {ui.historySubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={records.length === 0}
            onClick={onCopyReport}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#26364c] text-[#d6e1f0] hover:bg-[#162030] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-teal-400" />
            {ui.copyReport}
          </button>
          <button
            type="button"
            disabled={records.length === 0}
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-[#26364c] text-[#d6e1f0] hover:bg-[#162030] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-400" />
            {ui.exportCsv}
          </button>
          <button
            type="button"
            disabled={records.length === 0}
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-teal-500 text-[#041112] hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            {ui.exportJson}
          </button>
        </div>
      </div>

      {/* Empty State */}
      {records.length === 0 ? (
        <section className="rounded-lg bg-[#0f1622] border border-dashed border-[#26364c] px-6 py-16 text-center space-y-4">
          <Download className="w-7 h-7 text-[#4b6282] mx-auto" />
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-base font-semibold text-[#e7eef7]">
              {ui.emptyHistoryTitle}
            </h2>
            <p className="text-sm text-[#7c8fa9]">{ui.emptyHistoryDesc}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onGoToAnalyzer}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-teal-500 text-[#041112] hover:bg-teal-400 transition-colors cursor-pointer"
            >
              {ui.goToAnalyzer}
            </button>
            <button
              type="button"
              onClick={onRestoreDemo}
              className="px-4 py-2 text-xs font-medium rounded-md border border-[#26364c] text-[#d6e1f0] hover:bg-[#162030] transition-colors cursor-pointer"
            >
              {ui.restoreDemoHistory}
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {/* Filter + Clear Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center rounded-md bg-[#0f1622] border border-[#1e2a3c] p-1">
              {(['all', 'analysis', 'evaluation'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    kindFilter === k
                      ? 'bg-[#1b283b] text-[#e7eef7]'
                      : 'text-[#7c8fa9] hover:text-[#d6e1f0]'
                  }`}
                >
                  {k === 'all'
                    ? `${ui.filterAll} (${records.length})`
                    : k === 'analysis'
                      ? `${ui.filterAnalyses} (${records.filter((r) => r.kind === 'analysis').length})`
                      : `${ui.filterEvaluations} (${records.filter((r) => r.kind === 'evaluation').length})`}
                </button>
              ))}
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#93a4bc] hover:text-amber-300 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {ui.clearAll}
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-amber-300">{ui.confirmClear}</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1 rounded bg-amber-500 text-[#090d14] font-semibold cursor-pointer"
                >
                  {ui.deleteLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 rounded border border-[#26364c] text-[#b5c3d6] cursor-pointer"
                >
                  {ui.cancel}
                </button>
              </div>
            )}
          </div>

          {/* 2-Column List + Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 rounded-lg bg-[#0f1622] border border-[#1e2a3c] divide-y divide-[#182334] overflow-hidden">
              {filtered.length === 0 ? (
                <p className="p-6 text-xs text-[#7c8fa9] text-center">
                  {isAr ? 'لا توجد سجلات من هذا النوع.' : 'No saved items in this filter.'}
                </p>
              ) : (
                filtered.map((rec) => {
                  const isActive = activeRecord?.id === rec.id;
                  return (
                    <div
                      key={rec.id}
                      onClick={() => setSelectedId(rec.id)}
                      className={`p-4 transition-colors cursor-pointer ${
                        isActive ? 'bg-[#142032]' : 'hover:bg-[#111a28]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 text-[11px] text-[#7c8fa9]">
                            <span
                              className={
                                rec.kind === 'analysis' ? 'text-teal-400' : 'text-amber-400'
                              }
                            >
                              {rec.kind === 'analysis' ? ui.analysisKind : ui.evaluationKind}
                            </span>
                            {rec.isDemo && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{ui.demoRecord}</span>
                              </>
                            )}
                          </div>
                          <p className="text-sm font-medium text-[#e7eef7] truncate">
                            {rec.title}
                          </p>
                          <p className="text-[11px] text-[#7c8fa9] font-mono tabular-nums">
                            {formatTimestamp(rec.createdAt, locale)}
                          </p>
                        </div>

                        <div className="text-end shrink-0">
                          {rec.kind === 'analysis' ? (
                            <p className="text-sm font-mono tabular-nums font-semibold text-teal-400">
                              {rec.result.radar.overall}
                            </p>
                          ) : (
                            <p className="text-sm font-mono tabular-nums font-semibold text-amber-300">
                              {rec.totalA.toFixed(0)} / {rec.totalB.toFixed(0)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </section>

            {/* Detail Panel */}
            <section className="lg:col-span-7 rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
              {activeRecord ? (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#182334]">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-[#7c8fa9]">
                        {activeRecord.kind === 'analysis'
                          ? ui.analysisKind
                          : ui.evaluationKind}{' '}
                        · {formatTimestamp(activeRecord.createdAt, locale)}
                        {activeRecord.isDemo ? ` · ${ui.demoRecord}` : ''}
                      </p>
                      <h2 className="text-lg font-semibold text-[#e7eef7]">
                        {activeRecord.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenRecord(activeRecord)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#26364c] text-teal-300 hover:bg-[#162030] cursor-pointer"
                      >
                        {ui.openInTool}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(activeRecord.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#26364c] text-[#93a4bc] hover:text-amber-300 hover:bg-[#162030] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {ui.deleteLabel}
                      </button>
                    </div>
                  </div>

                  {activeRecord.kind === 'analysis' ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-[#7c8fa9] block">{ui.predictedDialect}</span>
                          <span className="text-sm font-semibold text-[#e7eef7]">
                            {isAr
                              ? DIALECT_LABELS[activeRecord.result.predictedDialect].shortAr
                              : DIALECT_LABELS[activeRecord.result.predictedDialect].shortEn}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#7c8fa9] block">{ui.confidence}</span>
                          <span className="text-sm font-mono tabular-nums font-semibold text-teal-400">
                            {activeRecord.result.confidence}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[#7c8fa9] block">{ui.registerHeading}</span>
                          <span className="text-sm font-semibold text-[#e7eef7]">
                            {isAr
                              ? REGISTER_LABELS[activeRecord.result.register].ar
                              : REGISTER_LABELS[activeRecord.result.register].en}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#7c8fa9] block">{ui.overallScore}</span>
                          <span className="text-sm font-mono tabular-nums font-semibold text-amber-400">
                            {activeRecord.result.radar.overall}/100
                          </span>
                        </div>
                      </div>

                      <div className="rounded-md bg-[#0a0f18] border border-[#1a2536] p-4">
                        <p
                          dir="rtl"
                          className="arabic-prose text-sm text-[#d6e1f0] whitespace-pre-wrap"
                        >
                          {activeRecord.result.text}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-[#7c8fa9] block">{ui.targetDialect}</span>
                          <span className="text-sm font-semibold text-[#e7eef7]">
                            {isAr
                              ? TARGET_DIALECT_LABELS[activeRecord.targetDialect].ar
                              : TARGET_DIALECT_LABELS[activeRecord.targetDialect].en}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#7c8fa9] block">{activeRecord.modelAName}</span>
                          <span className="text-sm font-mono tabular-nums font-semibold text-teal-400">
                            {activeRecord.totalA.toFixed(1)}/100 (
                            {isAr
                              ? DIALECT_LABELS[activeRecord.detectedDialectA].shortAr
                              : DIALECT_LABELS[activeRecord.detectedDialectA].shortEn}
                            )
                          </span>
                        </div>
                        <div>
                          <span className="text-[#7c8fa9] block">{activeRecord.modelBName}</span>
                          <span className="text-sm font-mono tabular-nums font-semibold text-amber-400">
                            {activeRecord.totalB.toFixed(1)}/100 (
                            {isAr
                              ? DIALECT_LABELS[activeRecord.detectedDialectB].shortAr
                              : DIALECT_LABELS[activeRecord.detectedDialectB].shortEn}
                            )
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs text-[#7c8fa9]">{ui.promptLabel}</p>
                        <p
                          dir="rtl"
                          className="arabic-prose text-sm text-[#e7eef7] rounded-md bg-[#0a0f18] border border-[#1a2536] p-3"
                        >
                          {activeRecord.prompt}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-md bg-[#0a0f18] border border-[#1a2536] p-3 space-y-1">
                          <p className="text-[11px] font-semibold text-teal-300">
                            {activeRecord.modelAName}
                          </p>
                          <p dir="rtl" className="arabic-prose text-xs text-[#c3d0e2]">
                            {activeRecord.outputA || '—'}
                          </p>
                        </div>
                        <div className="rounded-md bg-[#0a0f18] border border-[#1a2536] p-3 space-y-1">
                          <p className="text-[11px] font-semibold text-amber-300">
                            {activeRecord.modelBName}
                          </p>
                          <p dir="rtl" className="arabic-prose text-xs text-[#c3d0e2]">
                            {activeRecord.outputB || '—'}
                          </p>
                        </div>
                      </div>

                      {activeRecord.notes && (
                        <p className="text-xs text-[#b5c3d6] border-t border-[#182334] pt-3 leading-relaxed">
                          <span className="font-semibold text-[#e7eef7]">{ui.notesLabel}:</span>{' '}
                          {activeRecord.notes}
                        </p>
                      )}
                    </div>
                  )}
                </>
              ) : null}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
