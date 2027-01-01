import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import contact from '../../../api/contact';

const message = { email: 'ash@pallet.town', subject: 'Hello', message: 'A long enough message' };
const request = (body: unknown) =>
  new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('contact API', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv('WEB3FORMS_ACCESS_KEY', 'server-key');
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('forwards only contact fields and the server key to Web3Forms', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    const response = await contact.fetch(request({ ...message, access_key: 'attacker-key' }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });
    expect(fetchMock).toHaveBeenCalledWith('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: 'server-key', ...message }),
    });
  });

  it('reports missing configuration without contacting Web3Forms', async () => {
    vi.stubEnv('WEB3FORMS_ACCESS_KEY', '');
    const response = await contact.fetch(request(message));
    expect(response.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects unsupported methods and invalid input', async () => {
    expect((await contact.fetch(new Request('http://localhost/api/contact'))).status).toBe(405);
    expect((await contact.fetch(request({ ...message, email: 'invalid' }))).status).toBe(400);
    expect((await contact.fetch(request({ ...message, message: '  ' }))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('accepts and forwards a short nonempty message', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    const response = await contact.fetch(request({ ...message, message: 'Hi' }));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.web3forms.com/submit',
      expect.objectContaining({
        body: JSON.stringify({ access_key: 'server-key', ...message, message: 'Hi' }),
      })
    );
  });

  it.each([
    { ok: false, status: 429 },
    { ok: true, json: async () => ({ success: false }) },
  ])('does not expose upstream failure details', async upstream => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    fetchMock.mockResolvedValue(upstream);
    const response = await contact.fetch(request(message));
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'SUBMISSION_FAILED' });
  });

  it('reports network errors without exposing the access key', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    fetchMock.mockRejectedValue(new Error('server-key'));
    const response = await contact.fetch(request(message));
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'SUBMISSION_FAILED' });
  });
});
