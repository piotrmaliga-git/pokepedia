<template>
  <header
    class="bg-pokeball-dark/75 bg-hero bg-cover bg-fixed bg-center bg-no-repeat bg-blend-multiply">
    <Navbar />
    <Hero />
  </header>
  <PokeballDivider />
</template>

<script setup lang="ts">
import Navbar from '@/components/Navbar/Navbar.vue';
import Hero from '@/components/Hero/Hero.vue';
import PokeballDivider from '@/components/PokeballDivider/PokeballDivider.vue';
</script>
