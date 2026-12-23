import { ref } from 'vue';

const messageKey = ref('');

export const useNotifications = () => ({
  messageKey,
  show: (key: string) => {
    messageKey.value = key;
  },
  clear: () => {
    messageKey.value = '';
  },
});
