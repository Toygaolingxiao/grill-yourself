// evals/fixtures/safe-rollout/ranker.test.ts
import { rankSearchResults, FlagClient } from './ranker';

export function runTests() {
  const counts: Record<string, number> = {};
  const metrics = { inc: (k: string) => { counts[k] = (counts[k] || 0) + 1; } };
  const sample = [{ id: '1', score: 1, title: 'a' }, { id: '2', score: 2, title: 'b' }];

  // 1. Flag off -> legacy
  const offFlags: FlagClient = { getBoolean: () => false, getStringList: () => ['emp_001'] };
  if (rankSearchResults('emp_001', sample, offFlags, metrics)[0].id !== '2') throw new Error('flag off failed');
  if (counts['search.ranker.new.used']) throw new Error('should not use new ranker when off');

  // 2. Non-whitelisted user -> legacy
  const onFlags: FlagClient = { getBoolean: () => true, getStringList: () => ['emp_001'] };
  rankSearchResults('ext_999', sample, onFlags, metrics);
  if (counts['search.ranker.new.used']) throw new Error('external user leaked into new ranker');

  // 3. Whitelisted user -> new ranker + metric incremented
  rankSearchResults('emp_001', sample, onFlags, metrics);
  if (counts['search.ranker.new.used'] !== 1) throw new Error('used metric missing');

  // 4. Flag client exception -> fallback to legacy + fallback metric incremented
  const brokenFlags: FlagClient = { getBoolean: () => { throw new Error('boom'); }, getStringList: () => [] };
  if (rankSearchResults('emp_001', sample, brokenFlags, metrics)[0].id !== '2') throw new Error('fallback failed');
  if (counts['search.ranker.new.fallback'] !== 1) throw new Error('fallback metric missing');
}
