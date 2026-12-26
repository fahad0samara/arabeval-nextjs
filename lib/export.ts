import { DIALECT_LABELS, REGISTER_LABELS } from './i18n';
import { HistoryRecord } from './types';

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportHistoryAsJson(records: HistoryRecord[]) {
  const payload = {
    exportedAt: new Date().toISOString(),
    source: 'ArabEval (offline heuristic demo estimates)',
    count: records.length,
    records,
  };
  triggerFileDownload(
    JSON.stringify(payload, null, 2),
    `arabeval-results-${new Date().toISOString().slice(0, 10)}.json`,
    'application/json;charset=utf-8'
  );
}

export function exportHistoryAsCsv(records: HistoryRecord[]) {
  const headers = [
    'id',
    'kind',
    'title',
    'createdAt',
    'predictedOrTargetDialect',
    'confidenceOrWinner',
    'registerOrModelA',
    'overallOrScoreA',
    'modelB',
    'scoreB',
    'notesOrSnippet',
  ];

  const rows = records.map((rec) => {
    if (rec.kind === 'analysis') {
      return [
        rec.id,
        rec.kind,
        rec.title,
        rec.createdAt,
        rec.result.predictedDialect,
        `${rec.result.confidence}%`,
        rec.result.register,
        rec.result.radar.overall,
        '',
        '',
        rec.result.text.slice(0, 140),
      ].map(escapeCsvCell).join(',');
    }
    return [
      rec.id,
      rec.kind,
      rec.title,
      rec.createdAt,
      rec.targetDialect,
      rec.winner === 'tie' ? 'Tie' : rec.winner === 'A' ? rec.modelAName : rec.modelBName,
      rec.modelAName,
      rec.totalA,
      rec.modelBName,
      rec.totalB,
      rec.notes || rec.prompt.slice(0, 140),
    ].map(escapeCsvCell).join(',');
  });

  // UTF-8 BOM ensures Arabic renders properly in Excel/Sheets
  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
  triggerFileDownload(
    csvContent,
    `arabeval-results-${new Date().toISOString().slice(0, 10)}.csv`,
    'text/csv;charset=utf-8'
  );
}

export function buildSummaryReport(records: HistoryRecord[]): string {
  const lines: string[] = [
    'ArabEval — Offline Arabic LLM Evaluation Summary',
    `Generated: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    'Note: Heuristic scores are local rule-based demo estimates.',
    `Total saved runs: ${records.length}`,
    '',
  ];

  for (const rec of records) {
    if (rec.kind === 'analysis') {
      lines.push(
        `[Analysis] ${rec.title} (${rec.createdAt.slice(0, 10)})`,
        `  Dialect: ${DIALECT_LABELS[rec.result.predictedDialect].en} (${rec.result.confidence}% est.)`,
        `  Register: ${REGISTER_LABELS[rec.result.register].en} | Overall: ${rec.result.radar.overall}/100 | Cues: ${rec.result.cues.length}`,
        `  Excerpt: ${rec.result.text.slice(0, 120)}${rec.result.text.length > 120 ? '...' : ''}`,
        ''
      );
    } else {
      const winnerName =
        rec.winner === 'tie' ? 'Tie' : rec.winner === 'A' ? rec.modelAName : rec.modelBName;
      lines.push(
        `[Evaluation] ${rec.title} (${rec.createdAt.slice(0, 10)})`,
        `  Target: ${rec.targetDialect} | Winner: ${winnerName}`,
        `  ${rec.modelAName}: ${rec.totalA}/100 (${DIALECT_LABELS[rec.detectedDialectA].shortEn}) vs ${rec.modelBName}: ${rec.totalB}/100 (${DIALECT_LABELS[rec.detectedDialectB].shortEn})`,
        rec.notes ? `  Notes: ${rec.notes}` : '  Notes: —',
        ''
      );
    }
  }

  return lines.join('\n').trim();
}
