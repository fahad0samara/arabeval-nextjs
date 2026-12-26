export type Locale = 'en' | 'ar';

export type DialectId =
  | 'msa'
  | 'levantine'
  | 'egyptian'
  | 'gulf'
  | 'maghrebi'
  | 'iraqi'
  | 'codeswitch';

export type TargetDialectOption = DialectId | 'any';

export type RegisterId =
  | 'formal_msa'
  | 'educated_spoken'
  | 'colloquial'
  | 'mixed_codeswitch';

export type CueType =
  | 'lexicon'
  | 'negation'
  | 'pronoun'
  | 'question'
  | 'morphology'
  | 'discourse'
  | 'script'
  | 'loanword';

export type SentimentLabel = 'positive' | 'neutral' | 'negative' | 'mixed';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type BenchmarkCategory =
  | 'translation'
  | 'qa'
  | 'summarization'
  | 'instruction'
  | 'cultural'
  | 'codeswitch';

export type BenchmarkStatus = 'pending' | 'pass' | 'fail';

export type ActiveTab =
  | 'analyzer'
  | 'evaluator'
  | 'benchmark'
  | 'history'
  | 'methodology';

export interface DialectCue {
  id: string;
  token: string;
  normalized: string;
  dialect: DialectId;
  type: CueType;
  weight: number;
  start: number;
  end: number;
  explanationEn: string;
  explanationAr: string;
}

export interface DialectProbability {
  dialect: DialectId;
  score: number;
  probability: number; // 0..100
  cueCount: number;
}

export interface ReadabilityStats {
  charCount: number;
  wordCount: number;
  arabicWordCount: number;
  latinWordCount: number;
  sentenceCount: number;
  avgSentenceLength: number;
  avgWordLength: number;
  lexicalDiversity: number; // 0..100
  diacriticsRatio: number; // 0..100
  latinRatio: number; // 0..100
  punctuationCount: number;
}

export interface RadarScores {
  fluency: number;
  grammar: number;
  coherence: number;
  dialectAuthenticity: number;
  registerConsistency: number;
  culturalAppropriateness: number;
  overall: number;
}

export interface SentimentResult {
  label: SentimentLabel;
  polarity: number; // -100..100
  toneEn: string;
  toneAr: string;
  positiveHits: string[];
  negativeHits: string[];
}

export interface AnalysisResult {
  text: string;
  timestamp: string;
  predictedDialect: DialectId;
  confidence: number; // 0..100
  probabilities: DialectProbability[];
  register: RegisterId;
  registerPosition: number; // 0 = Formal MSA, 100 = Colloquial / Code-switch
  cues: DialectCue[];
  sentiment: SentimentResult;
  readability: ReadabilityStats;
  radar: RadarScores;
  isShortText: boolean;
}

export interface SampleText {
  id: string;
  dialect: DialectId;
  titleEn: string;
  titleAr: string;
  regionEn: string;
  regionAr: string;
  text: string;
}

export type RubricCriterionId =
  | 'accuracy'
  | 'fluency'
  | 'dialectMatch'
  | 'registerMatch'
  | 'safety'
  | 'helpfulness';

export type RubricScores = Record<RubricCriterionId, number>;

export interface RubricCriterionMeta {
  id: RubricCriterionId;
  weight: number; // sums to 100
}

export interface EvaluatorPairPreset {
  id: string;
  labelEn: string;
  labelAr: string;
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

export interface BenchmarkItem {
  id: string;
  category: BenchmarkCategory;
  dialect: DialectId;
  prompt: string;
  expectedBehaviorEn: string;
  expectedBehaviorAr: string;
  difficulty: Difficulty;
  demoScore: number; // baseline demo score 0..100
  sampleOutputA: string;
  sampleOutputB: string;
  modelAName: string;
  modelBName: string;
}

export interface SavedAnalysisRecord {
  id: string;
  kind: 'analysis';
  title: string;
  createdAt: string;
  isDemo?: boolean;
  result: AnalysisResult;
}

export interface SavedEvaluationRecord {
  id: string;
  kind: 'evaluation';
  title: string;
  createdAt: string;
  isDemo?: boolean;
  benchmarkId?: string;
  targetDialect: TargetDialectOption;
  prompt: string;
  reference: string;
  modelAName: string;
  modelBName: string;
  outputA: string;
  outputB: string;
  detectedDialectA: DialectId;
  detectedDialectB: DialectId;
  scoresA: RubricScores;
  scoresB: RubricScores;
  totalA: number;
  totalB: number;
  winner: 'A' | 'B' | 'tie';
  notes: string;
}

export type HistoryRecord = SavedAnalysisRecord | SavedEvaluationRecord;
