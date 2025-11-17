<template>
  <div class="client-select-container">
    <div class="select-header">
      <h1>Select Client</h1>
      <p>Choose a client to view their AI roadmap</p>
    </div>

    <div v-if="loading" class="loading">
      <p>Loading clients...</p>
    </div>

    <div v-else-if="error" class="error">
      <p>Error loading clients: {{ error }}</p>
    </div>

    <div v-else class="client-grid">
      <RouterLink
        v-for="client in clients"
        :key="client.id"
        :to="`/${client.id}/timeline`"
        class="client-card"
      >
        <div class="client-card-content">
          <h2>{{ client.name }}</h2>
          <span class="client-arrow">→</span>
        </div>
      </RouterLink>
    </div>

    <div v-if="!loading && clients.length === 0" class="empty-state">
      <p>No clients available</p>
      <p class="help-text">Use the Python notebook to import client data</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

const clients = ref([])
const loading = ref(true)
const error = ref(null)

onMounted(async () => {
  try {
    const response = await fetch('/clients/index.json')
    if (!response.ok) {
      throw new Error(`Failed to fetch clients: ${response.statusText}`)
    }
    const data = await response.json()
    clients.value = data.clients || []
  } catch (err) {
    console.error('Error loading clients:', err)
    error.value = err.message
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.client-select-container {
  min-height: calc(100vh - 80px);
  padding: 60px 40px;
  max-width: 1200px;
  margin: 0 auto;
}

.select-header {
  text-align: center;
  margin-bottom: 60px;
}

.select-header h1 {
  font-size: 42px;
  font-weight: 600;
  margin-bottom: 16px;
  color: var(--text-primary);
}

.select-header p {
  font-size: 18px;
  color: var(--text-secondary);
}

.loading,
.error,
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary);
}

.error {
  color: #e53e3e;
}

.help-text {
  margin-top: 12px;
  font-size: 14px;
  opacity: 0.7;
}

.client-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-top: 40px;
}

.client-card {
  background: var(--card-bg);
  border: 2px solid var(--border-color);
  border-radius: 16px;
  padding: 32px;
  text-decoration: none;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.client-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #8b5cf6, #ec4899);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
}

.client-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
  border-color: var(--accent-purple);
}

.client-card:hover::before {
  transform: scaleX(1);
}

.client-card-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.client-card h2 {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.client-arrow {
  font-size: 28px;
  color: var(--accent-purple);
  opacity: 0.6;
  transition: all 0.3s ease;
}

.client-card:hover .client-arrow {
  opacity: 1;
  transform: translateX(4px);
}

/* CSS Variables (should match your existing theme) */
:root {
  --card-bg: #ffffff;
  --border-color: #e2e8f0;
  --text-primary: #1a202c;
  --text-secondary: #718096;
  --accent-purple: #8b5cf6;
}

/* Dark mode support (if needed) */
@media (prefers-color-scheme: dark) {
  :root {
    --card-bg: #1e293b;
    --border-color: #334155;
    --text-primary: #f1f5f9;
    --text-secondary: #94a3b8;
  }
}
</style>
