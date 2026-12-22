import emailjs from '@emailjs/browser';

export interface ContactMessage {
  email: string;
  subject: string;
  message: string;
}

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
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    throw new ContactNotConfiguredError();
  }

  await emailjs.send(serviceId, templateId, { from_email: email, subject, message }, publicKey);
};
