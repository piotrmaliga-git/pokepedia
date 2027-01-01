<template>
  <form
    class="space-y-4 md:space-y-6"
    novalidate
    @submit.prevent="submit">
    <Notification
      v-if="!isFirebaseConfigured"
      kind="warning"
      test-id="config-notice">
      {{ configMessage }}
    </Notification>
    <Notification
      v-if="errorMessage"
      test-id="form-error"
      dismissible
      @dismiss="errorKey = ''">
      {{ errorMessage }}
    </Notification>
    <template v-if="!challenge">
      <div>
        <label
          for="email"
          class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
          >{{ t('auth.fields.email') }}</label
        >
        <input
          v-model="signInForm.email"
          type="email"
          name="email"
          id="email"
          :placeholder="t('auth.fields.emailPlaceholder')"
          class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-gray-900 placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300 sm:text-sm" />
        <p
          v-for="error in v$.email.$errors"
          :key="error.$uid"
          data-test="email-error"
          class="mt-2 text-sm text-red-700 dark:text-red-300">
          {{ error.$message }}
        </p>
      </div>
      <div>
        <label
          for="password"
          class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
          >{{ t('auth.fields.password') }}</label
        >
        <input
          v-model="signInForm.password"
          type="password"
          name="password"
          id="password"
          placeholder="••••••••"
          class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-gray-900 placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300 sm:text-sm" />
        <p
          v-for="error in v$.password.$errors"
          :key="error.$uid"
          data-test="password-error"
          class="mt-2 text-sm text-red-700 dark:text-red-300">
          {{ error.$message }}
        </p>
      </div>
      <div class="flex items-center justify-between">
        <div class="flex items-start">
          <div class="flex h-5 items-center">
            <input
              v-model="signInForm.remember"
              id="remember"
              aria-describedby="remember"
              type="checkbox"
              class="size-4 rounded border border-gray-300 bg-gray-50 accent-pokeball-red-dark dark:border-gray-600 dark:bg-gray-700" />
          </div>
          <div class="ml-3 text-sm">
            <label
              for="remember"
              class="text-gray-500 dark:text-gray-300"
              >{{ t('auth.signIn.remember') }}</label
            >
          </div>
        </div>
        <router-link
          to="/forgotpassword"
          class="text-sm font-medium text-pokeball-red-dark hover:underline dark:text-pokeball-red-light">
          {{ t('auth.signIn.forgotPassword') }}
        </router-link>
      </div>
      <button
        type="submit"
        :disabled="loading || !isFirebaseConfigured"
        data-test="submit"
        class="w-full rounded-lg bg-pokeball-red-dark px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-pokeball-red-deep disabled:opacity-60">
        {{ loading ? t('auth.signIn.submitting') : t('auth.signIn.submit') }}
      </button>
      <p class="text-sm font-light text-gray-500 dark:text-gray-400">
        {{ t('auth.signIn.noAccount') }}
        <router-link
          to="/signup"
          class="font-medium text-pokeball-red-dark hover:underline dark:text-pokeball-red-light"
          >{{ t('auth.signUp.link') }}</router-link
        >
      </p>
    </template>
    <section
      v-else
      class="space-y-4"
      aria-labelledby="signin-mfa-title">
      <h2
        id="signin-mfa-title"
        class="text-xl font-bold">
        {{ t('mfa.title') }}
      </h2>
      <p
        v-if="challenge.hints.length === 0"
        role="alert">
        {{ t('mfa.unsupported') }}
      </p>
      <template v-else>
        <fieldset>
          <legend>{{ t('mfa.choose') }}</legend>
          <label
            v-for="hint in challenge.hints"
            :key="hint.uid"
            class="block">
            <input
              v-model="selectedHint"
              type="radio"
              name="mfa-factor"
              :value="hint.uid"
              :disabled="loading" />
            {{ hint.phoneNumber }}
          </label>
        </fieldset>
        <p>{{ t('mfa.disclosure') }}</p>
        <label class="block">
          <input
            v-model="consent"
            type="checkbox"
            :disabled="loading" />
          {{ t('mfa.consent') }}
        </label>
        <div
          ref="captcha"
          role="group"
          :aria-label="t('mfa.captchaLabel')" />
        <p
          v-if="sent"
          aria-live="polite">
          {{ t('mfa.sent') }}
        </p>
        <template v-if="sent">
          <label
            for="signin-mfa-code"
            class="block"
            >{{ t('mfa.code') }}</label
          >
          <input
            id="signin-mfa-code"
            v-model="code"
            inputmode="numeric"
            autocomplete="one-time-code"
            class="block w-full text-gray-900"
            :disabled="loading" />
        </template>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="btn"
            :disabled="loading"
            @click="sendCode">
            {{ t('mfa.send') }}
          </button>
          <button
            v-if="sent"
            type="submit"
            class="btn btn--red"
            :disabled="loading">
            {{ t('mfa.confirm') }}
          </button>
        </div>
      </template>
      <button
        type="button"
        class="btn"
        @click="cancelChallenge">
        {{ t('mfa.cancel') }}
      </button>
    </section>
  </form>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, shallowRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import useVuelidate from '@vuelidate/core';
import { useI18n } from 'vue-i18n';
import { email, minLength, required } from '@/common/translations/validators';
import { getSafeRedirectPath } from '@/common/utils/navigation';

