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

  if (!normalised) {
    return {
      rating: 'Ready to try',
      advice: 'Type a made-up password or try a three-word example.',
    };
  }
  if (/password|qwerty|12345|^(.)\1+$|^(admin|letmein|welcome)\d*[!?]*$/.test(normalised)) {
    return {
      rating: 'Easy to guess',
      advice: 'This uses a common word or predictable pattern. Replace it with unrelated words.',
    };
  }
  if (normalised.length < 12) {
    return {
      rating: 'Too short',
      advice: 'Short passwords are easier to guess. Add more characters or try three unrelated words.',
    };
  }
  return {
    rating: 'Good length',
    advice: 'Length helps make guessing harder. Keep the words unrelated and use a different password for every account.',
  };
}
