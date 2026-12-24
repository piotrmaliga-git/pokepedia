import type { Directive } from 'vue';

import { prefersReducedMotion } from '@/common/utils/motion';

const HIDDEN_CLASS = 'reveal';
const VISIBLE_CLASS = 'reveal--visible';

const observers = new WeakMap<HTMLElement, IntersectionObserver>();

const canReveal = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.IntersectionObserver === 'function' &&
  !prefersReducedMotion();

const stop = (el: HTMLElement): void => {
  observers.get(el)?.disconnect();
  observers.delete(el);
};

export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (!canReveal()) {
      return;
    }

    if (binding.value) {
      el.style.transitionDelay = `${binding.value}ms`;
    }
    el.classList.add(HIDDEN_CLASS);

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          el.classList.add(VISIBLE_CLASS);
          stop(el);
        }
      },
      { threshold: 0.12 }
    );

    observers.set(el, observer);
    observer.observe(el);
  },
  unmounted(el) {
    stop(el);
  },
};
