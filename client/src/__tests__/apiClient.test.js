import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { cwd } from 'node:process';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../services/apiClient.js';

describe('apiClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses same-origin credentials, JSON and the CSRF header', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { ok: true } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(
      apiClient.post('/auth/login', { email: 'x', password: 'y' }),
    ).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/auth/login',
      expect.objectContaining({
        credentials: 'include',
        method: 'POST',
        headers: expect.objectContaining({
          'X-Requested-With': 'XMLHttpRequest',
        }),
      }),
    );
  });

  it('normalizes a server error envelope', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Invalid email or password.',
            requestId: 'request-1',
          },
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    );

    await expect(apiClient.post('/auth/login', {})).rejects.toMatchObject({
      name: 'ApiError',
      code: 'UNAUTHORIZED',
      message: 'Invalid email or password.',
      requestId: 'request-1',
    });
  });

  it('throws a typed error for network failures', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await expect(apiClient.get('/auth/me')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server.',
    });
  });

  it('never imports a Supabase client package in browser source', () => {
    const sourceRoot = resolve(cwd(), 'src');

    function collectFiles(directory) {
      return readdirSync(directory).flatMap((name) => {
        const path = resolve(directory, name);
        if (statSync(path).isDirectory()) return collectFiles(path);
        return path;
      });
    }

    const imports = collectFiles(sourceRoot)
      .filter(
        (path) =>
          /\.(js|jsx)$/.test(path) &&
          !path.includes(`${resolve(sourceRoot, '__tests__')}`),
      )
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n');

    expect(imports).not.toMatch(/@supabase\/supabase-js|supabase-js/);
  });
});
