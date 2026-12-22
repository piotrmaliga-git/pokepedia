<template>
  <main
    id="main-content"
    tabindex="-1"
    class="min-h-screen max-w-full bg-pokeball-dark/80 bg-auth bg-cover bg-fixed bg-center bg-no-repeat bg-blend-multiply focus:outline-none">
    <div class="flex min-h-screen w-full flex-col items-center justify-center px-4 py-8 sm:px-6">
      <div class="flex items-center">
        <slot name="authLogoImage"></slot>
      </div>
      <div
        class="w-full overflow-hidden rounded-lg border-t-8 border-pokeball-red bg-white shadow-xl dark:border-x dark:border-b dark:border-x-gray-700 dark:border-b-gray-700 dark:bg-gray-800 sm:max-w-lg">
        <div class="space-y-4 p-6 sm:p-8 md:space-y-6">
          <h1
            class="text-xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white md:text-2xl">
            <slot name="authFormTitle"></slot>
          </h1>
          <slot name="authFormBody"></slot>
        </div>
      </div>
      <router-link
        to="/"
        class="mt-6 text-sm font-medium text-gray-200 underline underline-offset-2 hover:text-white focus-visible:outline-pokeball-red-light">
        &larr; {{ $t('auth.backHome') }}
      </router-link>
    </div>
  </main>
</template>
