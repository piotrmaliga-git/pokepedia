import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ContactNotConfiguredError, sendContactMessage } from './contact';

const message = { email: 'ash@pallet.town', subject: 'Hello', message: 'A long enough message' };

describe('contact service', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends the contact fields to the server endpoint', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });

    await sendContactMessage(message);

    expect(fetchMock).toHaveBeenCalledWith('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(message),
    });
  });

  it('reports an unconfigured endpoint', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 });
    await expect(sendContactMessage(message)).rejects.toBeInstanceOf(ContactNotConfiguredError);
  });

  it('reports an HTTP failure', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 429 });
    await expect(sendContactMessage(message)).rejects.toThrow('Contact form request failed (429).');
  });

  it.each([{ success: false }, {}, null])('rejects an unconfirmed submission', async result => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => result });
    await expect(sendContactMessage(message)).rejects.toThrow(
      'Contact form submission was not accepted.'
    );
  });

  it('reports a network failure', async () => {
    const failure = new Error('Network error');
    fetchMock.mockRejectedValue(failure);
    await expect(sendContactMessage(message)).rejects.toBe(failure);
  });
});
