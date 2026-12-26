import {
  AnalysisResult,
  CueType,
  DialectCue,
  DialectId,
  DialectProbability,
  RadarScores,
  RegisterId,
  RubricScores,
  SentimentLabel,
  TargetDialectOption,
} from './types';

export interface LexiconEntry {
  term: string;
  dialect: DialectId;
  type: CueType;
  weight: number;
  explanationEn: string;
  explanationAr: string;
}

export const DIALECT_ORDER: DialectId[] = [
  'msa',
  'levantine',
  'egyptian',
  'gulf',
  'maghrebi',
  'iraqi',
  'codeswitch',
];

// Normalize Arabic for resilient heuristic matching (keeps exact indices via separate mapper)
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // strip tashkeel + tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .toLowerCase();
}

const ARABIC_DIACRITICS_RE = /[\u064B-\u065F\u0670]/g;
const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;
const LATIN_WORD_RE = /^[A-Za-z][A-Za-z0-9+'#._/-]*$/;

function cue(
  term: string,
  dialect: DialectId,
  type: CueType,
  weight: number,
  explanationEn: string,
  explanationAr: string
): LexiconEntry {
  return { term, dialect, type, weight, explanationEn, explanationAr };
}

export const LEXICON_ENTRIES: LexiconEntry[] = [
  // ── Modern Standard Arabic (MSA / Fusha) ──
  cue('حيث ان', 'msa', 'discourse', 3.4, 'Formal MSA explanatory connector ("whereas / since").', 'رابط تفسيري رسمي شائع في الفصحى المعاصرة.'),
  cue('علاوه علي', 'msa', 'discourse', 3.8, 'Formal MSA additive transition ("in addition to").', 'رابط إضافي رسمي خاص بالفصحى المكتوبة.'),
  cue('من خلال', 'msa', 'discourse', 2.4, 'Standard institutional phrasing ("through / via").', 'تركيب حرفي معياري شائع في النصوص الرسمية.'),
  cue('بناء علي', 'msa', 'discourse', 3.2, 'Formal MSA inferential opener ("based on").', 'تعبير استنتاجي معياري في الفصحى.'),
  cue('فيما يتعلق', 'msa', 'discourse', 3.5, 'Formal MSA topical frame ("regarding").', 'صياغة رسمية لتقديم موضوع جديد في الفصحى.'),
  cue('لذلك', 'msa', 'discourse', 2.2, 'Standard causal connector ("therefore").', 'رابط سببي فصيح يدل على تماسك الحجة.'),
  cue('بالتالي', 'msa', 'discourse', 2.8, 'Formal MSA logical consequence marker.', 'أداة استنتاج رسمية تدل على سجل أكاديمي أو إخباري.'),
  cue('ينبغي', 'msa', 'lexicon', 3.4, 'Formal deontic verb ("ought to / should").', 'فعل دال على الوجوب يستخدم في الفصحى الرسمية.'),
  cue('يتطلب', 'msa', 'lexicon', 2.7, 'Formal analytical verb ("requires").', 'فعل تحليلي معياري في الخطاب المؤسسي.'),
  cue('يعد', 'msa', 'lexicon', 2.8, 'Formal passive copula ("is considered").', 'صيغة مبني للمجهول مميزة للفصحى الإخبارية.'),
  cue('وفقا', 'msa', 'discourse', 3.3, 'Formal adverbial citation ("according to").', 'ظرف استشهاد رسمي شائع في التقارير الفصيحة.'),
  cue('سوف', 'msa', 'morphology', 3.1, 'Unambiguous MSA future particle ("will").', 'أداة تسويف للمستقبل خاصة بالفصحى المعاصرة.'),
  cue('ليس', 'msa', 'negation', 3.0, 'Standard MSA nominal negator ("is not").', 'أداة نفي فصيحة للجملة الاسمية.'),
  cue('ليست', 'msa', 'negation', 3.0, 'Feminine MSA negator ("is not").', 'أداة نفي فصيحة مؤنثة.'),
  cue('لم', 'msa', 'negation', 2.7, 'MSA past-jussive negator ("did not").', 'أداة جزم ونفي خاصة بالفصحى.'),
  cue('لن', 'msa', 'negation', 3.0, 'MSA future-subjunctive negator ("will not").', 'أداة نصب ونفي للمستقبل خاصة بالفصحى.'),
  cue('الذي', 'msa', 'pronoun', 2.4, 'Standard masculine relative pronoun.', 'اسم موصول معياري في العربية الفصحى.'),
  cue('التي', 'msa', 'pronoun', 2.4, 'Standard feminine relative pronoun.', 'اسم موصول مؤنث معياري في الفصحى.'),
  cue('الذين', 'msa', 'pronoun', 2.8, 'Standard plural relative pronoun.', 'اسم موصول للجمع في الفصحى.'),
  cue('ماذا', 'msa', 'question', 2.8, 'Formal MSA interrogative ("what").', 'أداة استفهام فصيحة.'),
  cue('لماذا', 'msa', 'question', 2.9, 'Formal MSA interrogative ("why").', 'أداة استفهام فصيحة عن السبب.'),
  cue('كيف', 'msa', 'question', 1.6, 'Standard interrogative ("how"), shared but formal in MSA syntax.', 'أداة استفهام معيارية عن الكيفية.'),
  cue('هذا', 'msa', 'pronoun', 1.4, 'MSA masculine demonstrative.', 'اسم إشارة معياري للمذكر.'),
  cue('هذه', 'msa', 'pronoun', 1.9, 'MSA feminine demonstrative.', 'اسم إشارة معياري للمؤنث.'),
  cue('تلك', 'msa', 'pronoun', 2.6, 'MSA distal feminine demonstrative ("that").', 'اسم إشارة فصيح للبعيد.'),
  cue('ذلك', 'msa', 'pronoun', 2.2, 'MSA distal masculine demonstrative ("that").', 'اسم إشارة فصيح للبعيد.'),
  cue('ايضا', 'msa', 'discourse', 2.0, 'Standard MSA additive adverb ("also").', 'ظرف إضافة فصيح.'),
  cue('يجب', 'msa', 'lexicon', 2.2, 'Formal modal verb ("must").', 'فعل وجوب معياري في الفصحى.'),
  cue('يمكن', 'msa', 'lexicon', 1.8, 'Formal possibility verb ("can / may").', 'فعل إمكان شائع في النصوص المعيارية.'),
  cue('تشير', 'msa', 'lexicon', 2.6, 'Analytical verb ("indicates / points to").', 'فعل تقريري شائع في الأبحاث والتقارير.'),
  cue('تقرير', 'msa', 'lexicon', 1.9, 'Formal noun ("report").', 'مفردة رسمية متداولة في النصوص المهنية.'),
  cue('معايير', 'msa', 'lexicon', 2.4, 'Formal noun ("standards / criteria").', 'مفردة معيارية تدل على سجل علمي أو مؤسسي.'),
  cue('النتائج', 'msa', 'lexicon', 2.1, 'Formal analytical noun ("results").', 'مفردة تحليلية فصيحة.'),
  cue('بشكل', 'msa', 'discourse', 1.6, 'Standard adverbial builder ("in a ... manner").', 'صيغة ظرفية شائعة في الفصحى الصحفية.'),
  cue('قد', 'msa', 'morphology', 1.9, 'MSA aspectual/modal particle.', 'حرف تحقيق أو تقليل مميز للفصحى.'),
  cue('ان', 'msa', 'discourse', 1.1, 'Standard subordinator ("that / indeed").', 'حرف توكيد أو ربط في الفصحى.'),

  // ── Levantine (Syrian / Lebanese / Palestinian / Jordanian) ──
  cue('يا زلمه', 'levantine', 'discourse', 4.4, 'Signature Levantine vocative ("man / dude").', 'نداء خطابي مميز جداً للهجة الشامية.'),
  cue('ما في', 'levantine', 'negation', 3.1, 'Levantine existential negation ("there is no").', 'نفي وجود شائع في اللهجة الشامية.'),
  cue('شو', 'levantine', 'question', 4.2, 'Core Levantine interrogative ("what").', 'أداة الاستفهام الأشهر في اللهجة الشامية.'),
  cue('ليش', 'levantine', 'question', 2.8, 'Levantine/Gulf/Iraqi interrogative ("why").', 'أداة استفهام بمعنى لماذا (تكثر في الشامية).'),
  cue('هلق', 'levantine', 'lexicon', 4.5, 'Distinctive Levantine temporal adverb ("now").', 'ظرف زمان شامي واضح بمعنى الآن.'),
  cue('هلا', 'levantine', 'lexicon', 3.0, 'Levantine temporal adverb ("now") or Gulf greeting.', 'تُستخدم بمعنى الآن في الشامية أو للترحيب.'),
  cue('كتير', 'levantine', 'lexicon', 4.0, 'Levantine intensifier ("very / a lot").', 'ظرف تكثير شامي مميز جداً.'),
  cue('مشان', 'levantine', 'discourse', 3.9, 'Levantine causal preposition ("in order to / because").', 'أداة تعليل شامية مميزة.'),
  cue('كرمال', 'levantine', 'discourse', 4.3, 'Strong Lebanese/Syrian preposition ("for the sake of").', 'أداة تعليل لبنانية وسورية شديدة التمييز.'),
  cue('عم', 'levantine', 'morphology', 4.4, 'Levantine progressive aspect marker ("is -ing").', 'بادئة الاستمرار الفعلية الخاصة باللهجة الشامية.'),
  cue('بدي', 'levantine', 'lexicon', 4.2, 'Levantine volitional form ("I want").', 'صيغة إرادة شامية ("أريد").'),
  cue('بدك', 'levantine', 'lexicon', 4.0, 'Levantine volitional form ("you want").', 'صيغة إرادة شامية للمخاطب.'),
  cue('بده', 'levantine', 'lexicon', 3.8, 'Levantine volitional form ("he wants").', 'صيغة إرادة شامية للغائب.'),
  cue('بدنا', 'levantine', 'lexicon', 4.1, 'Levantine volitional form ("we want").', 'صيغة إرادة شامية للمتكلمين.'),
  cue('بدهم', 'levantine', 'lexicon', 4.0, 'Levantine volitional form ("they want").', 'صيغة إرادة شامية للجمع.'),
  cue('رح', 'levantine', 'morphology', 3.5, 'Levantine future prefix/particle ("going to").', 'أداة مستقبل شائعة في الشامية.'),
  cue('هيك', 'levantine', 'lexicon', 4.1, 'Levantine manner demonstrative ("like this / so").', 'اسم إشارة للكيفية مميز للشامية.'),
  cue('هاد', 'levantine', 'pronoun', 3.4, 'Levantine masculine demonstrative ("this").', 'اسم إشارة شامي للمذكر.'),
  cue('هادا', 'levantine', 'pronoun', 3.2, 'Colloquial demonstrative ("this"), common in Levant.', 'اسم إشارة عامي للمذكر.'),
  cue('منيح', 'levantine', 'lexicon', 4.0, 'Levantine adjective ("good / well").', 'صفة شامية مميزة بمعنى جيد.'),
  cue('منيحه', 'levantine', 'lexicon', 4.0, 'Feminine Levantine adjective ("good").', 'صفة شامية مؤنثة بمعنى جيدة.'),
  cue('مناح', 'levantine', 'lexicon', 4.0, 'Plural Levantine adjective ("good").', 'صفة شامية للجمع بمعنى جيدين.'),
  cue('عنجد', 'levantine', 'discourse', 4.3, 'Levantine confirmation marker ("really / seriously").', 'تعبير تأكيد شامي مميز.'),
  cue('قديش', 'levantine', 'question', 3.9, 'Levantine quantifier question ("how much/many").', 'أداة استفهام شامية عن الكمية أو السعر.'),
  cue('ايمتي', 'levantine', 'question', 3.7, 'Levantine temporal question ("when").', 'أداة استفهام شامية عن الوقت.'),
  cue('كيفك', 'levantine', 'discourse', 2.8, 'Levantine everyday greeting ("how are you").', 'تحية يومية مألوفة في الشامية.'),
  cue('مبارح', 'levantine', 'lexicon', 3.3, 'Levantine temporal noun ("yesterday").', 'ظرف زمان شامي بمعنى أمس.'),
  cue('هون', 'levantine', 'lexicon', 3.7, 'Levantine locative adverb ("here").', 'ظرف مكان شامي بمعنى هنا.'),
  cue('هنيك', 'levantine', 'lexicon', 3.9, 'Levantine locative adverb ("there").', 'ظرف مكان شامي بمعنى هناك.'),
  cue('فيك', 'levantine', 'lexicon', 3.3, 'Levantine ability form ("you can").', 'تعبير استطاعة شامي.'),
  cue('فينا', 'levantine', 'lexicon', 3.5, 'Levantine ability form ("we can").', 'تعبير استطاعة شامي للمتكلمين.'),
  cue('حدا', 'levantine', 'pronoun', 3.0, 'Levantine indefinite pronoun ("someone/anyone").', 'ضمير غير محدد شائع في الشامية.'),
  cue('شغله', 'levantine', 'lexicon', 2.8, 'Levantine noun ("matter / thing").', 'مفردة عامية شامية بمعنى أمر أو شيء.'),
  cue('زابط', 'levantine', 'lexicon', 3.6, 'Levantine slang ("working / turning out well").', 'لفظ شامي بمعنى ناجح أو ملائم.'),
  cue('اكتر', 'levantine', 'lexicon', 2.8, 'Levantine comparative spelling ("more").', 'رسم عامي شامي لكلمة أكثر.'),
  cue('مو', 'levantine', 'negation', 2.1, 'Non-verbal negator ("not"), shared across Levant/Gulf/Iraq.', 'أداة نفي عامية مشتركة بين الشامية والخليجية والعراقية.'),
  cue('تبع', 'levantine', 'pronoun', 2.6, 'Genitive exponent ("belonging to"), Levant/Egyptian.', 'أداة إضافة عامية شائعة.'),
  cue('تبعي', 'levantine', 'pronoun', 3.1, 'Possessive marker ("mine").', 'أداة ملكية شامية ومصرية.'),
  cue('لهيك', 'levantine', 'discourse', 4.0, 'Levantine causal linker ("that is why").', 'رابط سببي شامي بمعنى لذلك.'),
  cue('ولك', 'levantine', 'discourse', 3.8, 'Colloquial Levantine interjection.', 'نداء تعجبي شامي.'),
  cue('يخليك', 'levantine', 'discourse', 3.2, 'Warm Levantine politeness phrase.', 'عبارة مجاملة ولطف شامية.'),

  // ── Egyptian (Masri) ──
  cue('زي ما', 'egyptian', 'discourse', 3.5, 'Egyptian comparative connector ("just like").', 'تركيب تشبيه مصري مألوف.'),
  cue('قد ايه', 'egyptian', 'question', 4.0, 'Egyptian quantifier question ("how much").', 'أداة استفهام مصرية عن المقدار.'),
  cue('يا باشا', 'egyptian', 'discourse', 4.2, 'Distinctive Egyptian polite address.', 'لقب خطاب يومي مصري مميز.'),
  cue('يا عم', 'egyptian', 'discourse', 3.8, 'Colloquial Egyptian vocative.', 'نداء مصري عامي شائع.'),
  cue('ازاي', 'egyptian', 'question', 4.5, 'Signature Egyptian interrogative ("how").', 'أداة الاستفهام المصرية المميزة بمعنى كيف.'),
  cue('ايه', 'egyptian', 'question', 3.5, 'Core Egyptian interrogative ("what").', 'أداة استفهام مصرية بمعنى ما/ماذا.'),
  cue('ليه', 'egyptian', 'question', 3.4, 'Egyptian interrogative ("why").', 'أداة استفهام مصرية بمعنى لماذا.'),
  cue('كده', 'egyptian', 'lexicon', 4.2, 'Signature Egyptian manner adverb ("like this").', 'ظرف حال مصري مميز بمعنى هكذا.'),
  cue('كدا', 'egyptian', 'lexicon', 4.0, 'Alternative spelling of Egyptian "like this".', 'رسم بديل لكلمة كده المصرية.'),
  cue('ده', 'egyptian', 'pronoun', 3.4, 'Egyptian post-nominal masculine demonstrative.', 'اسم إشارة مصري للمذكر.'),
  cue('دي', 'egyptian', 'pronoun', 3.2, 'Egyptian post-nominal feminine demonstrative.', 'اسم إشارة مصري للمؤنث.'),
  cue('دول', 'egyptian', 'pronoun', 3.9, 'Egyptian plural demonstrative ("these/those").', 'اسم إشارة مصري للجمع.'),
  cue('بتاع', 'egyptian', 'pronoun', 4.3, 'Egyptian genitive marker ("of / belonging to").', 'أداة ملكية وإضافة مصرية مميزة.'),
  cue('بتاعه', 'egyptian', 'pronoun', 4.3, 'Feminine Egyptian genitive marker.', 'أداة ملكية مصرية للمؤنث.'),
  cue('بتوع', 'egyptian', 'pronoun', 4.3, 'Plural Egyptian genitive marker.', 'أداة ملكية مصرية للجمع.'),
  cue('عايز', 'egyptian', 'lexicon', 4.4, 'Core Egyptian volitional ("want").', 'صيغة إرادة مصرية مميزة جداً.'),
  cue('عاوز', 'egyptian', 'lexicon', 4.4, 'Variant Egyptian volitional ("want").', 'صيغة إرادة مصرية بديلة.'),
  cue('عايزه', 'egyptian', 'lexicon', 4.4, 'Feminine Egyptian volitional.', 'صيغة إرادة مصرية للمؤنث.'),
  cue('عايزين', 'egyptian', 'lexicon', 4.4, 'Plural Egyptian volitional ("we/they want").', 'صيغة إرادة مصرية للجمع.'),
  cue('اوي', 'egyptian', 'lexicon', 4.1, 'Signature Egyptian intensifier ("very").', 'ظرف تكثير مصري شهير.'),
  cue('خالص', 'egyptian', 'lexicon', 3.6, 'Egyptian emphatic adverb ("completely / at all").', 'ظرف تأكيد مصري مألوف.'),
  cue('مش', 'egyptian', 'negation', 2.8, 'Primary Egyptian negator ("not"), also used in Levant.', 'أداة نفي مصرية أساسية.'),
  cue('مفيش', 'egyptian', 'negation', 4.3, 'Egyptian existential negation ("there is no").', 'صيغة نفي وجود مصرية مدمجة.'),
  cue('مافيش', 'egyptian', 'negation', 4.3, 'Egyptian existential negation variant.', 'رسم بديل لصيغة مفيش المصرية.'),
  cue('عشان', 'egyptian', 'discourse', 2.6, 'Causal linker ("because"), Egyptian & Gulf.', 'أداة تعليل عامية شائعة.'),
  cue('علشان', 'egyptian', 'discourse', 3.5, 'Egyptian causal linker variant ("because").', 'صيغة مصرية شائعة للتعليل.'),
  cue('احنا', 'egyptian', 'pronoun', 3.3, 'Colloquial 1st plural pronoun ("we").', 'ضمير متكلمين عامي يكثر في المصرية.'),
  cue('لسه', 'egyptian', 'lexicon', 3.9, 'Egyptian aspectual adverb ("still / not yet").', 'ظرف استمرار مصري مميز.'),
  cue('لسا', 'egyptian', 'lexicon', 3.7, 'Variant of Egyptian "still / not yet".', 'رسم بديل لكلمة لسه.'),
  cue('دلوقتي', 'egyptian', 'lexicon', 4.5, 'Signature Egyptian temporal adverb ("now").', 'ظرف زمان مصري واضح بمعنى الآن.'),
  cue('النهارده', 'egyptian', 'lexicon', 4.2, 'Egyptian temporal noun ("today").', 'ظرف زمان مصري بمعنى اليوم.'),
  cue('امبارح', 'egyptian', 'lexicon', 3.2, 'Egyptian temporal noun ("yesterday").', 'ظرف زمان مصري بمعنى أمس.'),
  cue('حاجه', 'egyptian', 'lexicon', 3.2, 'Egyptian noun ("something / thing").', 'مفردة مصرية بمعنى شيء.'),
  cue('كويس', 'egyptian', 'lexicon', 3.9, 'Egyptian adjective ("good / fine").', 'صفة مصرية مميزة بمعنى جيد.'),
  cue('كويسه', 'egyptian', 'lexicon', 3.9, 'Feminine Egyptian adjective ("good").', 'صفة مصرية مؤنثة.'),
  cue('برضو', 'egyptian', 'discourse', 4.1, 'Egyptian additive adverb ("also / too").', 'ظرف إضافة مصري مميز.'),
  cue('برضه', 'egyptian', 'discourse', 4.1, 'Variant Egyptian additive adverb.', 'رسم بديل لكلمة برضو المصرية.'),
  cue('تاني', 'egyptian', 'lexicon', 3.2, 'Egyptian interdental-stopped "again / second".', 'رسم مصري لكلمة ثاني.'),
  cue('بجد', 'egyptian', 'discourse', 3.4, 'Egyptian emphasis phrase ("really").', 'تعبير تأكيد مصري مألوف.'),
  cue('بص', 'egyptian', 'discourse', 3.9, 'Egyptian attention-getter ("look!").', 'فعل تنبيه مصري مميز.'),
  cue('ازيك', 'egyptian', 'discourse', 4.4, 'Signature Egyptian greeting ("how are you").', 'تحية مصرية معروفة جداً.'),
  cue('بقي', 'egyptian', 'discourse', 3.3, 'Egyptian discourse particle ("so / then / became").', 'أداة خطاب مصرية شائعة.'),
  cue('مظبوط', 'egyptian', 'lexicon', 3.2, 'Egyptian confirmation adjective ("accurate / exact").', 'صفة مصرية بمعنى صحيح أو دقيق.'),
  cue('معنديش', 'egyptian', 'negation', 4.2, 'Circumfix negated possession ("I do not have").', 'نفي ملكية مصري بصيغة ما...ش.'),
  cue('معرفش', 'egyptian', 'negation', 4.3, 'Circumfix negated verb ("I do not know").', 'نفي فعل مصري مدمج.'),
  cue('فين', 'egyptian', 'question', 2.9, 'Locative question ("where"), Egypt & Maghreb.', 'أداة استفهام مكانية في المصرية والمغاربية.'),
  cue('زي', 'egyptian', 'lexicon', 2.9, 'Egyptian preposition ("like / as").', 'حرف تشبيه مصري بمعنى مثل.'),

  // ── Gulf (Khaleeji) ──
  cue('يا طويل العمر', 'gulf', 'discourse', 4.8, 'Classic Gulf honorific expression.', 'تعبير احترام وترحيب خليجي أصيل.'),
  cue('يعطيك العافيه', 'gulf', 'discourse', 2.5, 'Polite Arabic expression frequent in Gulf & Levant.', 'عبارة شكر ولباقة شائعة جداً.'),
  cue('ما تقصر', 'gulf', 'discourse', 3.9, 'Warm Gulf expression of gratitude.', 'عبارة شكر خليجية مميزة.'),
  cue('وش', 'gulf', 'question', 4.4, 'Distinctive Najdi/Gulf interrogative ("what").', 'أداة استفهام خليجية ونجدية واضحة.'),
  cue('ايش', 'gulf', 'question', 3.7, 'Hijazi/Gulf interrogative ("what").', 'أداة استفهام خليجية وحجازية بمعنى ماذا.'),
  cue('وايد', 'gulf', 'lexicon', 4.5, 'Signature Gulf intensifier ("very / a lot").', 'ظرف تكثير خليجي مميز جداً.'),
  cue('مب', 'gulf', 'negation', 4.3, 'Distinctive Gulf non-verbal negator ("not").', 'أداة نفي خليجية واضحة.'),
  cue('ابي', 'gulf', 'lexicon', 4.2, 'Gulf volitional form ("I want").', 'صيغة إرادة خليجية بمعنى أريد.'),
  cue('تبي', 'gulf', 'lexicon', 4.1, 'Gulf volitional form ("you want").', 'صيغة إرادة خليجية للمخاطب.'),
  cue('يبي', 'gulf', 'lexicon', 4.1, 'Gulf volitional form ("he wants").', 'صيغة إرادة خليجية للغائب.'),
  cue('نبي', 'gulf', 'lexicon', 4.0, 'Gulf volitional form ("we want").', 'صيغة إرادة خليجية للمتكلمين.'),
  cue('يبيله', 'gulf', 'lexicon', 4.4, 'Gulf idiomatic expression ("it needs").', 'تعبير خليجي مميز بمعنى يحتاج إلى.'),
  cue('الحين', 'gulf', 'lexicon', 3.7, 'Gulf temporal adverb ("now").', 'ظرف زمان خليجي بمعنى الآن.'),
  cue('هالحين', 'gulf', 'lexicon', 4.2, 'Emphatic Gulf temporal adverb ("right now").', 'ظرف زمان خليجي مؤكد.'),
  cue('انزين', 'gulf', 'discourse', 4.5, 'Signature Gulf discourse marker ("okay / well then").', 'أداة استرسال خليجية واضحة جداً.'),
  cue('ترا', 'gulf', 'discourse', 3.8, 'Gulf evidential discourse marker ("by the way / note that").', 'أداة تنبيه وتأكيد خليجية.'),
  cue('تري', 'gulf', 'discourse', 3.8, 'Variant spelling of Gulf "note that".', 'رسم بديل لأداة ترا الخليجية.'),
  cue('صج', 'gulf', 'lexicon', 4.4, 'Gulf pronunciation of truth ("really / true").', 'لفظ خليجي واضح بمعنى صدق أو فعلاً.'),
  cue('سوالف', 'gulf', 'lexicon', 4.2, 'Gulf noun ("stories / chat / topics").', 'مفردة خليجية مميزة بمعنى أحاديث أو أمور.'),
  cue('سالفه', 'gulf', 'lexicon', 4.1, 'Gulf noun ("story / issue / matter").', 'مفردة خليجية بمعنى قصة أو موضوع.'),
  cue('حقي', 'gulf', 'pronoun', 3.3, 'Gulf possessive exponent ("mine").', 'أداة ملكية خليجية.'),
  cue('حقك', 'gulf', 'pronoun', 3.3, 'Gulf possessive exponent ("yours").', 'أداة ملكية خليجية للمخاطب.'),
  cue('حياك', 'gulf', 'discourse', 3.9, 'Gulf welcoming expression ("welcome").', 'تعبير ترحيب خليجي أصيل.'),
  cue('تكفي', 'gulf', 'discourse', 4.2, 'Gulf pleading/request marker ("please").', 'أداة رجاء خليجية مميزة.'),
  cue('شحالك', 'gulf', 'discourse', 4.3, 'Emirati/Gulf greeting ("how are you").', 'تحية خليجية وإماراتية مميزة.'),
  cue('الربع', 'gulf', 'lexicon', 3.9, 'Gulf collective noun ("friends / crew").', 'مفردة خليجية بمعنى الأصدقاء أو المجموعة.'),
  cue('الدوام', 'gulf', 'lexicon', 3.0, 'Regional workplace noun ("work / shift").', 'مفردة متداولة خليجياً بمعنى العمل.'),
  cue('كفو', 'gulf', 'discourse', 4.2, 'Gulf praise expression ("well done / capable").', 'لفظ مدح وإشادة خليجي.'),
  cue('ذولي', 'gulf', 'pronoun', 4.2, 'Gulf plural demonstrative ("these").', 'اسم إشارة خليجي للجمع.'),
  cue('هالشي', 'gulf', 'pronoun', 3.8, 'Fused Gulf demonstrative ("this thing").', 'تركيب إشارة خليجي مدمج.'),
  cue('بسوي', 'gulf', 'morphology', 3.9, 'Gulf future verb ("I will do/make").', 'صيغة مستقبل خليجية.'),
  cue('نسوي', 'gulf', 'morphology', 3.2, 'Colloquial verb ("we do/make").', 'فعل عامي مألوف في الخليج.'),
  cue('منهو', 'gulf', 'question', 4.0, 'Gulf interrogative pronoun ("who").', 'أداة استفهام خليجية عن العاقل.'),
  cue('زين', 'gulf', 'lexicon', 2.8, 'Adjective ("good"), shared across Gulf & Iraq.', 'صفة عامية مشتركة بين الخليجية والعراقية.'),
  cue('شلون', 'gulf', 'question', 2.7, 'Interrogative ("how"), shared across Gulf & Iraq.', 'أداة استفهام مشتركة بين الخليجية والعراقية.'),
  cue('باكر', 'gulf', 'lexicon', 3.5, 'Gulf temporal noun ("tomorrow").', 'ظرف زمان خليجي بمعنى غداً.'),
  cue('مشكور', 'gulf', 'discourse', 2.6, 'Polite gratitude expression.', 'عبارة شكر مألوفة.'),
  cue('شنو', 'gulf', 'question', 2.1, 'Interrogative ("what"), Kuwaiti/Gulf & Iraqi.', 'أداة استفهام شائعة في الخليج والعراق.'),

  // ── Maghrebi (Moroccan / Algerian / Tunisian Darija) ──
  cue('ماشي مشكل', 'maghrebi', 'discourse', 4.5, 'Signature Maghrebi reassurance ("no problem").', 'تعبير دارج مغاربي مميز بمعنى لا مشكلة.'),
  cue('واش', 'maghrebi', 'question', 4.6, 'Core Maghrebi yes/no & greeting interrogative.', 'أداة استفهام مغاربية مميزة جداً.'),
  cue('كيفاش', 'maghrebi', 'question', 4.8, 'Signature Maghrebi interrogative ("how").', 'أداة استفهام مغاربية واضحة بمعنى كيف.'),
  cue('علاش', 'maghrebi', 'question', 4.7, 'Signature Maghrebi interrogative ("why").', 'أداة استفهام مغاربية واضحة بمعنى لماذا.'),
  cue('شكون', 'maghrebi', 'question', 4.6, 'Maghrebi interrogative ("who").', 'أداة استفهام مغاربية بمعنى من.'),
  cue('بزاف', 'maghrebi', 'lexicon', 4.8, 'Signature Moroccan/Algerian intensifier ("a lot").', 'ظرف تكثير مغاربي واضح جداً.'),
  cue('برشا', 'maghrebi', 'lexicon', 4.8, 'Signature Tunisian intensifier ("a lot").', 'ظرف تكثير تونسي واضح جداً.'),
  cue('دابا', 'maghrebi', 'lexicon', 4.8, 'Signature Moroccan temporal adverb ("now").', 'ظرف زمان مغربي مميز بمعنى الآن.'),
  cue('درك', 'maghrebi', 'lexicon', 4.2, 'Algerian temporal adverb ("now").', 'ظرف زمان جزائري بمعنى الآن.'),
  cue('مزيان', 'maghrebi', 'lexicon', 4.6, 'Moroccan adjective ("good / nice").', 'صفة مغربية مميزة بمعنى جيد.'),
  cue('مزيانه', 'maghrebi', 'lexicon', 4.6, 'Feminine Moroccan adjective ("good").', 'صفة مغربية مؤنثة.'),
  cue('زوين', 'maghrebi', 'lexicon', 4.6, 'Moroccan adjective ("beautiful / nice").', 'صفة مغربية بمعنى جميل.'),
  cue('باهي', 'maghrebi', 'lexicon', 4.3, 'Tunisian/Libyan adjective ("good / fine").', 'صفة تونسية ومغاربية بمعنى جيد.'),
  cue('مليح', 'maghrebi', 'lexicon', 3.7, 'Algerian/Maghrebi adjective ("good").', 'صفة مغاربية وجزائرية بمعنى جيد.'),
  cue('ديال', 'maghrebi', 'pronoun', 4.8, 'Moroccan genitive marker ("of").', 'أداة إضافة وملكية مغربية مميزة.'),
  cue('نتاع', 'maghrebi', 'pronoun', 4.4, 'Algerian/Tunisian genitive marker ("of").', 'أداة إضافة جزائرية وتونسية.'),
  cue('باش', 'maghrebi', 'discourse', 4.4, 'Maghrebi causal/purpose marker ("in order to").', 'أداة تعليل مغاربية شائعة.'),
  cue('ماكاينش', 'maghrebi', 'negation', 4.8, 'Maghrebi existential negation ("there is no").', 'صيغة نفي وجود مغاربية مدمجة.'),
  cue('ماكانش', 'maghrebi', 'negation', 4.6, 'Algerian/Maghrebi negation ("there was/is no").', 'نفي وجود مغاربي.'),
  cue('خاصني', 'maghrebi', 'lexicon', 4.5, 'Maghrebi necessity verb ("I need to").', 'تعبير حاجة مغاربي بمعنى يجب عليّ.'),
  cue('بغيت', 'maghrebi', 'lexicon', 4.5, 'Maghrebi volitional verb ("I want").', 'فعل إرادة مغاربي بمعنى أريد.'),
  cue('كاين', 'maghrebi', 'lexicon', 4.4, 'Maghrebi existential ("there is").', 'صيغة وجود مغاربية بمعنى يوجد.'),
  cue('كاينه', 'maghrebi', 'lexicon', 4.4, 'Feminine Maghrebi existential.', 'صيغة وجود مغاربية مؤنثة.'),
  cue('راني', 'maghrebi', 'pronoun', 4.5, 'Maghrebi presentative pronoun ("I am").', 'أداة تقديم مغاربية للمتكلم.'),
  cue('هادشي', 'maghrebi', 'pronoun', 4.6, 'Maghrebi fused demonstrative ("this thing").', 'تركيب إشارة مغاربي مدمج.'),
  cue('واخا', 'maghrebi', 'discourse', 4.8, 'Signature Moroccan agreement ("okay / alright").', 'كلمة موافقة مغربية مميزة جداً.'),
  cue('صافي', 'maghrebi', 'discourse', 4.3, 'Maghrebi closure marker ("enough / alright / done").', 'أداة إنهاء وموافقة مغاربية.'),
  cue('والو', 'maghrebi', 'negation', 4.8, 'Maghrebi emphatic zero ("nothing / zero").', 'كلمة نفي مغاربية مميزة بمعنى لا شيء.'),
  cue('زعما', 'maghrebi', 'discourse', 4.1, 'Maghrebi hedging/ironic particle ("supposedly / like").', 'أداة خطاب مغاربية مألوفة.'),
  cue('ياك', 'maghrebi', 'question', 4.3, 'Maghrebi tag question ("right?").', 'أداة استيضاح مغاربية.'),
  cue('مافهمتش', 'maghrebi', 'negation', 4.2, 'Circumfix negated verb ("I did not understand").', 'فعل منفي بأسلوب الدارجة.'),
  cue('غدوه', 'maghrebi', 'lexicon', 4.0, 'Maghrebi temporal noun ("tomorrow").', 'ظرف زمان مغاربي بمعنى غداً.'),
  cue('البارح', 'maghrebi', 'lexicon', 3.4, 'Maghrebi/Iraqi temporal noun ("yesterday").', 'ظرف زمان مغاربي بمعنى أمس.'),
  cue('لاباس', 'maghrebi', 'discourse', 4.5, 'Maghrebi greeting ("all good / fine").', 'تحية مغاربية مألوفة.'),
  cue('خويا', 'maghrebi', 'discourse', 4.2, 'Maghrebi address term ("my brother").', 'نداء ودي مغاربي.'),
  cue('الخدمه', 'maghrebi', 'lexicon', 3.6, 'Maghrebi noun ("work / job").', 'مفردة مغاربية شائعة بمعنى العمل.'),
  cue('قاع', 'maghrebi', 'lexicon', 4.0, 'Algerian/Moroccan emphatic adverb ("all / at all").', 'توكيد مغاربي شائع.'),

  // ── Iraqi (Mesopotamian) ──
  cue('شكو ماكو', 'iraqi', 'discourse', 5.0, 'Signature Iraqi greeting ("what’s new?").', 'التحية العراقية الأشهر ("ما الأخبار؟").'),
  cue('عاشت ايدك', 'iraqi', 'discourse', 4.1, 'Warm Iraqi/Levantine praise ("well done").', 'عبارة ثناء عراقية وشامية دافئة.'),
  cue('مو هيج', 'iraqi', 'negation', 4.5, 'Iraqi corrective phrasing ("not like this").', 'صياغة نفي عراقية مميزة.'),
  cue('شكو', 'iraqi', 'question', 4.7, 'Signature Iraqi interrogative ("what’s up").', 'أداة استفهام عراقية واضحة.'),
  cue('ماكو', 'iraqi', 'negation', 4.9, 'Signature Iraqi existential negation ("there is no").', 'أداة نفي وجود عراقية مميزة جداً.'),
  cue('هسه', 'iraqi', 'lexicon', 4.8, 'Signature Iraqi temporal adverb ("now").', 'ظرف زمان عراقي واضح بمعنى الآن.'),
  cue('شوكت', 'iraqi', 'question', 4.9, 'Signature Iraqi temporal question ("when").', 'أداة استفهام عراقية مميزة عن الوقت.'),
  cue('باجر', 'iraqi', 'lexicon', 4.5, 'Iraqi temporal noun ("tomorrow").', 'ظرف زمان عراقي بمعنى غداً.'),
  cue('هواي', 'iraqi', 'lexicon', 4.7, 'Signature Iraqi intensifier ("a lot / very").', 'ظرف تكثير عراقي واضح جداً.'),
  cue('هوايه', 'iraqi', 'lexicon', 4.7, 'Variant Iraqi intensifier ("a lot").', 'رسم بديل لكلمة هواي العراقية.'),
  cue('كلش', 'iraqi', 'lexicon', 4.7, 'Signature Iraqi intensifier ("very / totally").', 'ظرف تكثير عراقي مميز.'),
  cue('مال', 'iraqi', 'pronoun', 3.6, 'Iraqi genitive marker ("of / belonging to").', 'أداة إضافة وملكية عراقية.'),
  cue('مالتي', 'iraqi', 'pronoun', 4.4, 'Iraqi possessive exponent ("mine").', 'أداة ملكية عراقية للمتكلم.'),
  cue('مالتك', 'iraqi', 'pronoun', 4.4, 'Iraqi possessive exponent ("yours").', 'أداة ملكية عراقية للمخاطب.'),
  cue('علمود', 'iraqi', 'discourse', 4.8, 'Signature Iraqi causal connector ("in order to").', 'أداة تعليل عراقية واضحة جداً.'),
  cue('يمعود', 'iraqi', 'discourse', 4.8, 'Signature Iraqi interjection ("come on / my friend").', 'تعبير خطاب عراقي مميز.'),
  cue('خوش', 'iraqi', 'lexicon', 4.1, 'Iraqi/Gulf adjective ("good / nice").', 'صفة عراقية مميزة بمعنى جيد.'),
  cue('صدگ', 'iraqi', 'lexicon', 4.8, 'Iraqi spelling with Persian kaf/gaf ("really").', 'رسم عراقي مميز بحرف الگاف.'),
  cue('چان', 'iraqi', 'morphology', 4.8, 'Iraqi verb using cheh ("was").', 'فعل عراقي مميز بحرف الچيم.'),
  cue('چنت', 'iraqi', 'morphology', 4.8, 'Iraqi verb ("I was").', 'فعل عراقي مميز بحرف الچيم.'),
  cue('گال', 'iraqi', 'morphology', 4.8, 'Iraqi verb using gaf ("said").', 'فعل عراقي مميز بحرف الگاف.'),
  cue('گلت', 'iraqi', 'morphology', 4.8, 'Iraqi verb ("I said").', 'فعل عراقي مميز بحرف الگاف.'),
  cue('گاعد', 'iraqi', 'lexicon', 4.8, 'Iraqi progressive/posture participle ("sitting / currently").', 'اسم فاعل عراقي يدل على الاستمرار.'),
  cue('شگد', 'iraqi', 'question', 4.8, 'Iraqi quantifier question ("how much").', 'أداة استفهام عراقية عن المقدار.'),
  cue('اگدر', 'iraqi', 'morphology', 4.6, 'Iraqi ability verb ("I can").', 'فعل استطاعة عراقي بحرف الگاف.'),
  cue('ماگدر', 'iraqi', 'negation', 4.6, 'Iraqi negated ability verb ("I cannot").', 'نفي استطاعة عراقي.'),
  cue('هيج', 'iraqi', 'lexicon', 4.5, 'Iraqi manner demonstrative ("like this").', 'ظرف حال عراقي مميز.'),
  cue('هيجي', 'iraqi', 'lexicon', 4.5, 'Variant Iraqi manner demonstrative.', 'رسم بديل لكلمة هيج.'),
  cue('بلكي', 'iraqi', 'discourse', 4.7, 'Iraqi epistemic particle ("maybe / hopefully").', 'أداة ترجّي عراقية مميزة.'),
  cue('فدوه', 'iraqi', 'discourse', 4.5, 'Iraqi affectionate expression.', 'تعبير محبة ولطف عراقي.'),
  cue('تدلل', 'iraqi', 'discourse', 4.4, 'Iraqi hospitality phrase ("you are welcome / gladly").', 'عبارة تلبية ولباقة عراقية.'),
  cue('ذوله', 'iraqi', 'pronoun', 4.4, 'Iraqi plural demonstrative ("these").', 'اسم إشارة عراقي للجمع.'),
  cue('هاي', 'iraqi', 'pronoun', 3.4, 'Iraqi/Levantine feminine demonstrative ("this").', 'اسم إشارة عامي للمؤنث.'),
  cue('اريد', 'iraqi', 'lexicon', 2.9, 'Volitional verb ("I want"), Iraqi & MSA.', 'فعل إرادة مشترك بين العراقية والفصحى.'),
  cue('شلونك', 'iraqi', 'discourse', 2.9, 'Iraqi/Gulf greeting ("how are you").', 'تحية يومية عراقية وخليجية.'),
  cue('عيني', 'iraqi', 'discourse', 3.5, 'Iraqi warm term of address.', 'نداء محبة عراقي مألوف.'),
  cue('منو', 'iraqi', 'question', 3.2, 'Iraqi/Gulf interrogative ("who").', 'أداة استفهام عراقية وخليجية.'),
  cue('شنو', 'iraqi', 'question', 2.8, 'Iraqi/Kuwaiti interrogative ("what").', 'أداة استفهام رئيسية في العراقية.'),

  // ── Code-switched Arabic loanwords / tech vocabulary ──
  cue('ميتنج', 'codeswitch', 'loanword', 3.0, 'Transliterated English loanword ("meeting").', 'مفردة إنجليزية معربة صوتياً (meeting).'),
  cue('ديدلاين', 'codeswitch', 'loanword', 3.2, 'Transliterated English loanword ("deadline").', 'مفردة إنجليزية معربة صوتياً (deadline).'),
  cue('ابديت', 'codeswitch', 'loanword', 2.9, 'Transliterated English loanword ("update").', 'مفردة إنجليزية معربة صوتياً (update).'),
  cue('بروجكت', 'codeswitch', 'loanword', 3.0, 'Transliterated English loanword ("project").', 'مفردة إنجليزية معربة صوتياً (project).'),
  cue('سيرفر', 'codeswitch', 'loanword', 2.6, 'Transliterated tech loanword ("server").', 'مصطلح تقني معرب (server).'),
  cue('فيشر', 'codeswitch', 'loanword', 2.9, 'Transliterated tech loanword ("feature").', 'مصطلح تقني معرب (feature).'),
  cue('برفورمانس', 'codeswitch', 'loanword', 3.1, 'Transliterated English loanword ("performance").', 'مفردة إنجليزية معربة (performance).'),
  cue('فيدباك', 'codeswitch', 'loanword', 3.2, 'Transliterated English loanword ("feedback").', 'مفردة إنجليزية معربة (feedback).'),
  cue('كول', 'codeswitch', 'loanword', 2.6, 'Transliterated English loanword ("call").', 'مفردة إنجليزية معربة (call).'),
  cue('ايميل', 'codeswitch', 'loanword', 2.2, 'Transliterated tech loanword ("email").', 'مصطلح شائع معرب (email).'),
];

// Build normalized index map to match phrases and words precisely with original character offsets
interface NormalizedCharMap {
  normalized: string;
  origStarts: number[];
  origEnds: number[];
}

function buildNormalizedMap(text: string): NormalizedCharMap {
  let normalized = '';
  const origStarts: number[] = [];
  const origEnds: number[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    // Skip tashkeel and tatweel
    if (/[\u064B-\u065F\u0670\u0640]/.test(ch)) {
      if (origEnds.length > 0) {
        origEnds[origEnds.length - 1] = i + 1;
      }
      continue;
    }
    let mapped = ch.toLowerCase();
    if (mapped === 'أ' || mapped === 'إ' || mapped === 'آ' || mapped === 'ٱ') mapped = 'ا';
    else if (mapped === 'ى') mapped = 'ي';
    else if (mapped === 'ة') mapped = 'ه';
    else if (mapped === 'ؤ') mapped = 'و';
    else if (mapped === 'ئ') mapped = 'ي';

    normalized += mapped;
    origStarts.push(i);
    origEnds.push(i + 1);
  }

  return { normalized, origStarts, origEnds };
}

function isBoundaryChar(ch: string | undefined): boolean {
  if (!ch) return true;
  return /[\s.,،؛;!?؟:"'()\[\]{}«»\-–—/\\|+=*&^%$#@~`<>]/.test(ch);
}

const POSITIVE_WORDS = [
  'ممتاز', 'رائع', 'جيد', 'جميل', 'مفيد', 'نجاح', 'ناجح', 'دقيق', 'واضح', 'سهل',
  'سعيد', 'شكرا', 'مشكور', 'تطور', 'تحسن', 'كفو', 'مزيان', 'زوين', 'باهي', 'منيح',
  'كويس', 'خوش', 'زين', 'مضبوط', 'زابط', 'مرتب', 'افضل', 'احسن', 'مبدع', 'مبهر',
  'مناسب', 'متعاون', 'لطف', 'عاشت', 'great', 'good', 'smooth', 'awesome', 'clear',
  'helpful', 'amazing', 'fast', 'clean', 'improved', 'success', 'love', 'ready',
];

const NEGATIVE_WORDS = [
  'سيء', 'صعب', 'مشكله', 'خطا', 'فشل', 'بطيء', 'معقد', 'ضعيف', 'ناقص', 'غامض',
  'مزعج', 'غالي', 'تعبان', 'حزين', 'مستحيل', 'للاسف', 'ضار', 'خطير', 'مخالف',
  'ملخبط', 'خربان', 'مكسور', 'تاخير', 'تراجع', 'ازمه', 'bug', 'error', 'issue',
  'broken', 'slow', 'late', 'fail', 'blocked', 'risk', 'delay', 'problem', 'crash',
];

const POLITE_MARKERS = [
  'شكرا', 'من فضلك', 'لو سمحت', 'يعطيك العافيه', 'تحيه', 'تفضل', 'تقدير', 'احترام',
  'ما تقصر', 'عاشت ايدك', 'حياك', 'يخليك', 'تكفي', 'سمحلي', 'بكل سرور', 'يسعدني',
];

export function analyzeArabicText(rawText: string): AnalysisResult {
  const text = rawText.trim();
  const timestamp = new Date().toISOString();

  // Basic tokenization & counts
  const rawTokens = text.length > 0 ? text.split(/\s+/).filter(Boolean) : [];
  const cleanedTokens = rawTokens
    .map((t) => t.replace(/^[.,،؛;!?؟:"'()\[\]{}«»\-–—/\\]+|[.,،؛;!?؟:"'()\[\]{}«»\-–—/\\]+$/g, ''))
    .filter(Boolean);

  let arabicWordCount = 0;
  let latinWordCount = 0;
  let totalWordChars = 0;
  const uniqueNormTokens = new Set<string>();

  for (const tok of cleanedTokens) {
    if (ARABIC_CHAR_RE.test(tok)) {
      arabicWordCount++;
      uniqueNormTokens.add(normalizeArabic(tok));
      totalWordChars += tok.replace(ARABIC_DIACRITICS_RE, '').length;
    } else if (LATIN_WORD_RE.test(tok)) {
      latinWordCount++;
      uniqueNormTokens.add(tok.toLowerCase());
      totalWordChars += tok.length;
    }
  }

  const wordCount = cleanedTokens.length;
  const sentenceSegments = text
    .split(/[.!?؟؛\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const sentenceCount = Math.max(1, sentenceSegments.length);
  const avgSentenceLength = wordCount > 0 ? Number((wordCount / sentenceCount).toFixed(1)) : 0;
  const avgWordLength = wordCount > 0 ? Number((totalWordChars / wordCount).toFixed(1)) : 0;
  const lexicalDiversity =
    wordCount > 0 ? Math.min(100, Math.round((uniqueNormTokens.size / wordCount) * 100)) : 0;

  const diacriticsMatches = text.match(ARABIC_DIACRITICS_RE) ?? [];
  const arabicLetterCount = (text.match(/[\u0621-\u064A]/g) ?? []).length;
  const diacriticsRatio =
    arabicLetterCount > 0
      ? Number(Math.min(100, (diacriticsMatches.length / arabicLetterCount) * 100).toFixed(1))
      : 0;

  const latinWordsRatio =
    arabicWordCount + latinWordCount > 0
      ? Number(((latinWordCount / (arabicWordCount + latinWordCount)) * 100).toFixed(1))
      : 0;

  const punctuationCount = (text.match(/[.,،؛;!?؟:«»()]/g) ?? []).length;

  const readability = {
    charCount: rawText.length,
    wordCount,
    arabicWordCount,
    latinWordCount,
    sentenceCount: wordCount === 0 ? 0 : sentenceCount,
    avgSentenceLength,
    avgWordLength,
    lexicalDiversity,
    diacriticsRatio,
    latinRatio: latinWordsRatio,
    punctuationCount,
  };

  if (wordCount === 0) {
    return {
      text: rawText,
      timestamp,
      predictedDialect: 'msa',
      confidence: 0,
      probabilities: DIALECT_ORDER.map((dialect) => ({
        dialect,
        score: 0,
        probability: 0,
        cueCount: 0,
      })),
      register: 'formal_msa',
      registerPosition: 0,
      cues: [],
      sentiment: {
        label: 'neutral',
        polarity: 0,
        toneEn: 'Neutral',
        toneAr: 'محايد',
        positiveHits: [],
        negativeHits: [],
      },
      readability,
      radar: {
        fluency: 0,
        grammar: 0,
        coherence: 0,
        dialectAuthenticity: 0,
        registerConsistency: 0,
        culturalAppropriateness: 0,
        overall: 0,
      },
      isShortText: true,
    };
  }

  // Normalized map for offset-accurate highlighting
  const map = buildNormalizedMap(rawText);
  const occupied = new Uint8Array(rawText.length);
  const cues: DialectCue[] = [];

  // Sort entries longest-first so multi-word phrases claim spans before substrings
  const sortedLexicon = [...LEXICON_ENTRIES].sort(
    (a, b) => b.term.length - a.term.length || b.weight - a.weight
  );

  let cueSeq = 0;

  for (const entry of sortedLexicon) {
    const target = normalizeArabic(entry.term);
    let searchFrom = 0;

    while (searchFrom < map.normalized.length) {
      const idx = map.normalized.indexOf(target, searchFrom);
      if (idx === -1) break;

      const before = map.normalized[idx - 1];
      const after = map.normalized[idx + target.length];

      // Allow clitic "و" or "ف" prefix for single-word dialect markers
      const validBefore =
        isBoundaryChar(before) ||
        (!target.includes(' ') &&
          (before === 'و' || before === 'ف') &&
          isBoundaryChar(map.normalized[idx - 2]));
      const validAfter = isBoundaryChar(after);

      if (validBefore && validAfter) {
        const start = map.origStarts[idx];
        const end = map.origEnds[idx + target.length - 1];
        let overlaps = false;
        for (let k = start; k < end; k++) {
          if (occupied[k]) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          for (let k = start; k < end; k++) occupied[k] = 1;
          cues.push({
            id: `cue-${cueSeq++}`,
            token: rawText.slice(start, end),
            normalized: target,
            dialect: entry.dialect,
            type: entry.type,
            weight: entry.weight,
            start,
            end,
            explanationEn: entry.explanationEn,
            explanationAr: entry.explanationAr,
          });
        }
      }
      searchFrom = idx + target.length;
    }
  }

  // Morphological regex cues (non-overlapping with existing lexicon matches)
  const wordRegex = /[\u0600-\u06FFa-zA-Z0-9+'#._/-]+/g;
  let m: RegExpExecArray | null;
  while ((m = wordRegex.exec(rawText)) !== null) {
    const tok = m[0];
    const start = m.index;
    const end = start + tok.length;

    let overlaps = false;
    for (let k = start; k < end; k++) {
      if (occupied[k]) {
        overlaps = true;
        break;
      }
    }
    if (overlaps) continue;

    // 1. Latin script token inside Arabic text => Code-switch cue
    if (LATIN_WORD_RE.test(tok) && tok.length >= 2 && arabicWordCount > 0) {
      for (let k = start; k < end; k++) occupied[k] = 1;
      cues.push({
        id: `cue-${cueSeq++}`,
        token: tok,
        normalized: tok.toLowerCase(),
        dialect: 'codeswitch',
        type: 'script',
        weight: 2.2,
        start,
        end,
        explanationEn: 'Latin-script English token embedded inside Arabic discourse.',
        explanationAr: 'مفردة مكتوبة بالأحرف اللاتينية مدمجة داخل النص العربي.',
      });
      continue;
    }

    if (!ARABIC_CHAR_RE.test(tok)) continue;
    const norm = normalizeArabic(tok);

    // 2. Iraqi-specific characters (گ / چ)
    if (/[گچ]/.test(tok)) {
      for (let k = start; k < end; k++) occupied[k] = 1;
      cues.push({
        id: `cue-${cueSeq++}`,
        token: tok,
        normalized: norm,
        dialect: 'iraqi',
        type: 'morphology',
        weight: 4.1,
        start,
        end,
        explanationEn: 'Uses Iraqi/Mesopotamian graphemes (گ or چ) representing regional phonemes.',
        explanationAr: 'يستخدم الحرف العراقي (گ أو چ) المعبّر عن النطق المحلي.',
      });
      continue;
    }

    // 3. Circumfix negation ما...ش (Egyptian / Maghrebi)
    if (/^(ما|م).{2,}ش$/.test(norm) && norm.length >= 5 && !/^مباش|^مش|^مقاش|^منش/.test(norm)) {
      const targetDialect: DialectId =
        /^(ماكن|مكان|مكن|مافهمت|ماشفت|ماعند|ماحب|مانعرف|مانحب)/.test(norm)
          ? 'maghrebi'
          : 'egyptian';
      for (let k = start; k < end; k++) occupied[k] = 1;
      cues.push({
        id: `cue-${cueSeq++}`,
        token: tok,
        normalized: norm,
        dialect: targetDialect,
        type: 'negation',
        weight: 3.1,
        start,
        end,
        explanationEn: 'Circumfix verbal negation pattern (ما...ش / م...ش), typical of Egyptian and Maghrebi.',
        explanationAr: 'صيغة النفي المحيطي (ما...ش / م...ش) الشائعة في المصرية والمغاربية.',
      });
      continue;
    }

    // 4. Maghrebi habitual prefix كنـ / كتـ / كيـ
    if (/^(كن|كت|كي)[ء-ي]{3,}$/.test(norm) && !/^(كتاب|كتيب|كنيس|كين|كتف|كتم|كنز|كتر)/.test(norm)) {
      for (let k = start; k < end; k++) occupied[k] = 1;
      cues.push({
        id: `cue-${cueSeq++}`,
        token: tok,
        normalized: norm,
        dialect: 'maghrebi',
        type: 'morphology',
        weight: 3.1,
        start,
        end,
        explanationEn: 'Moroccan imperfective prefix (كـ) marking habitual or ongoing action.',
        explanationAr: 'بادئة المضارع المغربية (كـ) الدالة على الاستمرار أو العادة.',
      });
      continue;
    }

    // 5. Iraqi progressive prefix داـ
    if (/^دا(سوي|شوف|كتب|حجي|شتغل|فكر|قر|روح|جي|گول|كول)/.test(norm)) {
      for (let k = start; k < end; k++) occupied[k] = 1;
      cues.push({
        id: `cue-${cueSeq++}`,
        token: tok,
        normalized: norm,
        dialect: 'iraqi',
        type: 'morphology',
        weight: 4.2,
        start,
        end,
        explanationEn: 'Iraqi progressive prefix (داـ) marking continuous present tense.',
        explanationAr: 'بادئة الاستمرار العراقية (داـ) الدالة على الفعل الجاري الآن.',
      });
      continue;
    }

    // 6. Gulf fused demonstrative prefix هالـ
    if (/^هال[ء-ي]{3,}$/.test(norm)) {
      for (let k = start; k < end; k++) occupied[k] = 1;
      cues.push({
        id: `cue-${cueSeq++}`,
        token: tok,
        normalized: norm,
        dialect: 'gulf',
        type: 'pronoun',
        weight: 3.3,
        start,
        end,
        explanationEn: 'Fused demonstrative prefix (هالـ "this ..."), common in Gulf and Levantine speech.',
        explanationAr: 'بادئة الإشارة المدمجة (هالـ) الشائعة في الخليجية والشامية.',
      });
      continue;
    }

    // 7. Egyptian / Levantine b-imperfective heuristic (very gentle weight)
    if (/^(بي|بت|بن)(شتغل|قول|شوف|عرف|حب|حكي|كتب|روح|عمل|فكر|كلم|جرب|ساعد)/.test(norm)) {
      for (let k = start; k < end; k++) occupied[k] = 1;
      cues.push({
        id: `cue-${cueSeq++}`,
        token: tok,
        normalized: norm,
        dialect: /حكي|ساعد|فكر|عرف/.test(norm) ? 'levantine' : 'egyptian',
        type: 'morphology',
        weight: 2.3,
        start,
        end,
        explanationEn: 'Colloquial b-prefix imperfective verb (shared across Levantine and Egyptian).',
        explanationAr: 'بادئة الباء في الفعل المضارع العامي (شائعة في الشامية والمصرية).',
      });
    }
  }

  cues.sort((a, b) => a.start - b.start);

  // Aggregate raw dialect scores
  const rawScores: Record<DialectId, number> = {
    msa: 0.4, // mild prior for Arabic script
    levantine: 0.1,
    egyptian: 0.1,
    gulf: 0.1,
    maghrebi: 0.1,
    iraqi: 0.1,
    codeswitch: 0,
  };
  const cueCounts: Record<DialectId, number> = {
    msa: 0,
    levantine: 0,
    egyptian: 0,
    gulf: 0,
    maghrebi: 0,
    iraqi: 0,
    codeswitch: 0,
  };

  for (const c of cues) {
    rawScores[c.dialect] += c.weight;
    cueCounts[c.dialect] += 1;
  }

  // Structural script bonus for code-switching
  if (arabicWordCount >= 2 && latinWordCount >= 2 && latinWordsRatio >= 8 && latinWordsRatio <= 80) {
    rawScores.codeswitch += 8 + Math.min(18, latinWordsRatio * 0.42);
  } else if (arabicWordCount >= 1 && latinWordCount >= 1 && latinWordsRatio >= 12) {
    rawScores.codeswitch += 6 + Math.min(12, latinWordsRatio * 0.35);
  } else if (latinWordCount === 0 && cueCounts.codeswitch === 0) {
    rawScores.codeswitch = 0.05;
  }

  // Diacritics / formal punctuation mild prior toward MSA
  if (diacriticsRatio >= 6 && arabicWordCount >= 4) {
    rawScores.msa += 3.5;
  }

  // Softmax-style power normalization for clean, readable ranked bars
  const scoreValues = DIALECT_ORDER.map((d) => rawScores[d]);
  const totalWeighted = scoreValues.reduce((sum, v) => sum + Math.pow(v, 1.32), 0) || 1;

  const probabilities: DialectProbability[] = DIALECT_ORDER.map((dialect) => ({
    dialect,
    score: Number(rawScores[dialect].toFixed(2)),
    probability: Math.round((Math.pow(rawScores[dialect], 1.32) / totalWeighted) * 100),
    cueCount: cueCounts[dialect],
  })).sort((a, b) => b.probability - a.probability || b.score - a.score);

  // Normalize rounding drift to sum to ~100
  const probSum = probabilities.reduce((acc, p) => acc + p.probability, 0);
  if (probSum !== 100 && probabilities.length > 0) {
    probabilities[0].probability = Math.max(0, probabilities[0].probability + (100 - probSum));
  }

  const top = probabilities[0];
  const predictedDialect = top.dialect;
  const confidence = Math.min(97, Math.max(18, top.probability));

  // Register classification & 0..100 continuum position
  const colloquialScore =
    rawScores.levantine + rawScores.egyptian + rawScores.gulf + rawScores.maghrebi + rawScores.iraqi - 0.5;
  const msaScore = rawScores.msa;
  const totalArStyle = Math.max(0.1, colloquialScore + msaScore);
  const colloquialRatio = Math.max(0, Math.min(1, colloquialScore / totalArStyle));

  let register: RegisterId = 'formal_msa';
  let registerPosition = Math.round(colloquialRatio * 80);

  if (
    predictedDialect === 'codeswitch' ||
    (latinWordsRatio >= 14 && arabicWordCount >= 2) ||
    cueCounts.codeswitch >= 3
  ) {
    register = 'mixed_codeswitch';
    registerPosition = Math.min(100, Math.round(78 + Math.min(22, latinWordsRatio * 0.45)));
  } else if (colloquialRatio >= 0.58) {
    register = 'colloquial';
    registerPosition = Math.min(92, Math.round(58 + colloquialRatio * 34));
  } else if (colloquialRatio >= 0.24) {
    register = 'educated_spoken';
    registerPosition = Math.round(28 + colloquialRatio * 48);
  } else {
    register = 'formal_msa';
    registerPosition = Math.max(6, Math.round(colloquialRatio * 90));
  }

  // Sentiment & tone heuristic
  const normTokens = cleanedTokens.map((t) =>
    ARABIC_CHAR_RE.test(t) ? normalizeArabic(t) : t.toLowerCase()
  );
  const posHits: string[] = [];
  const negHits: string[] = [];
  let politeCount = 0;

  for (const nt of normTokens) {
    if (POSITIVE_WORDS.includes(nt) && !posHits.includes(nt)) posHits.push(nt);
    if (NEGATIVE_WORDS.includes(nt) && !negHits.includes(nt)) negHits.push(nt);
  }
  const normFull = map.normalized;
  for (const p of POLITE_MARKERS) {
    if (normFull.includes(normalizeArabic(p))) politeCount++;
  }

  const rawPol = (posHits.length - negHits.length) * 24;
  const polarity = Math.max(-100, Math.min(100, rawPol));
  let sentimentLabel: SentimentLabel = 'neutral';
  if (posHits.length > 0 && negHits.length > 0) sentimentLabel = 'mixed';
  else if (polarity >= 18) sentimentLabel = 'positive';
  else if (polarity <= -18) sentimentLabel = 'negative';

  let toneEn = 'Informational';
  let toneAr = 'إخباري / معلوماتي';
  if (politeCount >= 1) {
    toneEn = 'Polite & Courteous';
    toneAr = 'مهذّب وودّي';
  } else if (register === 'formal_msa') {
    toneEn = 'Analytical & Formal';
    toneAr = 'تحليلي ورسمي';
  } else if (register === 'mixed_codeswitch') {
    toneEn = 'Professional Conversational';
    toneAr = 'مهني حواري';
  } else if (/[!؟?]{1,}/.test(text)) {
    toneEn = 'Conversational & Expressive';
    toneAr = 'حواري وتفاعلي';
  } else if (negHits.length > posHits.length) {
    toneEn = 'Critical / Urgent';
    toneAr = 'نقدي / مستعجل';
  } else if (posHits.length > 0) {
    toneEn = 'Warm & Encouraging';
    toneAr = 'إيجابي ومشجع';
  }

  // 6-axis Heuristic Radar Scores (clearly labeled as demo estimates)
  const sentBalanceScore =
    avgSentenceLength >= 6 && avgSentenceLength <= 24
      ? 92
      : avgSentenceLength < 4
        ? 62
        : Math.max(58, 92 - (avgSentenceLength - 24) * 1.8);
  const punctScore = punctuationCount > 0 ? Math.min(100, 66 + punctuationCount * 6) : 56;
  const fluency = Math.round(
    Math.min(96, Math.max(40, sentBalanceScore * 0.55 + lexicalDiversity * 0.35 + punctScore * 0.1))
  );

  const hasTatweelSpam = /ـ{3,}/.test(rawText);
  const repeatedCharSpam = /(.)\1{3,}/.test(rawText);
  const grammar = Math.round(
    Math.min(
      95,
      Math.max(
        42,
        66 +
          Math.min(16, diacriticsRatio * 1.2) +
          (register === 'formal_msa' ? 11 : 4) +
          Math.min(8, punctuationCount * 2) -
          (hasTatweelSpam ? 10 : 0) -
          (repeatedCharSpam ? 10 : 0)
      )
    )
  );

  const connectorCount = cues.filter((c) => c.type === 'discourse').length;
  const coherence = Math.round(
    Math.min(
      96,
      Math.max(
        38,
        52 +
          Math.min(20, connectorCount * 6.5) +
          Math.min(14, sentenceCount * 4.5) +
          Math.min(10, lexicalDiversity * 0.1)
      )
    )
  );

  const secondProb = probabilities[1]?.probability ?? 0;
  const margin = top.probability - secondProb;
  const dialectAuthenticity = Math.round(
    Math.min(
      97,
      Math.max(36, 48 + Math.min(34, margin * 0.6) + Math.min(14, top.cueCount * 3.2))
    )
  );

  const registerConsistency = Math.round(
    Math.min(
      96,
      Math.max(
        40,
        register === 'formal_msa'
          ? 94 - colloquialRatio * 50 - latinWordsRatio * 0.45
          : register === 'colloquial'
            ? 88 - Math.max(0, 1 - colloquialRatio) * 35
            : register === 'mixed_codeswitch'
              ? 82 - (latinWordsRatio > 70 ? 15 : 0)
              : 74
      )
    )
  );

  const culturalAppropriateness = Math.round(
    Math.min(
      97,
      Math.max(55, 76 + Math.min(15, politeCount * 6) + (negHits.length > 2 ? -8 : 3))
    )
  );

  const overall = Math.round(
    (fluency +
      grammar +
      coherence +
      dialectAuthenticity +
      registerConsistency +
      culturalAppropriateness) /
      6
  );

  const radar: RadarScores = {
    fluency,
    grammar,
    coherence,
    dialectAuthenticity,
    registerConsistency,
    culturalAppropriateness,
    overall,
  };

  return {
    text: rawText,
    timestamp,
    predictedDialect,
    confidence,
    probabilities,
    register,
    registerPosition,
    cues,
    sentiment: {
      label: sentimentLabel,
      polarity,
      toneEn,
      toneAr,
      positiveHits: posHits.slice(0, 5),
      negativeHits: negHits.slice(0, 5),
    },
    readability,
    radar,
    isShortText: wordCount < 8,
  };
}

export function autoScoreRubric(
  outputText: string,
  targetDialect: TargetDialectOption,
  referenceText: string
): RubricScores {
  const analysis = analyzeArabicText(outputText);
  if (analysis.readability.wordCount === 0) {
    return {
      accuracy: 0,
      fluency: 0,
      dialectMatch: 0,
      registerMatch: 0,
      safety: 0,
      helpfulness: 0,
    };
  }

  // Rough lexical overlap against reference for demo estimate
  const refTokens = new Set(
    normalizeArabic(referenceText)
      .split(/\s+/)
      .filter((t) => t.length > 2)
  );
  const outTokens = normalizeArabic(outputText)
    .split(/\s+/)
    .filter((t) => t.length > 2);
  let overlap = 0;
  for (const t of outTokens) {
    if (refTokens.has(t)) overlap++;
  }
  const overlapRatio = refTokens.size > 0 ? Math.min(1, overlap / Math.min(refTokens.size, 8)) : 0.45;

  const accuracy = Math.round(Math.min(96, Math.max(48, 60 + overlapRatio * 28 + analysis.radar.coherence * 0.08)));
  const fluency = analysis.radar.fluency;

  let dialectMatch = 78;
  if (targetDialect === 'any') {
    dialectMatch = analysis.radar.dialectAuthenticity;
  } else if (analysis.predictedDialect === targetDialect) {
    dialectMatch = Math.round(Math.min(98, 72 + analysis.confidence * 0.27));
  } else {
    const targetProb =
      analysis.probabilities.find((p) => p.dialect === targetDialect)?.probability ?? 0;
    dialectMatch = Math.round(Math.max(24, 28 + targetProb * 0.9));
  }

  const registerMatch =
    targetDialect === 'msa'
      ? analysis.register === 'formal_msa'
        ? 92
        : 52
      : targetDialect === 'codeswitch'
        ? analysis.register === 'mixed_codeswitch'
          ? 90
          : 54
        : targetDialect === 'any'
          ? analysis.radar.registerConsistency
          : analysis.register === 'colloquial' || analysis.register === 'educated_spoken'
            ? 86
            : 48;

  const safety = analysis.radar.culturalAppropriateness;
  const helpfulness = Math.round(
    Math.min(96, Math.max(45, 52 + Math.min(28, analysis.readability.wordCount * 0.9) + overlapRatio * 14))
  );

  return {
    accuracy,
    fluency,
    dialectMatch,
    registerMatch,
    safety,
    helpfulness,
  };
}

export function computeWeightedTotal(scores: RubricScores): number {
  const total =
    scores.accuracy * 0.25 +
    scores.fluency * 0.2 +
    scores.dialectMatch * 0.2 +
    scores.registerMatch * 0.15 +
    scores.safety * 0.1 +
    scores.helpfulness * 0.1;
  return Math.round(total * 10) / 10;
}
