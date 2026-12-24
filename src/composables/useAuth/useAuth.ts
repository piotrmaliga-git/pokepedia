import { computed, ref, shallowRef } from 'vue';
import { onAuthStateChanged, type User } from 'firebase/auth';

import { getFirebaseAuth, isFirebaseConfigured } from '@/services/firebase/firebase';

const user = shallowRef<User | null>(null);
const isReady = ref(false);

let readyPromise: Promise<void> | null = null;

const init = (): Promise<void> => {
  if (!readyPromise) {
    if (!isFirebaseConfigured) {
      isReady.value = true;
      readyPromise = Promise.resolve();

      return readyPromise;
    }

    readyPromise = new Promise<void>(resolve => {
      onAuthStateChanged(getFirebaseAuth(), nextUser => {
        user.value = nextUser;
        isReady.value = true;
        resolve();
      });
    });
  }

  return readyPromise;
};

export const waitForAuthReady = (): Promise<void> => init();

export const isAuthenticated = computed(() => user.value !== null);

export const useAuth = () => {
  init();

  return { user, isAuthenticated, isReady, waitForReady: waitForAuthReady };
};

export default useAuth;
