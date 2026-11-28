import type { Journey } from '../journeys';

export const categories = [
  { id: 'accounts', label: 'Accounts and sign-in', journeys: ['signup', 'mfa', 'recovery'] },
  { id: 'scams', label: 'Spotting scams', journeys: ['phone', 'bank', 'shopping'] },
  { id: 'privacy', label: 'Privacy and sharing', journeys: ['quiz', 'permissions'] },
] as const satisfies readonly { id: string; label: string; journeys: readonly Journey[] }[];

export const cardTitles: Record<Journey, string> = {
  phone: 'Checking a suspicious call',
  signup: 'Account creation and Strong passwords',
  mfa: 'Using a sign-in code',
  bank: 'Checking an urgent email',
  recovery: 'Resetting a forgotten password',
  quiz: 'Deciding what to share online',
  shopping: 'Spotting a shopping scam',
  permissions: 'Managing app permissions',
};
