import crypto from 'node:crypto';
import Team from '../models/Team.js';

/**
 * Generate a unique readable team invite code like TP-7F2K9A.
 */
export async function generateUniqueInviteCode() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const code = `TP-${suffix}`;
    const exists = await Team.exists({ inviteCode: code });
    if (!exists) return code;
  }
  return `TP-${Date.now().toString(36).toUpperCase()}`;
}
