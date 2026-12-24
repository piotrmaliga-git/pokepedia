<template>
  <Header />
  <main
    id="main-content"
    tabindex="-1"
    class="relative bg-theme-light focus:outline-none dark:bg-theme-dark">
    <About />
    <Pokedex />
    <GamesAndApps />
    <TradingCards />
    <News />
    <Contact />
    <Faq />
    <ScrollToTopButton />
  </main>
  <Footer />
</template>

<script setup lang="ts">
import Header from '@/components/Header/Header.vue';
import About from '@/components/About/About.vue';
import Pokedex from '@/components/Pokedex/Pokedex.vue';
import GamesAndApps from '@/components/GamesAndApps/GamesAndApps.vue';
import TradingCards from '@/components/TradingCards/TradingCards.vue';
import News from '@/components/News/News.vue';
import Contact from '@/components/Contact/Contact.vue';
import Faq from '@/components/Faq/Faq.vue';
import ScrollToTopButton from '@/components/ScrollToTopButton/ScrollToTopButton.vue';
import Footer from '@/components/Footer/Footer.vue';
</script>
