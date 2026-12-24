import 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    titleKey?: string;
    guestOnly?: boolean;
    requiresAuth?: boolean;
  }
}

export {};
