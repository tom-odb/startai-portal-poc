<template>
  <div id="app">
    <AppHeader />
    <RouterView />
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
</script>

<style lang="scss">
@import '@/assets/styles/main.scss';
</style>