import { FirebaseNotConfiguredError, isFirebaseConfigured } from '@/services/firebase/firebase';
import { getAuthErrorKey, getErrorMessage, signIn } from '@/services/auth/auth';
import {
  createSignInAttempt,
  getMfaAuthContext,
  isMfaExpired,
  isMfaRequired,
} from '@/services/auth/mfa';
import type { User } from 'firebase/auth';
import { useAuth } from '@/composables/useAuth/useAuth';
import Notification from '@/components/Notification/Notification.vue';
import { useNotifications } from '@/composables/useNotifications/useNotifications';

const { t } = useI18n();
const { show: notify } = useNotifications();
const { user } = useAuth();

const configMessage = computed(() => getErrorMessage(new FirebaseNotConfiguredError()));

const signInForm = reactive({
  email: '',
  password: '',
  remember: false,
});

const rules = {
  email: { required, email },
  password: { required, minLength: minLength(6) },
};

const router = useRouter();
const route = useRoute();
const v$ = useVuelidate(rules, signInForm);

const loading = ref(false);
const errorKey = ref('');
const errorMessage = computed(() => (errorKey.value ? t(errorKey.value) : ''));
const challenge = shallowRef<ReturnType<typeof createSignInAttempt>>();
const selectedHint = ref('');
const consent = ref(false);
const sent = ref(false);
const code = ref('');
const captcha = ref<HTMLElement>();
let generation = 0;
let active = true;
let resolving = false;
let changedUsers: (typeof user.value)[] = [];
let authenticating = false;
let credentialChanges: (typeof user.value)[] = [];
let redirect = '/';

const valid = (token: number) => active && token === generation;
const cancelChallenge = () => {
  generation++;
  challenge.value?.dispose();
  challenge.value = undefined;
  selectedHint.value = '';
  consent.value = false;
  sent.value = false;
  code.value = '';
  errorKey.value = '';
};
watch(
  user,
  next => {
    if (authenticating) {
      credentialChanges.push(next);
      return;
    }
    if (!challenge.value) return;
    if (resolving) changedUsers.push(next);
    else {
      cancelChallenge();
      errorKey.value = 'authErrors.mfaContextChanged';
    }
  },
  { flush: 'sync' }
);
watch(selectedHint, () => {
  consent.value = false;
  sent.value = false;
  code.value = '';
});
onBeforeUnmount(() => {
  active = false;
  cancelChallenge();
});

const run = async (action: (token: number) => Promise<void>): Promise<void> => {
  if (loading.value) return;
  loading.value = true;
  errorKey.value = '';
  const token = generation;
  try {
    await action(token);
  } catch (error) {
    if (valid(token)) {
      if (isMfaExpired(error)) cancelChallenge();
      errorKey.value = getAuthErrorKey(error);
    }
  } finally {
    loading.value = false;
  }
};

const complete = async (token: number, expectedUser: User) => {
  if (!valid(token) || (expectedUser && getMfaAuthContext() !== expectedUser)) return;
  await router.push(redirect);
  if (valid(token) && (!expectedUser || getMfaAuthContext() === expectedUser))
    notify('auth.signIn.success');
};

const sendCode = () =>
  run(async token => {
    const accepted = consent.value;
    consent.value = false;
    if (!accepted) {
      errorKey.value = 'authErrors.consentRequired';
      return;
    }
    if (!challenge.value || !captcha.value) return;
    await challenge.value.send(selectedHint.value, accepted, captcha.value, () => {
      if (valid(token)) captcha.value?.querySelector('iframe')?.focus();
    });
    if (valid(token)) {
      sent.value = true;
      code.value = '';
    }
  });

const submit = async (): Promise<void> => {
  await run(async token => {
    if (challenge.value) {
      if (!sent.value) return;
      resolving = true;
      changedUsers = [];
      try {
        const result = await challenge.value.confirm(code.value);
        if (!valid(token)) return;
        if (changedUsers.some(next => next?.uid !== result.user.uid)) {
          cancelChallenge();
          errorKey.value = 'authErrors.mfaContextChanged';
          return;
        }
        challenge.value.dispose();
        challenge.value = undefined;
        code.value = '';
        await complete(token, result.user);
      } finally {
        resolving = false;
        changedUsers = [];
      }
      return;
    }
    if (!(await v$.value.$validate()) || !valid(token)) return;
    redirect = getSafeRedirectPath(route.query.redirect);
    const startingContext = getMfaAuthContext();
    authenticating = true;
    credentialChanges = [];
    try {
      const result = await signIn(signInForm.email, signInForm.password, signInForm.remember);
      if (credentialChanges.some(next => next?.uid !== result.user.uid)) {
        errorKey.value = 'authErrors.mfaContextChanged';
        return;
      }
      await complete(token, result.user);
    } catch (error) {
      if (!valid(token)) return;
      if (credentialChanges.length) {
        errorKey.value = 'authErrors.mfaContextChanged';
        return;
      }
      if (!isMfaRequired(error)) throw error;
      challenge.value = createSignInAttempt(error, startingContext);
      selectedHint.value = challenge.value.hints[0]?.uid ?? '';
      signInForm.password = '';
    } finally {
      authenticating = false;
      credentialChanges = [];
    }
  });
};
</script>
