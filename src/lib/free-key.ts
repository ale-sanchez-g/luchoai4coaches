export const FREE_QUESTION_LIMIT = 5;
// Plans are counted apart from questions so a coach who chats can still get a plan.
export const FREE_PLAN_LIMIT = 2;

// Not a secret: it only keeps the key out of plain-text scans of the published bundle. Anyone
// can still read the key in their browser, so restrict it in Google AI Studio (see docs).
const SALT = 'luchoai-free-questions';

function xor(text: string): string {
  return Array.from(text, (ch, i) =>
    String.fromCharCode(ch.charCodeAt(0) ^ SALT.charCodeAt(i % SALT.length)),
  ).join('');
}

// A Google AI Studio key: "AIza" and 35 more letters, digits, "-" or "_".
const GEMINI_KEY_SHAPE = /^AIza[0-9A-Za-z_-]{35}$/;

/**
 * Build-time: the key as Google expects it. A secret pasted with a trailing newline, spaces or
 * quotes around it is otherwise baked in as is, and Google answers "API key not valid".
 */
export function cleanFreeKey(raw: string | undefined): string {
  return (raw ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

/** Build-time: why a key cannot be a Gemini key, without repeating any of it; null if it can. */
export function describeBadFreeKey(key: string): string | null {
  if (!key || GEMINI_KEY_SHAPE.test(key)) return null;
  if (!key.startsWith('AIza')) return 'it does not start with "AIza"';
  if (key.length !== 39) return `it is ${key.length} characters long, not 39`;
  return 'it holds a character other than letters, digits, "-" or "_"';
}

/** Build-time: turns the deploy secret into the value baked into the static bundle. */
export function encodeFreeKey(plain: string): string {
  return plain ? btoa(xor(plain)) : '';
}

/** Run-time: returns the baked-in key, or null when this build was made without one. */
export function decodeFreeKey(encoded: string | undefined): string | null {
  if (!encoded) return null;
  try {
    return xor(atob(encoded));
  } catch {
    return null;
  }
}

export function getFreeKey(): string | null {
  return decodeFreeKey(process.env.NEXT_PUBLIC_FREE_KEY_ENC);
}
