import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import i18n from '@/common/translations/i18n';
import { getAuthErrorKey, signOut } from '@/services/auth/auth';
import { useNotifications } from '@/composables/useNotifications/useNotifications';

export const useSignOut = () => {
  const router = useRouter();
  const { clear } = useNotifications();
  const signOutErrorKey = ref('');
  const signOutError = computed(() =>
    signOutErrorKey.value ? i18n.global.t(signOutErrorKey.value) : ''
  );

  const signOutUser = async (): Promise<void> => {
    signOutErrorKey.value = '';

    try {
      await signOut();
      clear();
      await router.push('/signin');
    } catch (error) {
      signOutErrorKey.value = getAuthErrorKey(error);
    }
  };

  return { signOutUser, signOutError };
};

export default useSignOut;
