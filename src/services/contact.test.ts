import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ send: vi.fn() }));

vi.mock('@emailjs/browser', () => ({ default: { send: mocks.send } }));

import { ContactNotConfiguredError, sendContactMessage } from '@/services/contact';

const message = { email: 'ash@pallet.town', subject: 'Hello', message: 'A long enough message' };

describe('contact service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  const configure = () => {
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 'service_x');
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 'template_x');
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'public_x');
  };

  it('sends via EmailJS with the configured ids, params and public key', async () => {
    configure();
    mocks.send.mockResolvedValue({ status: 200, text: 'OK' });

    await sendContactMessage(message);

    expect(mocks.send).toHaveBeenCalledWith(
      'service_x',
      'template_x',
      { from_email: 'ash@pallet.town', subject: 'Hello', message: 'A long enough message' },
      'public_x'
    );
  });

  it.each(['VITE_EMAILJS_SERVICE_ID', 'VITE_EMAILJS_TEMPLATE_ID', 'VITE_EMAILJS_PUBLIC_KEY'])(
    'throws a not-configured error without calling EmailJS when %s is missing',
    async name => {
      configure();
      vi.stubEnv(name, '');

      await expect(sendContactMessage(message)).rejects.toBeInstanceOf(ContactNotConfiguredError);
      expect(mocks.send).not.toHaveBeenCalled();
    }
  );

  it('reports EmailJS failures to the caller', async () => {
    configure();
    const failure = { status: 400, text: 'Bad request' };
    mocks.send.mockRejectedValue(failure);

    await expect(sendContactMessage(message)).rejects.toBe(failure);
  });
});
