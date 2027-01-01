import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, ref } from 'vue';
import SidePanel from './SidePanel.vue';

vi.mock('@iconify/vue', () => ({ Icon: { template: '<i />' } }));
enableAutoUnmount(afterEach);

afterEach(() => {
  document.body.style.overflow = '';
});

describe('SidePanel', () => {
  it('traps focus, locks scrolling and restores both on Escape', async () => {
    document.body.style.overflow = 'auto';
    const Host = defineComponent({
      components: { SidePanel },
      setup: () => ({ open: ref(false) }),
      template: `<button @click="open = true">Open</button>
        <SidePanel v-if="open" id="test-panel" title="Collection" @close="open = false">
          <button data-test="last">Last</button>
        </SidePanel>`,
    });
    const wrapper = mount(Host, { attachTo: document.body });
    const trigger = wrapper.get('button');
    (trigger.element as HTMLButtonElement).focus();
    await trigger.trigger('click');
    const panel = document.getElementById('test-panel')!;
    const buttons = panel.querySelectorAll('button');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.activeElement).toBe(buttons[0]);
    expect(panel.getAttribute('aria-labelledby')).toBe('test-panel-title');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }));
    expect(document.activeElement).toBe(buttons[1]);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(document.activeElement).toBe(buttons[0]);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(document.getElementById('test-panel')).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
    expect(document.activeElement).toBe(trigger.element);
  });

  it('closes only for a backdrop click, not a click inside the panel', async () => {
    const wrapper = mount(SidePanel, {
      props: { id: 'test-panel', title: 'Collection' },
      global: { stubs: { teleport: true } },
      slots: { default: '<p>Saved Pokemon</p>' },
    });
    await wrapper.get('p').trigger('click');
    expect(wrapper.emitted('close')).toBeUndefined();
    await wrapper.get('[data-test="panel-backdrop"]').trigger('click');
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('does not trap or close while focus is in an external reCAPTCHA challenge', () => {
    const wrapper = mount(SidePanel, {
      props: { id: 'test-panel', title: 'Account' },
      attachTo: document.body,
    });
    const frame = document.createElement('iframe');
    Object.defineProperty(frame, 'src', {
      value: 'https://www.google.com/recaptcha/api2/bframe',
    });
    const activeElement = vi.spyOn(document, 'activeElement', 'get').mockReturnValue(frame);
    const tab = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    document.dispatchEvent(tab);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(tab.defaultPrevented).toBe(false);
    expect(wrapper.emitted('close')).toBeUndefined();
    activeElement.mockRestore();
  });
});
