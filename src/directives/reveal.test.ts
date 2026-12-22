import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, withDirectives } from 'vue';
import { mount } from '@vue/test-utils';

import { vReveal } from '@/directives/reveal';
import { prefersReducedMotion } from '@/utils/motion';

const Target = defineComponent({
  props: { delay: { type: Number, default: undefined } },
  setup(props) {
    return () => withDirectives(h('div', { id: 'target' }, 'content'), [[vReveal, props.delay]]);
  },
});

const mockMatchMedia = (reduced: boolean) =>
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({ matches: reduced, addEventListener: vi.fn() })
  );

class FakeObserver {
  static instances: FakeObserver[] = [];
  disconnect = vi.fn();
  observe = vi.fn();

  constructor(public callback: IntersectionObserverCallback) {
    FakeObserver.instances.push(this);
  }

  trigger(isIntersecting: boolean) {
    this.callback([{ isIntersecting } as IntersectionObserverEntry], this as never);
  }
}

describe('v-reveal directive', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    FakeObserver.instances = [];
  });

  it('leaves the content visible when IntersectionObserver is unavailable', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    mockMatchMedia(false);

    const wrapper = mount(Target);

    expect(wrapper.get('#target').classes()).toEqual([]);
    expect(wrapper.get('#target').attributes('style')).toBeUndefined();
  });

  it('does not hide or observe anything under prefers-reduced-motion', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    mockMatchMedia(true);

    const wrapper = mount(Target);

    expect(prefersReducedMotion()).toBe(true);
    expect(wrapper.get('#target').classes()).toEqual([]);
    expect(FakeObserver.instances.length).toBe(0);
  });

  it('reveals once when the element scrolls into view', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    mockMatchMedia(false);

    const wrapper = mount(Target, { props: { delay: 120 } });
    const target = wrapper.get('#target');
    const [observer] = FakeObserver.instances;

    expect(target.classes()).toEqual(['reveal']);
    expect(target.attributes('style')).toContain('120ms');

    observer.trigger(false);
    expect(target.classes()).toEqual(['reveal']);

    observer.trigger(true);
    expect(target.classes()).toEqual(['reveal', 'reveal--visible']);
    expect(observer.disconnect).toHaveBeenCalled();
  });

  it('stops observing when the element is unmounted', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    mockMatchMedia(false);

    const wrapper = mount(Target);
    const [observer] = FakeObserver.instances;

    wrapper.unmount();

    expect(observer.disconnect).toHaveBeenCalled();
  });
});
