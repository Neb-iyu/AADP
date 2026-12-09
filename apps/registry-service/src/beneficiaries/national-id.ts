import { createHash } from 'node:crypto';

/**
 * Hashes a national ID before it is persisted.
 *
 * The raw ID must never reach the database or leave the request handler. IDs
 * are trimmed so harmless whitespace does not produce a different hash.
 */
export function hashNationalId(nationalId: string): string {
  return createHash('sha256').update(nationalId.trim()).digest('hex');
}
