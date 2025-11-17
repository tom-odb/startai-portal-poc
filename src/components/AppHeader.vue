<template>
  <header class="main-header">
    <div class="header-content" v-if="clientName">
      <div class="subtitle">
        <RouterLink to="/" class="home-link">← Clients</RouterLink>
        <span>{{ clientName }} &#8212; StartAI</span>
      </div>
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
import { ref, computed, onMounted, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const clientName = ref('')

const PAGE_TITLES = {
  timeline: 'Tijdlijn',
  opportunities: 'Opportuniteiten',
  clients: 'Clients'
}

const currentPageTitle = computed(() => {
  return PAGE_TITLES[route.name] || 'Timeline'
})

const otherPageTitle = computed(() => {
  return route.name === 'timeline' ? PAGE_TITLES.opportunities : PAGE_TITLES.timeline
})

const otherPageRoute = computed(() => {
  const clientId = route.params.clientId
  if (!clientId) return '/'
  return route.name === 'timeline' ? `/${clientId}/opportunities` : `/${clientId}/timeline`
})

// Load client name from timeline data
async function loadClientName() {
  const clientId = route.params.clientId
  if (!clientId) {
    clientName.value = ''
    return
  }

  try {
    const response = await fetch(`/clients/${clientId}/initiatives.json`)
    if (!response.ok) throw new Error('Failed to load client data')
    const data = await response.json()
    clientName.value = data.clientName || clientId
  } catch (error) {
    console.error('Error loading client name:', error)
    clientName.value = clientId
  }
}

onMounted(() => {
  loadClientName()
})

// Reload client name when route changes
watch(() => route.params.clientId, () => {
  loadClientName()
})
</script>
