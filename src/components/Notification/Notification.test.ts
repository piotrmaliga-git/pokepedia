import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import Notification from './Notification.vue';

describe('Notification', () => {
  const target = document.createElement('div');
  target.id = 'notification-stack';
  document.body.appendChild(target);

  afterEach(() => {
    target.replaceChildren();
  });

  it('places notifications in the shared stack and dismisses on request', async () => {
    const first = mount(Notification, {
      props: { dismissible: true, testId: 'message' },
      slots: { default: 'Could not save' },
    });
    const second = mount(Notification, {
      props: { kind: 'success' },
      slots: { default: 'Saved' },
    });
    await first.vm.$nextTick();

    expect(target.children).toHaveLength(2);
    expect(target.querySelector('[data-test="message"]')?.getAttribute('role')).toBe('alert');
    expect(target.querySelector('[role="status"]')?.textContent).toContain('Saved');
    target.querySelector<HTMLButtonElement>('button')?.click();
    expect(first.emitted('dismiss')).toHaveLength(1);
    first.unmount();
    second.unmount();
    target.remove();
  });
});
