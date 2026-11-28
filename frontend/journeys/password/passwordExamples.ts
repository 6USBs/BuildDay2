const words = [
  [
    'amber',
    'anchor',
    'apple',
    'apron',
    'badger',
    'bamboo',
    'basket',
    'blossom',
    'button',
    'cactus',
    'candle',
    'carrot',
    'castle',
    'cherry',
    'cloud',
    'coral',
  ],
  [
    'daisy',
    'drum',
    'eagle',
    'fern',
    'flute',
    'forest',
    'garden',
    'goblet',
    'hammer',
    'harbour',
    'hazel',
    'hedge',
    'island',
    'jigsaw',
    'kettle',
    'kite',
  ],
  [
    'lamp',
    'lemon',
    'marble',
    'meadow',
    'melon',
    'moon',
    'otter',
    'pebble',
    'pencil',
    'piano',
    'pillow',
    'plum',
    'quilt',
    'river',
    'spoon',
    'willow',
  ],
];

export function samplePassword() {
  const picks = crypto.getRandomValues(new Uint8Array(words.length));
  return words.map((list, i) => list[picks[i] % list.length]).join('-');
}

export function passwordFeedback(password: string) {
  const normalised = password.trim().toLowerCase();
  if (!normalised) return 'Type an example to get feedback.';
  if (/password|qwerty|12345|^(.)\1+$/.test(normalised))
    return 'Easy to guess. Try unrelated words instead of common patterns.';
  if (password.length < 12)
    return 'Short example. Try a longer password made from three unrelated words.';
  return 'Good length. Choose unrelated words and use a different password for every account.';
}
