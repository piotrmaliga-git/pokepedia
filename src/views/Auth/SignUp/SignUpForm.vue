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
    <p
      v-if="successMessage"
      role="status"
      data-test="form-success"
      class="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-gray-700 dark:text-green-400">
      {{ successMessage }}
    </p>
    <p
      v-if="profileWarning"
      role="status"
      data-test="form-warning"
      class="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-gray-700 dark:text-yellow-400">
      {{ profileWarning }}
    </p>
    <p
      v-if="verificationWarning"
      role="status"
      data-test="form-warning"
      class="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-gray-700 dark:text-yellow-400">
      {{ verificationWarning }}
    </p>
    <p
      v-if="resendSent"
      role="status"
      data-test="resend-success"
      class="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-gray-700 dark:text-green-400">
      {{ t('auth.signUp.resendSuccess', { email: createdEmail }) }}
    </p>
    <p
      v-if="resendError"
      role="alert"
      data-test="resend-error"
      class="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-gray-700 dark:text-red-300">
      {{ resendError }}
    </p>
    <div
      v-if="accountCreated && isPartial"
      class="flex flex-col gap-3 sm:flex-row">
      <button
        v-if="verificationWarning"
        type="button"
        :disabled="resending"
        data-test="resend"
        class="rounded-lg bg-pokeball-red-dark px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-pokeball-red-deep disabled:opacity-60"
        @click="resend">
        {{ resending ? t('common.sending') : t('auth.signUp.resend') }}
      </button>
      <router-link
        to="/"
        data-test="continue-home"
        class="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-medium text-gray-900 hover:bg-gray-100 dark:border-gray-600 dark:text-white dark:hover:bg-gray-700"
        >{{ t('auth.signUp.continueHome') }}</router-link
      >
    </div>
    <div
      v-if="!accountCreated"
      class="space-y-4 md:space-y-6">
      <div class="flex flex-col items-start justify-between sm:flex-row">
        <div class="w-full">
          <label
            for="firstName"
            class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >{{ t('auth.fields.firstName') }}</label
          >
          <input
            v-model="signUpForm.firstName"
            type="text"
            name="firstName"
            id="firstName"
            :placeholder="t('auth.fields.firstNamePlaceholder')"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300" />
          <p
            v-for="error in v$.firstName.$errors"
            :key="error.$uid"
            data-test="firstName-error"
            class="mt-2 text-sm text-red-700 dark:text-red-300">
            {{ error.$message }}
          </p>
        </div>
        <div class="mt-4 w-full sm:ml-4 sm:mt-0">
          <label
            for="lastName"
            class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
            >{{ t('auth.fields.lastName') }}</label
          >
          <input
            v-model="signUpForm.lastName"
            type="text"
            name="lastName"
            id="lastName"
            :placeholder="t('auth.fields.lastNamePlaceholder')"
            class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300" />
          <p
            v-for="error in v$.lastName.$errors"
            :key="error.$uid"
            data-test="lastName-error"
            class="mt-2 text-sm text-red-700 dark:text-red-300">
            {{ error.$message }}
          </p>
        </div>
      </div>
      <div>
        <label
          for="email"
          class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
          >{{ t('auth.fields.email') }}</label
        >
        <input
          v-model="signUpForm.email"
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
          v-model="signUpForm.password"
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
      <div>
        <label
          for="confirmPassword"
          class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
          >{{ t('auth.fields.confirmPassword') }}</label
        >
        <input
          v-model="signUpForm.confirmPassword"
          type="password"
          name="confirmPassword"
          id="confirmPassword"
          placeholder="••••••••"
          class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-gray-900 placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300 sm:text-sm" />
        <p
          v-for="error in v$.confirmPassword.$errors"
          :key="error.$uid"
          data-test="confirmPassword-error"
          class="mt-2 text-sm text-red-700 dark:text-red-300">
          {{ error.$message }}
        </p>
      </div>
      <div>
        <div class="flex items-start">
          <div class="flex h-5 items-center">
            <input
              v-model="signUpForm.terms"
              id="terms"
              aria-describedby="terms"
              type="checkbox"
              class="size-4 rounded border border-gray-300 bg-gray-50 accent-pokeball-red-dark dark:border-gray-600 dark:bg-gray-700" />
          </div>
          <div class="ml-3 text-sm">
            <label
              for="terms"
              class="font-light text-gray-500 dark:text-gray-300"
              >{{ t('auth.signUp.acceptTerms') }}
              <button
                type="button"
                class="font-medium text-pokeball-red-dark hover:underline dark:text-pokeball-red-light"
                data-modal-target="term-and-conditions-modal"
                data-modal-toggle="term-and-conditions-modal">
                {{ t('auth.signUp.termsLink') }}
              </button></label
            >
            <Modal
              id="term-and-conditions-modal"
              dataModalHide="term-and-conditions-modal"
              tabindex="-1"
              :headingTitle="t('footer.terms')"
              :text="t('legal.termsNotice')" />
          </div>
        </div>
        <p
          v-for="error in v$.terms.$errors"
          :key="error.$uid"
          data-test="terms-error"
          class="mt-2 text-sm text-red-700 dark:text-red-300">
          {{ error.$message }}
        </p>
      </div>
      <button
        type="submit"
        :disabled="loading || !isFirebaseConfigured"
        data-test="submit"
        class="w-full rounded-lg bg-pokeball-red-dark px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-pokeball-red-deep disabled:opacity-60">
        {{ loading ? t('auth.signUp.submitting') : t('auth.signUp.submit') }}
      </button>
      <p class="text-sm font-light text-gray-500 dark:text-gray-400">
        {{ t('auth.signUp.haveAccount') }}
        <router-link
          to="/signin"
          class="font-medium text-pokeball-red-dark hover:underline dark:text-pokeball-red-light"
          >{{ t('auth.signUp.signInLink') }}</router-link
        >
      </p>
    </div>
  </form>
