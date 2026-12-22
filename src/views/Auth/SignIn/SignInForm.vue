<template>
  <form
    class="space-y-4 md:space-y-6"
    novalidate
    @submit.prevent="submit">
    <p
      v-if="!isFirebaseConfigured"
      role="alert"
      data-test="config-notice"
      class="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-gray-700 dark:text-yellow-400">
      {{ configMessage }}
    </p>
    <p
      v-if="errorMessage"
      role="alert"
      data-test="form-error"
      class="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-gray-700 dark:text-red-300">
      {{ errorMessage }}
    </p>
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
    <div class="inline-flex w-full items-center justify-center">
      <hr class="my-4 h-px w-full border-0 bg-gray-200 dark:bg-gray-700" />
      <span
        class="absolute left-1/2 -translate-x-1/2 bg-white px-3 font-medium text-gray-900 dark:bg-gray-800 dark:text-gray-400"
        >{{ t('common.or') }}</span
      >
    </div>
    <div class="flex items-center justify-between">
      <button
        @click="socialSignIn(signInWithGoogle)"
        :disabled="loading || !isFirebaseConfigured"
        data-test="google-signin"
        type="button"
        class="mb-2 inline-flex w-full items-center rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-gray-900 hover:bg-gray-100 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700">
        <Icon
          class="-ml-1 mr-2"
          icon="logos:google-icon"
          width="20"
          height="20" />
        {{ t('auth.signIn.withGoogle') }}
      </button>
      <button
        @click="socialSignIn(signInWithFacebook)"
        :disabled="loading || !isFirebaseConfigured"
        data-test="facebook-signin"
        type="button"
        class="mb-2 ml-4 inline-flex w-full items-center rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-gray-900 hover:bg-gray-100 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700">
        <Icon
          class="-ml-1 mr-2"
          icon="logos:facebook"
          width="20"
          height="20" />
        {{ t('auth.signIn.withFacebook') }}
      </button>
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
  </form>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import useVuelidate from '@vuelidate/core';
import { useI18n } from 'vue-i18n';
import { Icon } from '@iconify/vue';

import { email, minLength, required } from '@/i18n/validators';

import { FirebaseNotConfiguredError, isFirebaseConfigured } from '@/firebase';
import {
  getAuthErrorKey,
  getErrorMessage,
  signIn,
  signInWithFacebook,
  signInWithGoogle,
} from '@/services/auth';

const { t } = useI18n();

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

const getRedirectPath = (): string => {
  const redirect = route.query.redirect;

  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : '/';
};

const run = async (action: () => Promise<unknown>): Promise<void> => {
  loading.value = true;
  errorKey.value = '';

  try {
    await action();
    await router.push(getRedirectPath());
  } catch (error) {
    errorKey.value = getAuthErrorKey(error);
  } finally {
    loading.value = false;
  }
};

const submit = async (): Promise<void> => {
  if (loading.value || !(await v$.value.$validate())) {
    return;
  }

  await run(() => signIn(signInForm.email, signInForm.password, signInForm.remember));
};

const socialSignIn = async (provider: () => Promise<unknown>): Promise<void> => {
  if (loading.value) {
    return;
  }

  await run(provider);
};
</script>
