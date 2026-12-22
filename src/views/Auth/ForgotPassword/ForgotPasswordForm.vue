<template>
  <form
    class="mt-4 space-y-4 md:space-y-5 lg:mt-5"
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
    <p
      v-if="successMessage"
      role="status"
      data-test="form-success"
      class="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-gray-700 dark:text-green-400">
      {{ successMessage }}
    </p>
    <div>
      <label
        for="email"
        class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
        >{{ t('auth.fields.email') }}</label
      >
      <input
        v-model="forgotPasswordForm.email"
        type="email"
        name="email"
        id="email"
        class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-gray-900 placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300 sm:text-sm"
        :placeholder="t('auth.fields.emailPlaceholder')" />
      <p
        v-for="error in v$.email.$errors"
        :key="error.$uid"
        data-test="email-error"
        class="mt-2 text-sm text-red-700 dark:text-red-300">
        {{ error.$message }}
      </p>
    </div>
    <button
      type="submit"
      :disabled="loading || !isFirebaseConfigured"
      data-test="submit"
      class="w-full rounded-lg bg-pokeball-red-dark px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-pokeball-red-deep disabled:opacity-60">
      {{ loading ? t('common.sending') : t('auth.forgotPassword.submit') }}
    </button>
    <p class="flex justify-end text-sm font-light text-gray-600 dark:text-gray-300">
      <router-link
        to="/signin"
        class="font-medium text-pokeball-red-dark hover:underline dark:text-pokeball-red-light"
        >{{ t('auth.forgotPassword.backToSignIn') }}</router-link
      >
    </p>
  </form>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import useVuelidate from '@vuelidate/core';
import { useI18n } from 'vue-i18n';

import { FirebaseNotConfiguredError, isFirebaseConfigured } from '@/firebase';
import { getAuthErrorKey, getErrorMessage, sendPasswordReset } from '@/services/auth';
import { email, required } from '@/i18n/validators';

const { t } = useI18n();

const configMessage = computed(() => getErrorMessage(new FirebaseNotConfiguredError()));

const forgotPasswordForm = reactive({
  email: '',
});

const rules = {
  email: { required, email },
};

const v$ = useVuelidate(rules, forgotPasswordForm);

const loading = ref(false);
const errorKey = ref('');
const errorMessage = computed(() => (errorKey.value ? t(errorKey.value) : ''));
const sentTo = ref('');
const successMessage = computed(() =>
  sentTo.value ? t('auth.forgotPassword.success', { email: sentTo.value }) : ''
);

const submit = async (): Promise<void> => {
  if (loading.value || !(await v$.value.$validate())) {
    return;
  }

  loading.value = true;
  errorKey.value = '';
  sentTo.value = '';

  try {
    await sendPasswordReset(forgotPasswordForm.email);
    sentTo.value = forgotPasswordForm.email;
  } catch (error) {
    errorKey.value = getAuthErrorKey(error);
  } finally {
    loading.value = false;
  }
};
</script>
