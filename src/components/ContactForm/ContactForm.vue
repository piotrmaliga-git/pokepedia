<template>
  <form
    class="space-y-8"
    novalidate
    @submit.prevent="submit">
    <Notification
      v-if="errorMessage"
      :key="errorVersion"
      test-id="form-error"
      dismissible
      :auto-dismiss-ms="5000"
      @dismiss="errorKey = ''">
      {{ errorMessage }}
    </Notification>
    <Notification
      v-if="successMessage"
      kind="success"
      test-id="form-success"
      dismissible
      :auto-dismiss-ms="5000"
      @dismiss="successKey = ''">
      {{ successMessage }}
    </Notification>
    <div>
      <label
        for="email"
        class="mb-2 block text-sm font-medium text-gray-900 dark:text-gray-300"
        >{{ t('contact.form.emailLabel') }} <span aria-hidden="true">*</span></label
      >
      <input
        v-model="contactForm.email"
        type="email"
        id="email"
        required
        maxlength="320"
        autocomplete="email"
        class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 shadow-sm placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300"
        :placeholder="t('contact.form.emailPlaceholder')" />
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
        for="subject"
        class="mb-2 block text-sm font-medium text-gray-900 dark:text-gray-300"
        >{{ t('contact.form.subjectLabel') }} <span aria-hidden="true">*</span></label
      >
      <input
        v-model="contactForm.subject"
        type="text"
        id="subject"
        required
        maxlength="1000"
        class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 shadow-sm placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300"
        :placeholder="t('contact.form.subjectPlaceholder')" />
      <p
        v-for="error in v$.subject.$errors"
        :key="error.$uid"
        data-test="subject-error"
        class="mt-2 text-sm text-red-700 dark:text-red-300">
        {{ error.$message }}
      </p>
    </div>
    <div class="sm:col-span-2">
      <label
        for="message"
        class="mb-2 block text-sm font-medium text-gray-900 dark:text-gray-300"
        >{{ t('contact.form.messageLabel') }} <span aria-hidden="true">*</span></label
      >
      <textarea
        v-model="contactForm.message"
        id="message"
        rows="6"
        required
        maxlength="10000"
        class="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 shadow-sm placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300"
        :placeholder="t('contact.form.messagePlaceholder')"></textarea>
      <p
        v-for="error in v$.message.$errors"
        :key="error.$uid"
        data-test="message-error"
        class="mt-2 text-sm text-red-700 dark:text-red-300">
        {{ error.$message }}
      </p>
    </div>
    <button
      type="submit"
      :disabled="loading"
      data-test="submit"
      class="btn-primary text-sm sm:w-fit">
      {{ loading ? t('common.sending') : t('contact.form.submit') }}
    </button>
  </form>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import useVuelidate from '@vuelidate/core';
import { useI18n } from 'vue-i18n';

import { email, required } from '@/common/translations/validators';
import { sendContactMessage } from '@/services/contact/contact';
import Notification from '@/components/Notification/Notification.vue';

const { t } = useI18n();

const contactForm = reactive({
  email: '',
  subject: '',
  message: '',
});

const rules = {
  email: { required, email },
  subject: { required },
  message: { required },
};

const v$ = useVuelidate(rules, contactForm);

const loading = ref(false);
const errorKey = ref('');
const errorVersion = ref(0);
const successKey = ref('');
const errorMessage = computed(() => (errorKey.value ? t(errorKey.value) : ''));
const successMessage = computed(() => (successKey.value ? t(successKey.value) : ''));

const submit = async (): Promise<void> => {
  if (loading.value) {
    return;
  }

  errorKey.value = '';
  successKey.value = '';
  if (!(await v$.value.$validate())) {
    errorKey.value = 'contact.form.invalidFields';
    errorVersion.value++;
    return;
  }

  loading.value = true;

  try {
    await sendContactMessage({ ...contactForm });
    successKey.value = 'contact.form.success';
    contactForm.email = '';
    contactForm.subject = '';
    contactForm.message = '';
    v$.value.$reset();
  } catch (error) {
    errorKey.value =
      error instanceof Error && error.name === 'ContactNotConfiguredError'
        ? 'contact.form.notConfigured'
        : 'contact.form.error';
    errorVersion.value++;
  } finally {
    loading.value = false;
  }
};
</script>
