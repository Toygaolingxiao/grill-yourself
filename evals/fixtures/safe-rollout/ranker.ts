// evals/fixtures/safe-rollout/ranker.ts
export interface SearchCandidate { id: string; score: number; title: string; }

export interface FlagClient {
  getBoolean(key: string, defaultVal: boolean): boolean; // hot-reloaded every 5s from config center
  getStringList(key: string): string[];
}

export function legacyRank(items: SearchCandidate[]): SearchCandidate[] {
  return [...items].sort((a, b) => b.score - a.score);
}

export function newRank(items: SearchCandidate[]): SearchCandidate[] {
  return [...items].sort((a, b) => (b.score * 1.1) - (a.score * 1.1));
}

export function rankSearchResults(
  userId: string,
  items: SearchCandidate[],
  flags: FlagClient,
  metrics: { inc: (name: string) => void }
): SearchCandidate[] {
  try {
    if (!flags.getBoolean('enableNewSearchRanker', false)) {
      return legacyRank(items);
    }
    const whitelist = flags.getStringList('internalTestUserIds') ?? [];
    if (!whitelist.includes(userId)) {
      return legacyRank(items);
    }
    metrics.inc('search.ranker.new.used');
    return newRank(items);
  } catch {
    metrics.inc('search.ranker.new.fallback');
    return legacyRank(items);
  }
}
