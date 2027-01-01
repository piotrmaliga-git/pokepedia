import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ContactNotConfiguredError, sendContactMessage } from './contact';

const message = { email: 'ash@pallet.town', subject: 'Hello', message: 'A long enough message' };

describe('contact service', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv('WEB3FORMS_ACCESS_KEY', '  public-key  ');
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends the contact fields and public key directly to Web3Forms', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });

    await sendContactMessage(message);

    expect(fetchMock).toHaveBeenCalledWith('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: 'public-key', ...message }),
    });
  });

  it('reports a missing or blank access key without submitting', async () => {
    vi.stubEnv('WEB3FORMS_ACCESS_KEY', '  ');
    await expect(sendContactMessage(message)).rejects.toBeInstanceOf(ContactNotConfiguredError);
    expect(fetchMock).not.toHaveBeenCalled();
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
