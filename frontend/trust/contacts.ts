export type TrustedContact = {
  name: string;
  email: string;
  phone: string;
};

export const exampleContacts: readonly TrustedContact[] = [
  { name: 'Sam', email: 'sam@example.invalid', phone: '07700 900123' },
  { name: 'Alder Bank', email: 'help@alder.example.invalid', phone: '07700 900234' },
  { name: 'Fern Bank', email: 'help@fern.example.invalid', phone: '07700 900345' },
];

export const unknownCallerNumbers = ['07700 900901', '07700 900902'] as const;

export function readPracticeContact(fields: FormData): TrustedContact {
  const name = String(fields.get('name') ?? '').trim();
  const email = String(fields.get('email') ?? '')
    .trim()
    .toLowerCase();
  const digits = String(fields.get('phone') ?? '').replace(/[\s()-]/g, '');

  if (!name) throw new Error('Enter a made-up name.');
  if (!email && !digits) throw new Error('Enter a practice email address or phone number.');
  if (email && !/^[^\s@]+@[^\s@]+\.invalid$/.test(email)) {
    throw new Error('Use a practice address ending in .invalid, such as sam@example.invalid.');
  }
  if (digits && !/^07700900\d{3}$/.test(digits)) {
    throw new Error('Use a practice number such as 07700 900123.');
  }

  return { name, email, phone: digits ? `${digits.slice(0, 5)} ${digits.slice(5)}` : '' };
}
