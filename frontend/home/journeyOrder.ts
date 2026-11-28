import type { Journey } from '../journeys';

export const categories = [
  { label: 'Start here', journeys: ['phone', 'signup', 'mfa', 'bank'] },
  { label: 'Follow-ups', journeys: ['recovery', 'quiz', 'shopping', 'permissions'] },
] as const satisfies readonly { label: string; journeys: readonly Journey[] }[];

export const journeyOrder: Journey[] = categories.flatMap(
  (category): readonly Journey[] => category.journeys,
);

export const cardTitles: Record<Journey, string> = {
  phone: 'Voice call',
  signup: 'Sign up',
  mfa: 'Sign-in code',
  bank: 'Urgent email',
  recovery: 'Reset password',
  quiz: 'Quiz privacy',
  shopping: 'Shopping scams',
  permissions: 'App permissions',
};
