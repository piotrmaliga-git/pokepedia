import { createApp } from 'vue';

import App from './App.vue';
import router from './router';

import i18n from './i18n';
import Tr from './i18n/translation';

import '@/firebase';

import '@assets/styles/main.css';

import '@fontsource/rubik';
import '@fontsource/rubik/700.css';

Tr.currentLocale = Tr.guessDefaultLocale();

createApp(App).use(router).use(i18n).mount('#app');
