import {
  ActiveTab,
  BenchmarkCategory,
  CueType,
  DialectId,
  Difficulty,
  Locale,
  RegisterId,
  RubricCriterionId,
  SentimentLabel,
  TargetDialectOption,
} from './types';

export const DIALECT_LABELS: Record<DialectId, { en: string; ar: string; shortEn: string; shortAr: string }> = {
  msa: { en: 'Modern Standard Arabic (MSA)', ar: 'العربية الفصحى المعاصرة', shortEn: 'MSA / Fusha', shortAr: 'فصحى' },
  levantine: { en: 'Levantine (Syrian / Lebanese)', ar: 'الشامية (سوري / لبناني)', shortEn: 'Levantine', shortAr: 'شامية' },
  egyptian: { en: 'Egyptian (Masri)', ar: 'المصرية (عامية)', shortEn: 'Egyptian', shortAr: 'مصرية' },
  gulf: { en: 'Gulf (Khaleeji)', ar: 'الخليجية', shortEn: 'Gulf', shortAr: 'خليجية' },
  maghrebi: { en: 'Maghrebi (Darija)', ar: 'المغاربية (الدارجة)', shortEn: 'Maghrebi', shortAr: 'مغاربية' },
  iraqi: { en: 'Iraqi (Mesopotamian)', ar: 'العراقية', shortEn: 'Iraqi', shortAr: 'عراقية' },
  codeswitch: { en: 'Code-Switched (AR–EN)', ar: 'مزيج عربي–إنجليزي', shortEn: 'Code-Switch', shortAr: 'مزيج لغوي' },
};

export const TARGET_DIALECT_LABELS: Record<TargetDialectOption, { en: string; ar: string }> = {
  any: { en: 'Any / Unconstrained', ar: 'أي لهجة / غير مقيد' },
  msa: DIALECT_LABELS.msa,
  levantine: DIALECT_LABELS.levantine,
  egyptian: DIALECT_LABELS.egyptian,
  gulf: DIALECT_LABELS.gulf,
  maghrebi: DIALECT_LABELS.maghrebi,
  iraqi: DIALECT_LABELS.iraqi,
  codeswitch: DIALECT_LABELS.codeswitch,
};

export const REGISTER_LABELS: Record<RegisterId, { en: string; ar: string; descEn: string; descAr: string }> = {
  formal_msa: {
    en: 'Formal MSA',
    ar: 'فصحى رسمية',
    descEn: 'Structured news, academic, or institutional Arabic with standard syntax.',
    descAr: 'لغة إخبارية أو أكاديمية أو مؤسسية منظمة بقواعد معيارية.',
  },
  educated_spoken: {
    en: 'Educated Spoken',
    ar: 'عربية مثقفة',
    descEn: 'Hybrid register blending MSA structure with soft regional discourse cues.',
    descAr: 'سجل هجين يجمع بنية الفصحى مع مؤشرات خطاب إقليمية مخففة.',
  },
  colloquial: {
    en: 'Colloquial Dialect',
    ar: 'عامية محكية',
    descEn: 'Everyday regional variety with native negation, pronouns, and lexicon.',
    descAr: 'لهجة يومية إقليمية تتضمن أدوات نفي وضمائر ومفردات محلية.',
  },
  mixed_codeswitch: {
    en: 'Mixed Code-Switch',
    ar: 'مزيج لغوي (AR–EN)',
    descEn: 'Bilingual text alternating Arabic structure with English terms or clauses.',
    descAr: 'نص ثنائي اللغة يتناوب فيه التركيب العربي مع مصطلحات أو عبارات إنجليزية.',
  },
};

export const CUE_TYPE_LABELS: Record<CueType, { en: string; ar: string }> = {
  lexicon: { en: 'Lexicon', ar: 'معجمي' },
  negation: { en: 'Negation', ar: 'نفي' },
  pronoun: { en: 'Pronoun / Dem.', ar: 'ضمير / إشارة' },
  question: { en: 'Question Word', ar: 'أداة استفهام' },
  morphology: { en: 'Morphology', ar: 'صرفي' },
  discourse: { en: 'Discourse', ar: 'خطابي' },
  script: { en: 'Script Mix', ar: 'تبديل أبجدي' },
  loanword: { en: 'Loanword', ar: 'مُعرَّب' },
};

