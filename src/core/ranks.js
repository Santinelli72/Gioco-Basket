/**
 * Coaching rank progression system.
 * Pure module — zero DOM dependencies.
 */

export const RANKS = [
  {
    id: 'rookie',
    minScore: 0,
    titolo: 'Portaborracce Tattico',
    badge: 'Rookie',
    motto: 'Almeno le borracce sono sempre fresche.',
  },
  {
    id: 'assistant',
    minScore: 300,
    titolo: 'Assistente Lavagnetta',
    badge: 'Assistant',
    motto: 'Hai già rotto due pennarelli, buon segno.',
  },
  {
    id: 'vice',
    minScore: 650,
    titolo: 'Vice Allenatore Furioso',
    badge: 'Vice Coach',
    motto: 'Un tecnico a partita è il minimo sindacale.',
  },
  {
    id: 'head',
    minScore: 1050,
    titolo: 'Capo Allenatore',
    badge: 'Head Coach',
    motto: 'Spogliatoio in pugno e timeout chirurgici.',
  },
  {
    id: 'hof',
    minScore: 1500,
    titolo: 'Hall of Fame',
    badge: 'Legend',
    motto: 'Ti intitolano il palazzetto e pure il parcheggio.',
  },
];

export function getRankForScore(score) {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (score >= rank.minScore) {
      current = rank;
    }
  }
  return current;
}

export function getNextRankProgress(score) {
  const current = getRankForScore(score);
  const currentIndex = RANKS.findIndex((r) => r.id === current.id);
  const next = RANKS[currentIndex + 1] || null;

  if (!next) {
    return {
      current,
      next: null,
      percent: 100,
      pointsToNext: 0,
    };
  }

  const span = next.minScore - current.minScore;
  const gained = Math.max(0, score - current.minScore);
  const percent = Math.min(100, Math.round((gained / span) * 100));

  return {
    current,
    next,
    percent,
    pointsToNext: Math.max(0, next.minScore - score),
  };
}
