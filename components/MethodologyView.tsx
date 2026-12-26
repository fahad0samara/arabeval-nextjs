'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen } from 'lucide-react';
import { DIALECT_ORDER, LEXICON_ENTRIES } from '@/lib/analyzer';
import { CUE_TYPE_LABELS, DIALECT_LABELS, getUI } from '@/lib/i18n';
import { DialectId, Locale } from '@/lib/types';

export function MethodologyView({ locale }: { locale: Locale }) {
  const ui = getUI(locale);
  const isAr = locale === 'ar';
  const [dialectTab, setDialectTab] = useState<DialectId>('levantine');

  const lexiconSubset = useMemo(
    () =>
      LEXICON_ENTRIES.filter((entry) => entry.dialect === dialectTab).sort(
        (a, b) => b.weight - a.weight
      ),
    [dialectTab]
  );

  const steps = isAr
    ? [
        {
          title: '01. التطبيع وحفظ مواضع الأحرف',
          body: 'يُوحّد المحرك الهمزات (أ/إ/آ ← ا)، والتاء المربوطة، والألف المقصورة، ويزيل التشكيل والتطويل لأغراض المطابقة فقط، مع الاحتفاظ بخريطة فهارس دقيقة لإبراز الكلمة الأصلية كما وردت تماماً.',
        },
        {
          title: '02. استخراج المؤشرات متعددة المستويات',
          body: 'تُطابق العبارات متعددة الكلمات أولاً لمنع التداخل، تليها المفردات المعجمية، ثم أنماط صرفية مثل النفي المحيطي (ما...ش)، بادئة الاستمرار المغربية (كـ)، بادئة الاستمرار العراقية (داـ)، والأحرف الخاصة (گ/چ)، إضافةً إلى رصد الأحرف اللاتينية للتبديل اللغوي.',
        },
        {
          title: '03. توزيع الاحتمالات وتصنيف السجل',
          body: 'تُجمع أوزان المؤشرات مع أولوية خفيفة للفصحى في النصوص العربية وتُحوَّل إلى نسب مئوية عبر تطبيع أُسّي. يُحدَّد السجل اللغوي على طيف يمتد من الفصحى الرسمية إلى العربية المثقفة فالعامية المحكية ثم المزيج اللغوي.',
        },
        {
          title: '04. تقدير القابلية للقراءة ومخطط الجودة',
          body: 'تُحسب مقاييس طول الجملة والتنوع المعجمي (TTR) ونسبة التشكيل مباشرةً من النص. أما محاور مخطط الرادار الستة فهي مؤشرات تركيبية تقريبية مصممة للتوضيح التجريبي وليست تقييماً لغوياً نهائياً.',
        },
      ]
    : [
        {
          title: '01. Normalization with Offset Preservation',
          body: 'Before matching, the engine strips diacritics/tashkeel and tatweel while unifying hamza forms (أ/إ/آ → ا), alif maqsura, and ta marbuta. A character-offset map keeps original indices intact so highlights wrap exact surface words.',
        },
        {
          title: '02. Multi-Layer Cue Extraction',
          body: 'Long multi-word phrases claim spans first to prevent partial overlap, followed by single-token lexicon rules (pronouns, negation, question words, discourse markers), regex morphology (ما…ش circumfix negation, Moroccan كـ, Iraqi داـ, graphemes گ/چ), and Latin-token script detection.',
        },
        {
          title: '03. Probability Normalization & Register Spectrum',
          body: 'Matched cue weights accumulate per variety and pass through a power-scaled normalization to produce ranked percentages summing to 100%. Register classification maps the balance of formal, colloquial, and Latin cues across four ordered zones.',
        },
        {
          title: '04. Readability & Demo Radar Profiling',
          body: 'Sentence length, lexical diversity (type-token ratio), diacritics density, and script ratios are exact surface measurements. The six radar axes combine those features into heuristic 0–100 demo estimates for exploratory comparison.',
        },
      ];

  const limitations = isAr
    ? [
        'لا يوجد فهم دلالي أو تحقق من الحقائق: قد يمنح المحرك درجة «دقة» أو «طلاقة» مقبولة لجملة سليمة شكلياً لكنها خاطئة علمياً.',
        'التداخل بين اللهجات: تشترك اللهجات المتجاورة في مفردات كثيرة مثل «شلون» و«زين» و«مش» و«مو»، مما قد يخفض الثقة في المقاطع القصيرة.',
        'غياب التحليل النحوي العميق (Parsing): لا يتحقق المحرك من الإعراب، أو تطابق الجنس والعدد، أو السياق الساخر والتورية.',
        'التعويض الصرفي والتهجئة غير القياسية: تختلف الكتابة العامية من شخص لآخر (مثل «هلق/هلأ»، «أوي/قوي»، «بدي/ابغى»)، لذا قد تفوت بعض الصيغ النادرة.',
        'عدم استقرار النصوص القصيرة: النصوص التي تقل عن 8 كلمات غالباً لا تحتوي مؤشرات كافية للتمييز الحاسم بين اللهجات.',
      ]
    : [
        'No semantic or factual verification: a fluent-looking Arabic hallucination can still receive high surface readability or heuristic radar estimates.',
        'Cross-dialect lexical overlap: neighboring varieties share core words (e.g., مش، مو، شلون، زين، عشان), which softens confidence on mixed or borderline passages.',
        'No syntactic parsing: the rule engine does not validate full i’rab, gender/number agreement, idiom truth, or pragmatic sarcasm.',
        'Spelling variation in colloquial text: informal Arabic has no single orthography (e.g., هلق vs هلأ, دلوقتي vs دلوأتي), so unseen spellings bypass fixed rules.',
        'Short-text sensitivity: prompts under ~8 words rarely carry enough diagnostic cues, so always treat short-input predictions as tentative.',
      ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1 max-w-2xl">
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#e7eef7] [text-wrap:balance]">
          {ui.methodTitle}
        </h1>
        <p className="text-sm text-[#93a4bc] leading-relaxed">
          {ui.methodSubtitle}
        </p>
      </div>

      {/* Pipeline Steps */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((s) => (
          <div
            key={s.title}
            className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-2"
          >
            <h2 className="text-sm font-semibold text-[#e7eef7]">{s.title}</h2>
            <p className="text-xs text-[#a8b7cc] leading-relaxed">{s.body}</p>
          </div>
        ))}
      </section>

      {/* Honest Limitations */}
      <section className="rounded-lg bg-[#0f1622] border border-amber-500/30 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <h2 className="text-sm font-semibold text-amber-200">
            {isAr ? 'حدود التحليل المحلي الصريحة' : 'Explicit limitations of local heuristics'}
          </h2>
        </div>
        <ul className="space-y-2 text-xs text-[#c3d0e2] leading-relaxed list-disc ps-5">
          {limitations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Interactive Cue Lexicon Explorer */}
      <section className="rounded-lg bg-[#0f1622] border border-[#1e2a3c] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal-400 shrink-0" />
            <h2 className="text-sm font-semibold text-[#e7eef7]">
              {ui.cueExplorerTitle}
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#7c8fa9]">
            {LEXICON_ENTRIES.length} {isAr ? 'مدخل معجمي' : 'lexicon rules'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DIALECT_ORDER.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDialectTab(d)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                dialectTab === d
                  ? 'bg-teal-500/18 border-teal-400/60 text-teal-200'
                  : 'bg-[#141d2c] border-[#223045] text-[#93a4bc] hover:text-[#e7eef7]'
              }`}
            >
              {isAr ? DIALECT_LABELS[d].shortAr : DIALECT_LABELS[d].shortEn}
            </button>
          ))}
        </div>

        <div className="max-h-80 overflow-y-auto border border-[#1a2536] rounded-md">
          <table className="w-full text-xs">
            <thead className="bg-[#0b111b] text-[#7c8fa9] sticky top-0">
              <tr>
                <th className="text-start font-medium px-3 py-2.5">{isAr ? 'المؤشر' : 'Marker'}</th>
                <th className="text-start font-medium px-3 py-2.5">{isAr ? 'النوع' : 'Type'}</th>
                <th className="text-start font-medium px-3 py-2.5">{isAr ? 'التفسير' : 'Rationale'}</th>
                <th className="text-end font-medium px-3 py-2.5">{isAr ? 'الوزن' : 'Weight'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#162030]">
              {lexiconSubset.map((entry) => (
                <tr key={`${entry.dialect}-${entry.term}`} className="hover:bg-[#131d2c]">
                  <td dir="rtl" className="px-3 py-2 font-medium text-[#e7eef7] arabic-prose text-start whitespace-nowrap">
                    {entry.term}
                  </td>
                  <td className="px-3 py-2 text-[#93a4bc] whitespace-nowrap">
                    {isAr ? CUE_TYPE_LABELS[entry.type].ar : CUE_TYPE_LABELS[entry.type].en}
                  </td>
                  <td className="px-3 py-2 text-[#b5c3d6]">
                    {isAr ? entry.explanationAr : entry.explanationEn}
                  </td>
                  <td className="px-3 py-2 text-end font-mono tabular-nums text-amber-300 whitespace-nowrap">
                    {entry.weight.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