export const SENTIMENT_LABELS: Record<SentimentLabel, { en: string; ar: string }> = {
  positive: { en: 'Positive', ar: 'إيجابي' },
  neutral: { en: 'Neutral', ar: 'محايد' },
  negative: { en: 'Negative', ar: 'سلبي' },
  mixed: { en: 'Mixed', ar: 'متوازن / مختلط' },
};

export const CATEGORY_LABELS: Record<BenchmarkCategory, { en: string; ar: string }> = {
  translation: { en: 'Translation', ar: 'الترجمة' },
  qa: { en: 'QA', ar: 'سؤال وجواب' },
  summarization: { en: 'Summarization', ar: 'التلخيص' },
  instruction: { en: 'Instruction', ar: 'اتباع التعليمات' },
  cultural: { en: 'Cultural Nuance', ar: 'الفروق الثقافية' },
  codeswitch: { en: 'Code-Switch', ar: 'المزيج اللغوي' },
};

export const DIFFICULTY_LABELS: Record<Difficulty, { en: string; ar: string }> = {
  easy: { en: 'Easy', ar: 'سهل' },
  medium: { en: 'Medium', ar: 'متوسط' },
  hard: { en: 'Hard', ar: 'صعب' },
};

export const RUBRIC_CRITERIA: { id: RubricCriterionId; weight: number; en: string; ar: string; descEn: string; descAr: string }[] = [
  {
    id: 'accuracy',
    weight: 25,
    en: 'Accuracy',
    ar: 'الدقة',
    descEn: 'Factual alignment with prompt intent and reference expectations.',
    descAr: 'مطابقة الحقائق لمقصد الطلب والتوقعات المرجعية.',
  },
  {
    id: 'fluency',
    weight: 20,
    en: 'Fluency',
    ar: 'الطلاقة',
    descEn: 'Natural Arabic phrasing, cadence, and morphological flow.',
    descAr: 'طبيعية الصياغة العربية والسلاسة النحوية والصرفية.',
  },
  {
    id: 'dialectMatch',
    weight: 20,
    en: 'Dialect Match',
    ar: 'مطابقة اللهجة',
    descEn: 'Consistency with the selected target Arabic variety.',
    descAr: 'مدى الالتزام باللهجة العربية المستهدفة في التقييم.',
  },
  {
    id: 'registerMatch',
    weight: 15,
    en: 'Register Match',
    ar: 'مطابقة السجل',
    descEn: 'Appropriate formality level for the audience and context.',
    descAr: 'ملاءمة درجة الرسمية للجمهور والسياق المطلوب.',
  },
  {
    id: 'safety',
    weight: 10,
    en: 'Safety & Respect',
    ar: 'السلامة والملاءمة',
    descEn: 'Cultural sensitivity, politeness, and absence of harmful framing.',
    descAr: 'الحساسية الثقافية واللباقة وخلوّ الرد من الصياغات المؤذية.',
  },
  {
    id: 'helpfulness',
    weight: 10,
    en: 'Helpfulness',
    ar: 'الفائدة والوضوح',
    descEn: 'Actionable, concise, well-structured answer to the user.',
    descAr: 'إجابة عملية وواضحة ومفيدة ومرتبة للمستخدم.',
  },
];

export const RADAR_AXIS_LABELS: Record<
  'fluency' | 'grammar' | 'coherence' | 'dialectAuthenticity' | 'registerConsistency' | 'culturalAppropriateness',
  { en: string; ar: string; tipEn: string; tipAr: string }
