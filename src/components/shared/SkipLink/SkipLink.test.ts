import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';

import SkipLink from '@shared/SkipLink/SkipLink.vue';

describe('Skip link', () => {
  it('moves focus to the target when activated', async () => {
    const target = document.createElement('main');
    target.id = 'main-content';
    target.tabIndex = -1;
    document.body.appendChild(target);
    const focus = vi.spyOn(target, 'focus');

    await mount(SkipLink).get('a').trigger('click');

    expect(focus).toHaveBeenCalled();
    target.remove();
  });
});
