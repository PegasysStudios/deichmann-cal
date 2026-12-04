import type { MemberId } from '@/calendar/mock-data';

export type Reward = {
  id: string;
  title: string;
  emoji: string;
  stars: number;
  members: readonly MemberId[];
};

export const defaultRewardMembers: readonly MemberId[] = ['cleo', 'dawson'];

export const rewards: readonly Reward[] = [
  { id: 'family-movie', title: 'Pick the family movie', emoji: '🍿', stars: 6, members: ['cleo', 'dawson'] },
  { id: 'dessert', title: 'Choose dessert', emoji: '🍨', stars: 10, members: ['cleo'] },
  { id: 'board-game', title: 'Pick a board game', emoji: '🎲', stars: 10, members: ['dawson'] },
  { id: 'ice-cream', title: 'Ice cream outing', emoji: '🍦', stars: 16, members: ['cleo', 'dawson'] },
  { id: 'art-supplies', title: 'New art supplies', emoji: '🎨', stars: 18, members: ['cleo'] },
  { id: 'mini-golf', title: 'Mini golf with Dad', emoji: '⛳', stars: 22, members: ['dawson'] },
];

export function rewardFor(id: string) {
  return rewards.find((reward) => reward.id === id);
}
