// ─── Codeforces API raw shapes ────────────────────────────────────────────────

export interface CFUser {
  handle: string;
  email?: string;
  rating: number;
  maxRating: number;
  rank: string;
  maxRank: string;
  avatar: string;
  titlePhoto: string;
}

export interface CFProblem {
  contestId?: number;
  problemsetName?: string;
  index: string;
  name: string;
  type: string;
  rating?: number;
  tags: string[];
}

export interface CFSubmission {
  id: number;
  contestId?: number;
  creationTimeSeconds: number;
  problem: CFProblem;
  author: { members: { handle: string }[]; participantType: string };
  programmingLanguage: string;
  verdict?: string;
  testset: string;
  passedTestCount: number;
  timeConsumedMillis: number;
  memoryConsumedBytes: number;
}

export interface CFRatingChange {
  contestId: number;
  contestName: string;
  handle: string;
  rank: number;
  ratingUpdateTimeSeconds: number;
  oldRating: number;
  newRating: number;
}

// ─── Computed analysis shapes ─────────────────────────────────────────────────

export interface TagStat {
  tag: string;
  solved: number;
  attempted: number;
  acRate: number;
  isWeak: boolean;
}

export interface RatingBucket {
  bucket: string;
  count: number;
}

export interface VerdictStat {
  verdict: string;
  count: number;
}

export interface AnalysisPayload {
  profile: {
    handle: string;
    rating: number;
    maxRating: number;
    rank: string;
    maxRank: string;
    avatar: string;
    titlePhoto: string;
  };
  stats: {
    totalSolved: number;
    totalSubmissions: number;
    acRate: number;
  };
  tags: TagStat[];
  ratingBuckets: RatingBucket[];
  verdicts: VerdictStat[];
  ratingHistory: CFRatingChange[];
}