</template>

<script setup lang="ts">
import Modal from '@shared/Modal/Modal.vue';

import { computed, onBeforeUnmount, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import useVuelidate from '@vuelidate/core';
import { helpers } from '@vuelidate/validators';
import { useI18n } from 'vue-i18n';

import { FirebaseNotConfiguredError, isFirebaseConfigured } from '@/firebase';
import { getAuthErrorKey, getErrorMessage, resendVerificationEmail, signUp } from '@/services/auth';
import { email, minLength, required, sameAs } from '@/i18n/validators';
import i18n from '@/i18n';
import type { User } from 'firebase/auth';

const { t } = useI18n();

const configMessage = computed(() => getErrorMessage(new FirebaseNotConfiguredError()));

const REDIRECT_DELAY_MS = 3000;

const signUpForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  terms: false,
});

const rules = {
  firstName: { required },
  lastName: { required },
  email: { required, email },
  password: { required, minLength: minLength(6) },
  confirmPassword: { required, sameAs: sameAs(computed(() => signUpForm.password)) },
  terms: {
    accepted: helpers.withMessage(
      () => i18n.global.t('validations.termsAccepted'),
      (value: boolean) => value === true
    ),
  },
};

const router = useRouter();
const v$ = useVuelidate(rules, signUpForm);

const loading = ref(false);
const errorKey = ref('');
const errorMessage = computed(() => (errorKey.value ? t(errorKey.value) : ''));
const successKind = ref<'' | 'complete' | 'partial'>('');
const profileFailed = ref(false);
const verificationFailed = ref(false);
const accountCreated = ref(false);
const isPartial = ref(false);
const createdUser = ref<User | null>(null);
const createdEmail = ref('');
const resending = ref(false);
const resendSent = ref(false);
const resendErrorKey = ref('');
const resendError = computed(() => (resendErrorKey.value ? t(resendErrorKey.value) : ''));

const successMessage = computed(() => {
  if (successKind.value === 'complete') {
    return t('auth.signUp.successComplete', { email: createdEmail.value });
  }
  return successKind.value === 'partial' ? t('auth.signUp.successPartial') : '';
});
const profileWarning = computed(() => (profileFailed.value ? t('auth.signUp.profileWarning') : ''));
const verificationWarning = computed(() =>
  verificationFailed.value ? t('auth.signUp.verificationWarning') : ''
);

let redirectTimer: ReturnType<typeof setTimeout> | undefined;

onBeforeUnmount(() => clearTimeout(redirectTimer));

const submit = async (): Promise<void> => {
  if (accountCreated.value || loading.value || !(await v$.value.$validate())) {
    return;
  }

  loading.value = true;
  errorKey.value = '';
  successKind.value = '';
  profileFailed.value = false;
  verificationFailed.value = false;

  try {
    const result = await signUp(
      signUpForm.email,
      signUpForm.password,
      signUpForm.firstName,
      signUpForm.lastName
    );
    accountCreated.value = true;
    createdUser.value = result.user;
    createdEmail.value = signUpForm.email;
    isPartial.value = !result.profileUpdated || !result.verificationEmailSent;

    if (!isPartial.value) {
      successKind.value = 'complete';
      redirectTimer = setTimeout(() => router.push('/'), REDIRECT_DELAY_MS);
      return;
    }

    successKind.value = 'partial';
    profileFailed.value = !result.profileUpdated;
    verificationFailed.value = !result.verificationEmailSent;
  } catch (error) {
    errorKey.value = getAuthErrorKey(error);
  } finally {
    loading.value = false;
  }
};

const resend = async (): Promise<void> => {
  if (resending.value) {
    return;
  }

  resending.value = true;
  resendErrorKey.value = '';

  try {
    await resendVerificationEmail(createdUser.value ?? undefined);
    verificationFailed.value = false;
    resendSent.value = true;
  } catch (error) {
    resendErrorKey.value = getAuthErrorKey(error);
  } finally {
    resending.value = false;
  }
};
</script>
