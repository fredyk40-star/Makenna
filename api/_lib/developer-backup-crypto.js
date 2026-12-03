import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { HttpError } from './http.js';

const KEY_ENV = 'DEVELOPER_BACKUP_ENCRYPTION_KEY';

const getKey = () => {
  const value = process.env[KEY_ENV] || '';
  if (!/^[\da-f]{64}$/i.test(value)) {
    throw new HttpError(503, `${KEY_ENV} must be configured as a 64-character hexadecimal key.`);
  }
  return Buffer.from(value, 'hex');
};

export function encryptDeveloperBackup(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(value), 'utf8'),
    cipher.final(),
  ]);
  return {
    encrypted_payload: encrypted.toString('base64'),
    encryption_iv: iv.toString('base64'),
    auth_tag: cipher.getAuthTag().toString('base64'),
  };
}

export function decryptDeveloperBackup(row) {
  try {
    const decipher = createDecipheriv(
      'aes-256-gcm',
      getKey(),
      Buffer.from(row.encryption_iv, 'base64'),
    );
    decipher.setAuthTag(Buffer.from(row.auth_tag, 'base64'));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(row.encrypted_payload, 'base64')),
      decipher.final(),
    ]).toString('utf8');
    return JSON.parse(plaintext);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(422, 'This backup cannot be decrypted or has been corrupted.');
  }
}
