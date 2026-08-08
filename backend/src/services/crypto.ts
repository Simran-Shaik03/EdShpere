import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
// In production, this must be a 32-byte (256-bit) hex string provided via env vars
// We'll use a hardcoded fallback for local development if not provided
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const IV_LENGTH = 16;

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  // Format: iv:authTag:encryptedData
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

export function decrypt(text: string): string {
  const parts = text.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted text format');
  }
  
  const ivHex = parts[0] as string;
  const authTagHex = parts[1] as string;
  const encryptedText = parts[2] as string;
  
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  
  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  decipher.setAuthTag(authTag);
  
  const decrypted1 = decipher.update(encryptedText, 'hex', 'utf8');
  const decrypted2 = decipher.final('utf8');
  
  return decrypted1 + decrypted2;
}

/**
 * Masks an API key for safe display: shows first 6 and last 4 chars only.
 * e.g. "sk-abc1••••••••xyz9"
 */
export function maskKey(key: string): string {
  if (!key || key.length < 10) return '••••••••';
  return `${key.slice(0, 6)}••••••••${key.slice(-4)}`;
}
