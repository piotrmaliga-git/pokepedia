<template>
  <AuthWrapper>
    <template #authLogoImage>
      <router-link to="/">
        <Image
          imgClass="mr-3 h-24"
          :alt="$t('common.logoAlt')"
          :src="logoImage" />
      </router-link>
    </template>
    <template #authFormTitle>{{ $t('auth.forgotPassword.title') }}</template>
    <template #authFormBody>
      <ForgotPasswordForm />
    </template>
  </AuthWrapper>
</template>

<script setup lang="ts">
import ForgotPasswordForm from '@views/Auth/ForgotPassword/ForgotPasswordForm.vue';
import AuthWrapper from '@shared/AuthWrapper/AuthWrapper.vue';
import Image from '@shared/Image/Image.vue';

import logoImage from '@assets/images/logo/Pokepedia.png';
</script>
