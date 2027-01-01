export type RankCode = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export interface RankTier {
  code: RankCode;
  label: string;
  minPoints: number;
  color: string;
  bgColor: string;
  benefits: string[];
}

export const RANK_LADDER: RankTier[] = [
  {
    code: 'F',
    label: 'Initiate',
    minPoints: 0,
    color: '#64748B',
    bgColor: '#F1F5F9',
    benefits: ['Access to public Quest Board', 'Create Guild profile', 'Join Guild Hall discussions'],
  },
  {
    code: 'E',
    label: 'Apprentice',
    minPoints: 100,
    color: '#0EA5E9',
    bgColor: '#E0F2FE',
    benefits: ['Priority quest recommendations', 'Party formation eligibility', 'Verified trust badge boost'],
  },
  {
    code: 'D',
    label: 'Challenger',
    minPoints: 250,
    color: '#16A34A',
    bgColor: '#DCFCE7',
    benefits: ['Access to mid-tier quests', 'Enhanced profile visibility', 'Eligible to lead small parties'],
  },
  {
    code: 'C',
    label: 'Specialist',
    minPoints: 500,
    color: '#2563EB',
    bgColor: '#DBEAFE',
    benefits: ['Access to specialist quests', 'Featured in talent search', 'Faster escrow release tier'],
  },
  {
    code: 'B',
    label: 'Veteran',
    minPoints: 1000,
    color: '#7C3AED',
    bgColor: '#F3E8FF',
    benefits: ['Enterprise quest invitations', 'Reduced platform fee tier', 'Dedicated dispute priority'],
  },
  {
    code: 'A',
    label: 'Master',
    minPoints: 2000,
    color: '#D97706',
    bgColor: '#FEF3C7',
    benefits: ['Top search placement', 'Lead multi-skill parties', 'Direct client retainers'],
  },
  {
    code: 'S',
    label: 'Grandmaster',
    minPoints: 5000,
    color: '#DC2626',
    bgColor: '#FEE2E2',
    benefits: ['VIP Guild badge', 'Early access to flagship quests', 'Priority support desk'],
  },
  {
    code: 'SS',
    label: 'Mythic',
    minPoints: 10000,
    color: '#9333EA',
    bgColor: '#F3E8FF',
    benefits: ['Executive Guild Council invite', 'Custom partnership terms', 'Premium brand spotlight'],
  },
  {
    code: 'SSS',
    label: 'Legend',
    minPoints: 20000,
    color: '#103CA4',
    bgColor: '#DBEAFE',
    benefits: ['Highest platform prestige', 'Zero-wait verified payouts', 'Lifetime Guild Hall emblem'],
  },
];

export const TRUST_RANK_MIN: Record<RankCode, number> = {
  F: 0,
  E: 100,
  D: 250,
  C: 500,
  B: 1000,
  A: 2000,
  S: 5000,
  SS: 10000,
  SSS: 20000,
};

export function getRankForPoints(points: number): RankTier {
  const safePoints = Number.isFinite(points) ? Math.max(0, points) : 0;
  let current = RANK_LADDER[0];
  for (const tier of RANK_LADDER) {
    if (safePoints >= tier.minPoints) {
      current = tier;
    } else {
      break;
    }
  }
  return current;
}

export function getNextRank(points: number): RankTier | null {
  const current = getRankForPoints(points);
  const idx = RANK_LADDER.findIndex((t) => t.code === current.code);
  return idx >= 0 && idx < RANK_LADDER.length - 1 ? RANK_LADDER[idx + 1] : null;
}

export function getRankProgress(points: number): {
  current: RankTier;
  next: RankTier | null;
  progress: number;
  pointsNeeded: number;
} {
  const safePoints = Number.isFinite(points) ? Math.max(0, points) : 0;
  const current = getRankForPoints(safePoints);
  const next = getNextRank(safePoints);
  if (!next) {
    return { current, next: null, progress: 1, pointsNeeded: 0 };
  }
  const span = next.minPoints - current.minPoints;
  const earned = safePoints - current.minPoints;
  return {
    current,
    next,
    progress: span > 0 ? Math.min(1, Math.max(0, earned / span)) : 0,
    pointsNeeded: Math.max(0, next.minPoints - safePoints),
  };
}

export const TRUST_MILESTONES_INFO = [
  { label: 'Email Verified', points: 10, description: 'Confirm your TechGuild email address' },
  { label: 'Profile Completed', points: 20, description: 'Complete all profile wizard steps' },
  { label: 'Identity Verified', points: 40, description: 'Complete KYC identity or business verification' },
  { label: 'First Quest / Proposal', points: 30, description: 'Submit your first quest proposal or post a quest' },
  { label: 'First Project Finished', points: 15, description: 'Successfully complete your first quest' },
  { label: 'Positive Client Review', points: 25, description: 'Earn a verified positive review' },
  { label: 'On-time Delivery', points: 10, description: 'Deliver milestones on schedule' },
  { label: 'Multiple Projects', points: 30, description: 'Complete multiple quests with strong ratings' },
] as const;
