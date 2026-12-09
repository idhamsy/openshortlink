/**
 * Copyright (c) 2025 OpenShort.link Contributors
 *
 * Licensed under the GNU Affero General Public License Version 3 (AGPL-3.0)
 * See LICENSE file or https://www.gnu.org/licenses/agpl-3.0.txt
 */

import { describe, it, expect, vi } from 'vitest';
import { hashIpAddress } from '../analytics';

const SALT = 'test-salt-0123456789abcdef';

function hexToText(hex: string): string {
  return Buffer.from(hex, 'hex').toString('utf8');
}

describe('hashIpAddress', () => {
  it('returns 16 lowercase hex chars', async () => {
    const hash = await hashIpAddress('190.25.123.45', SALT);
    expect(hash).toMatch(/^[0-9a-f]{16}$/);
  });

  it('cannot be decoded back to the IP or a prefix of it', async () => {
    const ip = '190.25.123.45';
    const hash = await hashIpAddress(ip, SALT);
    expect(hexToText(hash)).not.toContain('190.25');
    // The old implementation produced the hex of the first 8 characters.
    expect(hash).not.toBe(Buffer.from(ip.slice(0, 8)).toString('hex'));
  });

  it('gives different values for different IPs that share a prefix', async () => {
    const a = await hashIpAddress('190.25.123.45', SALT);
    const b = await hashIpAddress('190.25.199.7', SALT);
    expect(a).not.toBe(b);
  });

  it('gives different values for IPv6 addresses that share a prefix', async () => {
    const a = await hashIpAddress('2800:e2:1a80::1', SALT);
    const b = await hashIpAddress('2800:e2:1a80::2', SALT);
    expect(a).not.toBe(b);
  });

  it('is deterministic for the same IP and salt (unique visitors still work)', async () => {
    const a = await hashIpAddress('203.0.113.7', SALT);
    const b = await hashIpAddress('203.0.113.7', SALT);
    expect(a).toBe(b);
  });

  it('depends on the salt', async () => {
    const a = await hashIpAddress('203.0.113.7', SALT);
    const b = await hashIpAddress('203.0.113.7', 'another-salt');
    expect(a).not.toBe(b);
  });

  it('keeps "unknown" when the IP is missing', async () => {
    expect(await hashIpAddress('unknown', SALT)).toBe('unknown');
    expect(await hashIpAddress('', SALT)).toBe('unknown');
  });

  it('still hashes without a salt and warns once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const a = await hashIpAddress('198.51.100.1');
    await hashIpAddress('198.51.100.2');
    expect(a).toMatch(/^[0-9a-f]{16}$/);
    expect(hexToText(a)).not.toContain('198.51');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
