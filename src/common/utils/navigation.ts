export const getSafeRedirectPath = (redirect: unknown): string =>
  typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : '/';
