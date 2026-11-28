import type { Journey } from '../journeys';

export const categories = [
  { id: 'everyday', label: 'Everyday practice', journeys: ['phone', 'signup', 'mfa', 'bank'] },
  { id: 'more', label: 'More to explore', journeys: ['recovery', 'quiz', 'shopping', 'permissions'] },
] as const satisfies readonly { id: string; label: string; journeys: readonly Journey[] }[];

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
