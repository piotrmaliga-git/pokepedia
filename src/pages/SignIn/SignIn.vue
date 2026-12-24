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
    <template #authFormTitle>{{ $t('auth.signIn.title') }}</template>
    <template #authFormBody>
      <SignInForm />
    </template>
  </AuthWrapper>
</template>

<script setup lang="ts">
import SignInForm from '@/components/SignInForm/SignInForm.vue';
import AuthWrapper from '@/components/AuthWrapper/AuthWrapper.vue';
import Image from '@/components/Image/Image.vue';

import logoImage from '@/assets/images/logo/Pokepedia.png';
</script>
