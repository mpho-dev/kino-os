export interface T9KeySpec {
  key: string;
  letters: string;
  chars: string[];
}

export const T9_KEYS: T9KeySpec[] = [
  { key: '1', letters: '.,?!', chars: ['.', ',', '?', '!', '1'] },
  { key: '2', letters: 'ABC', chars: ['a', 'b', 'c', '2'] },
  { key: '3', letters: 'DEF', chars: ['d', 'e', 'f', '3'] },
  { key: '4', letters: 'GHI', chars: ['g', 'h', 'i', '4'] },
  { key: '5', letters: 'JKL', chars: ['j', 'k', 'l', '5'] },
  { key: '6', letters: 'MNO', chars: ['m', 'n', 'o', '6'] },
  { key: '7', letters: 'PQRS', chars: ['p', 'q', 'r', 's', '7'] },
  { key: '8', letters: 'TUV', chars: ['t', 'u', 'v', '8'] },
  { key: '9', letters: 'WXYZ', chars: ['w', 'x', 'y', 'z', '9'] },
  { key: '*', letters: 'Del', chars: [] },
  { key: '0', letters: 'Space', chars: [' ', '0'] },
  { key: '#', letters: 'Case', chars: [] },
];

export const T9_MAP: Record<string, string[]> = Object.fromEntries(
  T9_KEYS.map((item) => [item.key, item.chars]),
);
