<template>
  <section
    class="mt-6 space-y-3"
    aria-labelledby="account-mfa-title">
    <h3
      id="account-mfa-title"
      class="text-lg font-bold">
      {{ t('mfa.title') }}
    </h3>
    <div aria-live="polite">
      <p v-if="!status && !errorKey">{{ t('mfa.checking') }}</p>
      <template v-if="status">
        <p>
          {{ t('account.verification') }}:
          {{ t(status.emailVerified ? 'account.verified' : 'account.unverified') }}
        </p>
        <p>{{ t(status.phoneEnrolled ? 'mfa.enabled' : 'mfa.disabled') }}</p>
      </template>
      <p v-if="messageKey">{{ t(messageKey) }}</p>
      <p
        v-if="errorKey"
        role="alert">
        {{ t(errorKey) }}
      </p>
    </div>
    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        class="btn"
        :disabled="busy"
        @click="refresh">
        {{ t('mfa.refresh') }}
      </button>
      <button
        v-if="status && !status.emailVerified"
        type="button"
        class="btn"
        :disabled="busy"
        @click="resend">
        {{ t('mfa.resendVerification') }}
      </button>
      <button
        v-if="status?.emailVerified && !status.phoneEnrolled && !flow"
        type="button"
        class="btn"
        :disabled="busy"
        @click="start">
        {{ t('mfa.enroll') }}
      </button>
    </div>
    <form
      v-if="flow"
      class="space-y-3"
      @submit.prevent="sent ? confirm() : send()">
      <label
        for="mfa-enrollment-phone"
        class="block"
        >{{ t('mfa.phone') }}</label
      >
      <input
        id="mfa-enrollment-phone"
        v-model="phone"
        type="tel"
        autocomplete="tel"
        class="block w-full text-gray-900"
        :disabled="busy || sent" />
      <p>{{ t('mfa.disclosure') }}</p>
      <label class="block"
        ><input
          v-model="consent"
          type="checkbox"
          :disabled="busy" />
        {{ t('mfa.consent') }}</label
      >
      <div
        ref="captcha"
        role="group"
        :aria-label="t('mfa.captchaLabel')" />
      <template v-if="sent">
        <label
          for="mfa-enrollment-code"
          class="block"
          >{{ t('mfa.code') }}</label
        >
        <input
          id="mfa-enrollment-code"
          v-model="code"
          inputmode="numeric"
          autocomplete="one-time-code"
          class="block w-full text-gray-900"
          :disabled="busy" />
      </template>
      <div class="flex flex-wrap gap-2">
        <button
          type="submit"
          class="btn btn--red"
          :disabled="busy">
          {{ t(sent ? 'mfa.confirm' : 'mfa.send') }}
        </button>
        <button
          v-if="sent"
          type="button"
          class="btn"
          :disabled="busy"
          @click="send">
          {{ t('mfa.send') }}
        </button>
        <button
          type="button"
          class="btn"
          @click="cancel">
          {{ t('mfa.cancel') }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { AccountMfaProps } from '@/common/types/auth';
import { getAuthErrorKey } from '@/services/auth/auth';
import {
  createEnrollmentAttempt,
  getMfaStatus,
  isMfaExpired,
  resendMfaVerification,
} from '@/services/auth/mfa';

const props = defineProps<AccountMfaProps>();
const { t } = useI18n();
const status = ref<Awaited<ReturnType<typeof getMfaStatus>>>();
const flow = shallowRef<ReturnType<typeof createEnrollmentAttempt>>();
const captcha = ref<HTMLElement>();
const phone = ref('');
const code = ref('');
const consent = ref(false);
const sent = ref(false);
const busy = ref(false);
const errorKey = ref('');
const messageKey = ref('');
let generation = 0;
let active = true;

const valid = (token: number) => active && generation === token;
const cancel = () => {
  generation++;
  flow.value?.dispose();
  flow.value = undefined;
  phone.value = '';
  code.value = '';
  consent.value = false;
  sent.value = false;
  errorKey.value = '';
  messageKey.value = 'mfa.cancelled';
};
const run = async (action: (token: number) => Promise<void>) => {
  if (busy.value) return;
  busy.value = true;
  const token = generation;
  errorKey.value = '';
  messageKey.value = '';
  try {
    await action(token);
  } catch (error) {
    if (valid(token)) {
      if (isMfaExpired(error)) {
        cancel();
        messageKey.value = '';
      }
      errorKey.value = getAuthErrorKey(error);
    }
  } finally {
    busy.value = false;
  }
};
const refresh = () =>
  run(async token => {
    status.value = undefined;
    const next = await getMfaStatus(props.user);
    if (valid(token)) status.value = next;
  });
const resend = () =>
  run(async token => {
    await resendMfaVerification(props.user);
    if (valid(token)) messageKey.value = 'mfa.verificationSent';
  });
const start = () =>
  run(async token => {
    status.value = undefined;
    const next = await getMfaStatus(props.user);
    if (!valid(token)) return;
    status.value = next;
    if (!next.emailVerified) {
      errorKey.value = 'authErrors.emailUnverified';
      return;
    }
    if (next.phoneEnrolled) return;
    flow.value = createEnrollmentAttempt(props.user);
  });
const send = () =>
  run(async token => {
    const accepted = consent.value;
    consent.value = false;
    if (!accepted) {
      errorKey.value = 'authErrors.consentRequired';
      return;
    }
    if (!flow.value || !captcha.value) return;
    await flow.value.send(phone.value, accepted, captcha.value, () => {
      if (valid(token)) captcha.value?.querySelector('iframe')?.focus();
    });
    if (valid(token)) {
      sent.value = true;
      code.value = '';
      messageKey.value = 'mfa.sent';
    }
  });
const confirm = () =>
  run(async token => {
    if (!flow.value) return;
    await flow.value.confirm(code.value);
    if (!valid(token)) return;
    const next = await getMfaStatus(props.user);
    if (!valid(token)) return;
    status.value = next;
    flow.value.dispose();
    flow.value = undefined;
    phone.value = '';
    code.value = '';
    consent.value = false;
    sent.value = false;
    messageKey.value = 'mfa.enrolled';
  });
watch(() => props.user, cancel);
onMounted(refresh);
onBeforeUnmount(() => {
  active = false;
  cancel();
});
</script>
