<template>
  <header class="main-header">
    <div class="header-content">
      <span class="subtitle">{{ clientName }} &#8212; StartAI</span>
      <div class="title-nav">
        <h1>{{ currentPageTitle }}</h1>
        <RouterLink :to="otherPageRoute" class="alt-page-link">
          {{ otherPageTitle }}
        </RouterLink>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const clientName = ref('')

const PAGE_TITLES = {
  timeline: 'Tijdlijn',
  opportunities: 'Opportuniteiten'
}

const currentPageTitle = computed(() => {
  return PAGE_TITLES[route.name] || 'Timeline'
})

const otherPageTitle = computed(() => {
  return route.name === 'timeline' ? PAGE_TITLES.opportunities : PAGE_TITLES.timeline
})

const otherPageRoute = computed(() => {
  return route.name === 'timeline' ? '/opportunities' : '/timeline'
})

// Load client name from timeline data
onMounted(async () => {
  try {
    const response = await fetch('/usecases.json')
    const data = await response.json()
    clientName.value = data.clientName || ''
  } catch (error) {
    console.error('Error loading client name:', error)
  }
})
</script>
