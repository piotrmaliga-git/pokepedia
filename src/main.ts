import { createApp } from 'vue';

import App from './App.vue';
import router from '@/router';

import i18n from '@/common/translations/i18n';
import Tr from '@/common/translations/translation';

import '@/services/firebase/firebase';

import '@/styles/main.css';

import '@fontsource/rubik';
import '@fontsource/rubik/700.css';

Tr.currentLocale = Tr.guessDefaultLocale();

createApp(App).use(router).use(i18n).mount('#app');
