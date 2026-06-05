// ─── Codeforces domain ───────────────────────────────────────────────────────

export interface CFProfile {
  handle: string;
  rating: number;
  maxRating: number;
  rank: string;
  maxRank: string;
  avatar: string;
  titlePhoto: string;
}

export interface CFStats {
  totalSolved: number;
  totalSubmissions: number;
  acRate: number;
}

export interface TagStat {
  tag: string;
  solved: number;
  attempted: number;
  acRate: number;
  isWeak: boolean;
}

export interface RatingBucket {
  bucket: string; // e.g. "800-999"
  count: number;
}

export interface VerdictStat {
  verdict: string; // "OK" | "WRONG_ANSWER" | "TIME_LIMIT_EXCEEDED" | ...
  count: number;
}

export interface RatingHistoryEntry {
  contestId: number;
  contestName: string;
  handle: string;
  rank: number;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
}

export interface AnalysisPayload {
  profile: CFProfile;
  stats: CFStats;
  tags: TagStat[];
  ratingBuckets: RatingBucket[];
  verdicts: VerdictStat[];
  ratingHistory: RatingHistoryEntry[];
}

// ─── AI suggestions ──────────────────────────────────────────────────────────

export interface AIWeakTag {
  tag: string;
  reason: string;
  studyTip: string;
  suggestedRating: number;
}

export interface TwoWeekPlanItem {
  day: number;
  focus: string;
  task: string;
  problemCount: number;
}

export interface AISuggestions {
  weakTags: AIWeakTag[];
  strongTags: string[];
  recommendedProblemRating: { min: number; max: number };
  contestStrategy: string;
  practiceRoutine: string;
  twoWeekPlan: TwoWeekPlanItem[];
  overallAdvice: string;
  isFallback?: boolean;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  cfHandle?: string;
  friends: string[];
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  cfHandle?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

// ─── History ─────────────────────────────────────────────────────────────────

export interface LookupHistory {
  id: string;
  handle: string;
  createdAt: string;
}

// ─── API response envelope ───────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  statusCode: number;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
