import { describe, expect, it } from 'vitest';
import { mount, RouterLinkStub } from '@vue/test-utils';
import { nextTick } from 'vue';

import i18n from '@/common/translations/i18n';
import NotFound from './NotFound.vue';

describe('NotFound', () => {
  it('explains the missing page and links home', () => {
    const wrapper = mount(NotFound, { global: { stubs: { RouterLink: RouterLinkStub } } });

    expect(wrapper.get('h1').text()).toBe('Page not found');
    expect(wrapper.getComponent(RouterLinkStub).props('to')).toBe('/');
  });

  it('shows the message in Polish', async () => {
    const wrapper = mount(NotFound, { global: { stubs: { RouterLink: RouterLinkStub } } });

    i18n.global.locale.value = 'pl';
    await nextTick();
    expect(wrapper.get('h1').text()).toBe('Nie znaleziono strony');
    expect(wrapper.getComponent(RouterLinkStub).text()).toBe('Wróć na stronę główną');
  });
});
