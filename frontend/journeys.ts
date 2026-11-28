export const journeys = {
  bank: {
    title: 'A bank email', icon: '✉', description: 'Spot an urgent message and decide how to check it.',
    takeaways: ['Open your bank through your usual app or a bookmark you trust.', 'A deadline or threat can be a way to rush you. Pause and check the sender and the request.', 'Keep sign-in codes private. If you entered real details on a suspicious page, contact your bank through its official app or trusted phone number promptly.']
  },
  phone: {
    title: 'A family phone call', icon: '☎', description: 'Check who is calling before sharing details.',
    takeaways: ['Hang up and call on a number you already know.', 'If you cannot reach them, check with another person you trust.', 'Keep personal details and verification codes to yourself.']
  },
  quiz: {
    title: 'A personality quiz', icon: '?', description: 'Think about who can see the answers you share.',
    takeaways: ['A quiz can collect answers that help someone guess your security questions.', 'Skip questions about your first pet, school or other details you use to recover an account.', 'If you shared an answer you use for account recovery, review your recovery settings through the service directly.']
  },
  password: {
    title: 'A stronger password', icon: '⁕', description: 'Try three random words and practise signing in.',
    takeaways: ['Use a different password for each account. Three random words can make a password easier to remember.', 'A password manager can generate and store unique passwords for you.', 'Multi-factor authentication adds another check after your password. A passkey lets you sign in by unlocking your device with your face, fingerprint or PIN when the service supports it.']
  }
};

export type Journey = keyof typeof journeys;

export const words = [
  ['amber', 'anchor', 'apple', 'apron', 'badger', 'bamboo', 'basket', 'blossom', 'button', 'cactus', 'candle', 'carrot', 'castle', 'cherry', 'cloud', 'coral'],
  ['daisy', 'drum', 'eagle', 'fern', 'flute', 'forest', 'garden', 'goblet', 'hammer', 'harbour', 'hazel', 'hedge', 'island', 'jigsaw', 'kettle', 'kite'],
  ['lamp', 'lemon', 'marble', 'meadow', 'melon', 'moon', 'otter', 'pebble', 'pencil', 'piano', 'pillow', 'plum', 'quilt', 'river', 'spoon', 'willow']
];

