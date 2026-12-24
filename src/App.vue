<template>
  <SkipLink />
  <div
    id="notification-stack"
    class="pointer-events-none fixed right-4 top-4 z-[110] flex max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-sm flex-col gap-3 overflow-y-auto" />
  <Notification
    v-if="messageKey"
    kind="success"
    dismissible
    @dismiss="clear">
    {{ $t(messageKey) }}
  </Notification>
  <RouterView />
  <FloatingControls />
</template>

<script setup lang="ts">
import SkipLink from '@/components/SkipLink/SkipLink.vue';
import FloatingControls from '@/components/FloatingControls/FloatingControls.vue';
import Notification from '@/components/Notification/Notification.vue';
import { useNotifications } from '@/composables/useNotifications/useNotifications';

const { messageKey, clear } = useNotifications();
</script>
