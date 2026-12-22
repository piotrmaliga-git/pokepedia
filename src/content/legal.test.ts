import { describe, expect, it } from 'vitest';

import { PRIVACY_NOTICE, TERMS_NOTICE } from '@/content/legal';

describe('Legal notices', () => {
  it('exports non-empty notices', () => {
    expect(PRIVACY_NOTICE.length).toBeGreaterThan(0);
    expect(TERMS_NOTICE.length).toBeGreaterThan(0);
  });
});