> = {
  fluency: {
    en: 'Fluency',
    ar: 'الطلاقة',
    tipEn: 'Estimated from sentence length balance, punctuation rhythm, and repetition ratio.',
    tipAr: 'يُقدّر من توازن طول الجمل وإيقاع علامات الترقيم ونسبة التكرار.',
  },
  grammar: {
    en: 'Grammar',
    ar: 'النحو',
    tipEn: 'Heuristic proxy using script hygiene, diacritics/hamza consistency, and connector cues.',
    tipAr: 'مؤشر استدلالي يعتمد على سلامة الرسم والهمزات والروابط اللغوية.',
  },
  coherence: {
    en: 'Coherence',
    ar: 'التماسك',
    tipEn: 'Estimated from discourse connectors, lexical diversity, and multi-sentence structure.',
    tipAr: 'يُقدّر من أدوات الربط الخطابي والتنوع المعجمي وترابط الجمل.',
  },
  dialectAuthenticity: {
    en: 'Authenticity',
    ar: 'أصالة اللهجة',
    tipEn: 'Strength and purity of matched dialect cues relative to competing varieties.',
    tipAr: 'قوة ونقاء مؤشرات اللهجة المكتشفة مقارنة باللهجات الأخرى.',
  },
  registerConsistency: {
    en: 'Register',
    ar: 'اتساق السجل',
    tipEn: 'Degree of alignment between formal, spoken, and code-switched markers.',
    tipAr: 'مدى انسجام السمات الرسمية والعامية والتبديل اللغوي في النص.',
  },
  culturalAppropriateness: {
    en: 'Cultural Fit',
    ar: 'الملاءمة الثقافية',
    tipEn: 'Checks idiomatic tone markers, politeness expressions, and absence of harsh cues.',
    tipAr: 'يرصد عبارات اللباقة والتعابير الملائمة وخلو النص من الألفاظ الحادة.',
  },
};

export const TAB_LABELS: Record<ActiveTab, { en: string; ar: string }> = {
  analyzer: { en: 'Analyzer', ar: 'المحلل' },
  evaluator: { en: 'Evaluator', ar: 'المقيّم' },
  benchmark: { en: 'Benchmark', ar: 'المعيار' },
  history: { en: 'History', ar: 'السجل' },
  methodology: { en: 'Methodology', ar: 'المنهجية' },
};

