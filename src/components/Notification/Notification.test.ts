import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import Notification from './Notification.vue';

describe('Notification', () => {
  const target = document.createElement('div');
  target.id = 'notification-stack';
  beforeEach(() => {
    document.body.appendChild(target);
  });

  afterEach(() => {
    target.replaceChildren();
    target.remove();
    vi.useRealTimers();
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
  });

  it('keeps panel notifications inline even when the shared stack exists', async () => {
    const wrapper = mount(Notification, {
      props: { inline: true },
      slots: { default: 'Could not save' },
    });
    await wrapper.vm.$nextTick();

    expect(target.children).toHaveLength(0);
    expect(wrapper.get('[role="alert"]').text()).toBe('Could not save');
    wrapper.unmount();
  });

  it('dismisses automatically after the specified duration and cancels on unmount', () => {
    vi.useFakeTimers();
    const wrapper = mount(Notification, { props: { autoDismissMs: 5000 } });

    vi.advanceTimersByTime(4999);
    expect(wrapper.emitted('dismiss')).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted('dismiss')).toHaveLength(1);
    wrapper.unmount();

    const removed = mount(Notification, { props: { autoDismissMs: 5000 } });
    removed.unmount();
    vi.advanceTimersByTime(5000);
    expect(removed.emitted('dismiss')).toBeUndefined();
  });
});
