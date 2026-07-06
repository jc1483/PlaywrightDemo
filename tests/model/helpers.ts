export function uniqueEmail(prefix: string) {
  return `${prefix}-${Date.now()}@example.com`;
}

/**
 * Generate a random lowercase text string of the requested length.
 */
export function randomText(length: number) {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

/**
 * Generate a random numeric string of the requested length.
 */
export function randomNum(length: number) {
  const digits = '0123456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += digits.charAt(Math.floor(Math.random() * digits.length));
  }
  return out;
}
