import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

const mocks = vi.hoisted(() => ({ sendContactMessage: vi.fn() }));

vi.mock('@/services/contact/contact', () => ({
  sendContactMessage: mocks.sendContactMessage,
}));

import i18n from '@/common/translations/i18n';
import Tr from '@/common/translations/translation';
import Notification from '@/components/Notification/Notification.vue';
import ContactForm from './ContactForm.vue';

const fillValid = async (wrapper: ReturnType<typeof mount>) => {
  await wrapper.find('#email').setValue('ash@pallet.town');
  await wrapper.find('#subject').setValue('Hello');
  await wrapper.find('#message').setValue('This is a long enough message');
};

describe('ContactForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.sendContactMessage.mockResolvedValue(undefined);
  });

  it('marks each contact field as required', () => {
    const wrapper = mount(ContactForm);

    for (const id of ['email', 'subject', 'message']) {
      expect(wrapper.get(`#${id}`).attributes('required')).toBeDefined();
      expect(wrapper.get(`label[for="${id}"]`).text()).toContain('*');
    }
  });

  it('shows validation errors and does not send for an empty form', async () => {
    const wrapper = mount(ContactForm);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="email-error"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="subject-error"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="message-error"]').exists()).toBe(true);
    expect(wrapper.get('[data-test="form-error"]').text()).toBe(
      'Please enter a valid email address and fill in the subject and message.'
    );
    expect(wrapper.getComponent(Notification).props('autoDismissMs')).toBe(5000);
    expect(mocks.sendContactMessage).not.toHaveBeenCalled();
  });

  it('clears a previous success when the next submission is invalid', async () => {
    const wrapper = mount(ContactForm);
    await fillValid(wrapper);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="form-success"]').exists()).toBe(true);
    expect(wrapper.getComponent(Notification).props('autoDismissMs')).toBe(5000);

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="form-success"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="form-error"]').exists()).toBe(true);
    expect(mocks.sendContactMessage).toHaveBeenCalledTimes(1);
  });

  it('rejects an invalid email while accepting a short message', async () => {
    const wrapper = mount(ContactForm);
    await wrapper.find('#email').setValue('invalid');
    await wrapper.find('#subject').setValue('Hello');
    await wrapper.find('#message').setValue('too short');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="email-error"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="subject-error"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="message-error"]').exists()).toBe(false);
    expect(mocks.sendContactMessage).not.toHaveBeenCalled();
  });

  it('sends a short nonempty message', async () => {
    const wrapper = mount(ContactForm);
    await fillValid(wrapper);
    await wrapper.find('#message').setValue('Hi');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.sendContactMessage).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Hi' })
    );
    expect(wrapper.find('[data-test="form-success"]').exists()).toBe(true);
  });

  it('sends valid data, shows success and resets the form', async () => {
    const wrapper = mount(ContactForm);
    await fillValid(wrapper);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.sendContactMessage).toHaveBeenCalledWith({
      email: 'ash@pallet.town',
      subject: 'Hello',
      message: 'This is a long enough message',
    });
    expect(wrapper.find('[data-test="form-success"]').exists()).toBe(true);
    expect((wrapper.find('#email').element as HTMLInputElement).value).toBe('');
    expect((wrapper.find('#subject').element as HTMLInputElement).value).toBe('');
    expect((wrapper.find('#message').element as HTMLTextAreaElement).value).toBe('');
    expect(wrapper.find('[data-test="email-error"]').exists()).toBe(false);
  });

  it('shows an error and keeps the values when sending fails', async () => {
    mocks.sendContactMessage.mockRejectedValue({ status: 500, text: 'fail' });
    const wrapper = mount(ContactForm);
    await fillValid(wrapper);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').exists()).toBe(true);
    expect(wrapper.getComponent(Notification).props('autoDismissMs')).toBe(5000);
    expect(wrapper.find('[data-test="form-success"]').exists()).toBe(false);
    expect((wrapper.find('#email').element as HTMLInputElement).value).toBe('ash@pallet.town');
    expect((wrapper.find('#message').element as HTMLTextAreaElement).value).toBe(
      'This is a long enough message'
    );
  });

  it('shows the not-configured message when the service is not configured', async () => {
    const error = new Error('Contact form is not configured.');
    error.name = 'ContactNotConfiguredError';
    mocks.sendContactMessage.mockRejectedValue(error);
    const wrapper = mount(ContactForm);
    await fillValid(wrapper);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').text()).toContain('not configured');
    await wrapper.get('[data-test="form-error"] button').trigger('click');
    expect(wrapper.find('[data-test="form-error"]').exists()).toBe(false);
  });

  it('disables the submit control while sending', async () => {
    let finish: () => void = () => undefined;
    mocks.sendContactMessage.mockReturnValue(new Promise<void>(resolve => (finish = resolve)));
    const wrapper = mount(ContactForm);
    await fillValid(wrapper);

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="submit"]').attributes('disabled')).toBeDefined();

    finish();
    await flushPromises();
    expect(wrapper.find('[data-test="submit"]').attributes('disabled')).toBeUndefined();
  });
});

describe('ContactForm after a language change', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    i18n.global.locale.value = 'en';
  });

  it('re-translates a visible success message', async () => {
    mocks.sendContactMessage.mockResolvedValue(undefined);
    const wrapper = mount(ContactForm);
    await fillValid(wrapper);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="form-success"]').text()).toBe(
      'Thank you! Your message has been sent.'
    );

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(wrapper.find('[data-test="form-success"]').text()).toBe(
      'Dziękujemy! Twoja wiadomość została wysłana.'
    );
  });

  it('re-translates a visible error message', async () => {
    mocks.sendContactMessage.mockRejectedValue({ status: 500, text: 'fail' });
    const wrapper = mount(ContactForm);
    await fillValid(wrapper);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="form-error"]').text()).toBe(
      'Your message could not be sent. Please try again.'
    );

    await Tr.switchLanguage('pl');
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').text()).toBe(
      'Nie udało się wysłać wiadomości. Spróbuj ponownie.'
    );
  });

  it('re-translates visible validation messages', async () => {
    const wrapper = mount(ContactForm);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="subject-error"]').text()).toBe('This field is required');

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(wrapper.find('[data-test="subject-error"]').text()).toBe('To pole jest wymagane');
    expect(wrapper.find('[data-test="form-error"]').text()).toBe(
      'Podaj prawidłowy adres e-mail oraz uzupełnij temat i wiadomość.'
    );
  });
});
