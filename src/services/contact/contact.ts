import type { ContactMessage } from '@/common/types/contact';

export const NOT_CONFIGURED_MESSAGE =
  'Contact form is not configured. Please try again later or reach out another way.';

export class ContactNotConfiguredError extends Error {
  constructor() {
    super(NOT_CONFIGURED_MESSAGE);
    this.name = 'ContactNotConfiguredError';
  }
}

export const sendContactMessage = async ({
  email,
  subject,
  message,
}: ContactMessage): Promise<void> => {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, subject, message }),
  });

  if (response.status === 503) {
    throw new ContactNotConfiguredError();
  }

  if (!response.ok) {
    throw new Error(`Contact form request failed (${response.status}).`);
  }

  const result: unknown = await response.json();
  if (!result || typeof result !== 'object' || !('success' in result) || result.success !== true) {
    throw new Error('Contact form submission was not accepted.');
  }
};
