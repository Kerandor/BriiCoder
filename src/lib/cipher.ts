export type ThemeMode = 'paper' | 'dev' | 'hydra';
export type TabId = 'translate' | 'practice' | 'font' | 'key';

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Exact 4-column layout from the original handwritten BriiCoder card */
export const CARD_COLUMNS: string[][] = [
  ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  ['H', 'I', 'J', 'K', 'L', 'M', 'N'],
  ['O', 'P', 'Q', 'R', 'S', 'T', 'U'],
  ['V', 'W', 'X', 'Y', 'Z'],
];

export const DIGITS = '0123456789'.split('');

export const SYMBOL_ROWS = [
  '.', ',', ':', ';', '!', '?', "'", '"', '-', '_', '(', ')', '[', ']', '{', '}',
  '/', '\\', '|', '+', '=', '*', '<', '>', '~', '^', '#', '&', '@', '$', '%', '☆', '★', '♥',
];

export interface PracticeWord {
  word: string;
  hint: string;
}

export const PRACTICE_WORDS: PracticeWord[] = [
  { word: 'TOAD', hint: 'Inside joke' },
  { word: 'SWEETIE', hint: 'Inside joke' },
  { word: 'KEVDOG', hint: 'Inside joke' },
  { word: 'LOVE', hint: 'Classic note word' },
  { word: 'STAR', hint: 'Flanks the title' },
  { word: 'COZY', hint: 'Good vibes' },
  { word: 'HEART', hint: 'Cute note' },
  { word: 'ALWAYS', hint: 'Classic note word' },
  { word: 'COFFEE', hint: 'Dev fuel' },
  { word: 'DEPLOY', hint: 'Dev life' },
  { word: 'COMMIT', hint: 'Git life' },
  { word: 'SYNTAX', hint: 'Dev life' },
  { word: 'DEBUG', hint: 'Dev life' },
  { word: 'BRANCH', hint: 'Git life' },
  { word: 'SHIP IT', hint: 'Dev life' },
  { word: 'SECRET', hint: 'Cipher theme' },
  { word: 'HYDRA', hint: 'Glitchy secret' },
  { word: 'MAGIC', hint: 'Sparkles' },
  { word: 'NOTE', hint: 'Paper card' },
  { word: 'HELLO', hint: 'Greeting' },
  { word: 'SNACK', hint: 'Important' },
  { word: 'PIXEL', hint: 'Creative coding' },
];

/**
 * Welcome messages shown as the default translator starter note.
 * Add more strings here later and one will be chosen at random on each site visit!
 */
export const WELCOME_MESSAGES: string[] = [
  'I love you, sweetie! ☆',
];

export function pickWelcomeMessage(): string {
  if (WELCOME_MESSAGES.length === 0) return 'Hello, BriiCoder! ☆';
  const idx = Math.floor(Math.random() * WELCOME_MESSAGES.length);
  return WELCOME_MESSAGES[idx];
}
