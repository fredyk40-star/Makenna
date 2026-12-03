import { afterEach, describe, expect, it, vi } from 'vitest';
import { decryptDeveloperBackup, encryptDeveloperBackup } from '../../api/_lib/developer-backup-crypto.js';

describe('encrypted developer backups', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('round-trips backup payloads without storing plaintext', () => {
    vi.stubEnv('DEVELOPER_BACKUP_ENCRYPTION_KEY', 'a'.repeat(64));
    const value = { version: 1, childAccounts: [{ child_id: 'kid1' }], trashBin: [] };

    const encrypted = encryptDeveloperBackup(value);

    expect(encrypted.encrypted_payload).not.toContain('kid1');
    expect(decryptDeveloperBackup(encrypted)).toEqual(value);
  });

  it('rejects tampered encrypted backup data', () => {
    vi.stubEnv('DEVELOPER_BACKUP_ENCRYPTION_KEY', 'b'.repeat(64));
    const encrypted = encryptDeveloperBackup({ version: 1 });
    const payload = Buffer.from(encrypted.encrypted_payload, 'base64');
    payload[0] ^= 1;

    expect(() => decryptDeveloperBackup({
      ...encrypted,
      encrypted_payload: payload.toString('base64'),
    })).toThrow('This backup cannot be decrypted or has been corrupted.');
  });

  it('fails explicitly when the server encryption key is missing', () => {
    vi.stubEnv('DEVELOPER_BACKUP_ENCRYPTION_KEY', '');

    expect(() => encryptDeveloperBackup({ version: 1 })).toThrow(
      'DEVELOPER_BACKUP_ENCRYPTION_KEY must be configured',
    );
  });
});