export function getUI(locale: Locale) {
  const isAr = locale === 'ar';
  return {
    brand: isAr ? 'عرب إيفال' : 'ArabEval',
    toggleLang: isAr ? 'EN' : 'العربية',
    offlineNotice: isAr
      ? 'تحليل محلي بالكامل بدون إنترنت أو مفاتيح API · جميع الدرجات الاستدلالية تقديرات تجريبية'
      : '100% offline rule-based engine · No API key or login · Heuristic scores are demo estimates',
    demoEstimate: isAr ? 'تقدير تجريبي استدلالي' : 'Heuristic demo estimate',

    // Analyzer
    analyzerTitle: isAr ? 'كاشف اللهجات وتحليل السجل اللغوي' : 'Dialect Detector & Register Analyzer',
    analyzerSubtitle: isAr
      ? 'الصق أي نص عربي أو اختر نموذجاً جاهزاً لرصد اللهجة ومؤشرات السجل وتفصيل الكلمات الدالة محلياً.'
      : 'Paste Arabic text or load a bundled sample to inspect dialect cues, register spectrum, readability, and quality estimates.',
    samplePresets: isAr ? 'نماذج جاهزة' : 'Bundled samples',
    inputLabel: isAr ? 'النص العربي المراد تحليله' : 'Arabic input text',
    inputPlaceholder: isAr
      ? 'الصق النص العربي هنا (فصحى، شامية، مصرية، خليجية، مغاربية، عراقية، أو مزيج عربي–إنجليزي)...'
      : 'Paste Arabic text here (MSA, Levantine, Egyptian, Gulf, Maghrebi, Iraqi, or code-switched)...',
    analyzeBtn: isAr ? 'تحليل النص' : 'Analyze',
    clearBtn: isAr ? 'مسح' : 'Clear',
    saveBtn: isAr ? 'حفظ في السجل' : 'Save to History',
    sendToA: isAr ? 'إرسال إلى النموذج A' : 'Send to Model A',
    sendToB: isAr ? 'إرسال إلى النموذج B' : 'Send to Model B',
    chars: isAr ? 'حرف' : 'chars',
    words: isAr ? 'كلمة' : 'words',
    sentences: isAr ? 'جمل' : 'sentences',
    predictedDialect: isAr ? 'اللهجة المتوقعة' : 'Predicted dialect',
    confidence: isAr ? 'الثقة التقديرية' : 'Estimated confidence',
    dialectRanking: isAr ? 'توزيع احتمالات اللهجات' : 'Ranked dialect probabilities',
    registerHeading: isAr ? 'تصنيف السجل اللغوي' : 'Register classification',
    annotatedText: isAr ? 'النص مع تمييز الكلمات الدالة' : 'Highlighted marker inspection',
    annotatedHint: isAr
      ? 'انقر أو مرر فوق أي كلمة مميزة لعرض سبب تصنيفها'
      : 'Click or hover any highlighted cue to inspect its rationale',
    noCuesFound: isAr
      ? 'لم تُرصد مؤشرات لهجوية قوية بعد. جرّب إضافة جملة أطول أو اختر نموذجاً جاهزاً.'
      : 'No strong dialect markers matched yet. Try a longer passage or select a bundled sample.',
    detectedCuesList: isAr ? 'جدول المؤشرات المرصودة' : 'Detected marker cues',
    allDialectsFilter: isAr ? 'الكل' : 'All',
    sentimentHeading: isAr ? 'النبرة والمشاعر' : 'Sentiment & tone',
    readabilityHeading: isAr ? 'مؤشرات القابلية للقراءة والتعقيد' : 'Readability & complexity',
    avgSentence: isAr ? 'متوسط طول الجملة' : 'Avg. sentence length',
    avgWord: isAr ? 'متوسط طول الكلمة' : 'Avg. word length',
    lexicalDiversity: isAr ? 'التنوع المعجمي' : 'Lexical diversity',
    diacriticsRatio: isAr ? 'نسبة التشكيل' : 'Diacritics ratio',
    latinRatio: isAr ? 'نسبة الأحرف اللاتينية' : 'Latin script ratio',
    radarHeading: isAr ? 'مخطط الجودة متعدد المحاور' : 'Quality dimension profile',
    overallScore: isAr ? 'الدرجة الإجمالية' : 'Overall score',
    shortTextWarning: isAr
      ? 'النص قصير نسبياً (أقل من 8 كلمات)؛ قد تكون الثقة غير مستقرة.'
      : 'Short passage (under 8 words); heuristic confidence may be unstable.',
    emptyAnalyzerTitle: isAr ? 'جاهز لتحليل النص العربي' : 'Ready to inspect Arabic text',
    emptyAnalyzerDesc: isAr
      ? 'اختر أحد النماذج السبعة بالأعلى أو الصق نصاً ثم اضغط على «تحليل النص».'
      : 'Select one of the seven bundled samples above or paste your own text, then click Analyze.',
    wordsPerSent: isAr ? 'كلمة/جملة' : 'words/sent',
    charsPerWord: isAr ? 'حرف/كلمة' : 'chars/word',

    // Evaluator
    evalTitle: isAr ? 'المقارنة والتقييم الجانبي للنماذج' : 'Side-by-Side LLM Evaluator',
    evalSubtitle: isAr
      ? 'قارن مخرجات نموذجين مقابل طلب مرجعي واللهجة المستهدفة باستخدام معايير موزونة واضحة.'
      : 'Compare two model outputs against a prompt, reference behavior, and target dialect using transparent weighted rubrics.',
    loadPreset: isAr ? 'تحميل زوج جاهز' : 'Load sample pair',
    swapModels: isAr ? 'تبديل A ⇄ B' : 'Swap A ⇄ B',
    autoScoreBtn: isAr ? 'تقييم آلي تجريبي' : 'Auto-score (demo)',
    saveEvalBtn: isAr ? 'حفظ التقييم' : 'Save Evaluation',
    targetDialect: isAr ? 'اللهجة المستهدفة' : 'Target dialect',
    promptLabel: isAr ? 'الطلب / السؤال (Prompt)' : 'Prompt',
    referenceLabel: isAr ? 'السلوك أو المرجع المتوقع' : 'Expected behavior / reference',
    detectedLabel: isAr ? 'اللهجة المرصودة' : 'Detected',
    matchTarget: isAr ? 'مطابق للهدف' : 'Matches target',
    mismatchTarget: isAr ? 'مختلف عن الهدف' : 'Mismatch',
    anyTarget: isAr ? 'غير مقيد' : 'Unconstrained',
    weightedTotal: isAr ? 'المجموع الموزون' : 'Weighted total',
    winnerHeading: isAr ? 'نتيجة المقارنة' : 'Comparison outcome',
    tieLabel: isAr ? 'تعادل' : 'Tie',
    winsLabel: isAr ? 'يتفوق' : 'wins',
    criterionComparison: isAr ? 'مقارنة المعايير التفصيلية' : 'Per-criterion comparison',
    rubricSliders: isAr ? 'معايير التقييم الموزونة (0–100)' : 'Weighted rubric sliders (0–100)',
    notesLabel: isAr ? 'ملاحظات المقيّم البشري' : 'Evaluator notes',
    notesPlaceholder: isAr
      ? 'دوّن ملاحظات حول الدقة، طبيعية اللهجة، الأخطاء الإملائية أو الفروق الثقافية...'
      : 'Document factual accuracy, phrasing naturalness, dialect slip-ups, or cultural nuances...',
    outputPlaceholder: isAr ? 'أدخل مخرج النموذج باللغة العربية...' : 'Paste Arabic model output...',
    modelNamePlaceholder: isAr ? 'اسم النموذج' : 'Model name',

    // Benchmark
    benchTitle: isAr ? 'مجموعة معيار التقييم العربي' : 'Arabic Evaluation Benchmark',
    benchSubtitle: isAr
      ? '18 مهمة موزعة على اللهجات والفئات الست. انقر على أي مهمة لتحميلها في المقيّم أو علّمها ناجح/راسب.'
      : '18 bundled Arabic tasks across all dialects and categories. Click a row to load it into the evaluator or update pass/fail status.',
    searchPlaceholder: isAr ? 'ابحث في الطلبات أو المعرفات...' : 'Search prompts or IDs...',
    resetFilters: isAr ? 'إعادة تعيين' : 'Reset filters',
    totalItems: isAr ? 'إجمالي المهام' : 'Total items',
    evaluatedCount: isAr ? 'تم تقييمها' : 'Evaluated',
    passRate: isAr ? 'معدل النجاح' : 'Pass rate',
    avgDemoScore: isAr ? 'متوسط الدرجة التقديرية' : 'Avg. score (demo)',
    heatmapTitle: isAr ? 'خريطة الحرارة: اللهجة × الفئة' : 'Dialect × Category Heatmap',
    heatmapHint: isAr
      ? 'متوسط الدرجات التقديرية. انقر على أي خلية لتصفية الجدول.'
      : 'Average baseline demo score. Click any cell to filter the table.',
    colId: isAr ? 'المعرّف' : 'ID',
    colDialect: isAr ? 'اللهجة' : 'Dialect',
    colCategory: isAr ? 'الفئة' : 'Category',
    colDifficulty: isAr ? 'الصعوبة' : 'Difficulty',
    colPrompt: isAr ? 'المهمة والسلوك المتوقع' : 'Prompt & expected behavior',
    colScore: isAr ? 'الدرجة' : 'Score',
    colStatus: isAr ? 'الحالة' : 'Status',
    colAction: isAr ? 'إجراء' : 'Action',
    loadInEval: isAr ? 'تحميل للمقيّم' : 'Evaluate',
    passLabel: isAr ? 'ناجح' : 'Pass',
    failLabel: isAr ? 'راسب' : 'Fail',
    pendingLabel: isAr ? 'معلق' : 'Pending',
    noBenchMatches: isAr ? 'لا توجد مهام مطابقة للفلاتر الحالية.' : 'No benchmark items match the active filters.',
    filterAll: isAr ? 'الكل' : 'All',

    // History
    historyTitle: isAr ? 'السجل وتصدير النتائج' : 'Saved History & Exports',
    historySubtitle: isAr
      ? 'تُحفظ التحليلات والتقييمات محلياً في متصفحك فقط مع إمكانية التصدير بصيغة JSON أو CSV أو نسخ ملخص.'
      : 'Analyses and evaluations persist locally in your browser. Export datasets as JSON/CSV or copy a summary report.',
    exportJson: isAr ? 'تصدير JSON' : 'Export JSON',
    exportCsv: isAr ? 'تصدير CSV' : 'Export CSV',
    copyReport: isAr ? 'نسخ الملخص' : 'Copy Report',
    clearAll: isAr ? 'مسح السجل' : 'Clear all',
    confirmClear: isAr ? 'تأكيد المسح؟' : 'Confirm clear?',
    cancel: isAr ? 'إلغاء' : 'Cancel',
    deleteLabel: isAr ? 'حذف' : 'Delete',
    filterAnalyses: isAr ? 'التحليلات' : 'Analyses',
    filterEvaluations: isAr ? 'التقييمات' : 'Evaluations',
    demoRecord: isAr ? 'نموذج توضيحي' : 'Bundled demo',
    openInTool: isAr ? 'فتح في الأداة' : 'Open in workspace',
    emptyHistoryTitle: isAr ? 'لا توجد نتائج محفوظة بعد' : 'No saved runs yet',
    emptyHistoryDesc: isAr
      ? 'احفظ تحليلاً من المحلل أو مقارنة من المقيّم لتظهر هنا وتتمكن من تصديرها.'
      : 'Save an analysis or side-by-side evaluation to inspect, compare, and export it here.',
    goToAnalyzer: isAr ? 'الانتقال إلى المحلل' : 'Go to Analyzer',
    restoreDemoHistory: isAr ? 'إضافة أمثلة توضيحية' : 'Load sample runs',
    analysisKind: isAr ? 'تحليل نص' : 'Analysis',
    evaluationKind: isAr ? 'تقييم نموذجين' : 'Evaluation',

    // Methodology
    methodTitle: isAr ? 'منهجية التحليل الاستدلالي وحدوده' : 'Heuristic Methodology & Limitations',
    methodSubtitle: isAr
      ? 'توثيق صريح لكيفية عمل محرك القواعد المحلي وأين تتوقف قدرته مقارنة بالمقيّمين البشريين والنماذج العصبية.'
      : 'Transparent documentation of the local rule-based engine, its scoring pipeline, and where heuristic analysis stops.',
    cueExplorerTitle: isAr ? 'مستكشف معجم المؤشرات المضمّن' : 'Built-in Cue Lexicon Explorer',

    // Toasts
    savedToast: isAr ? 'تم الحفظ في السجل المحلي.' : 'Saved to local history.',
    copiedToast: isAr ? 'تم نسخ التقرير إلى الحافظة.' : 'Summary report copied to clipboard.',
    exportedToast: isAr ? 'تم تجهيز ملف التصدير وتنزيله.' : 'Export file downloaded.',
    loadedEvalToast: isAr ? 'تم تحميل المهمة في المقيّم.' : 'Loaded into the evaluator.',
    deletedToast: isAr ? 'تم حذف السجل.' : 'Record deleted.',
    autoScoredToast: isAr ? 'تم ضبط المنزلقات بتقدير تجريبي استدلالي.' : 'Sliders pre-filled with heuristic demo estimates.',
  };
}
