<template>
  <div class="detail-blade" :class="{ active: isOpen }">
    <div class="blade-header">
      <div class="blade-title-section">
        <span class="blade-number">{{ useCase?.displayIndex ? String(useCase.displayIndex).padStart(2, '0') : '' }}</span>
        <h2 class="blade-title">{{ useCase?.title }}</h2>
      </div>
      <button class="blade-close" @click="$emit('close')">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
    <div class="blade-content">
      <div class="blade-info-grid">
        <div class="blade-card">
          <div class="card-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div class="blade-card-content">
            <h3>Pijnpunten</h3>
            <p class="blade-text">{{ useCase?.pijnpunten }}</p>
          </div>
        </div>
        <div class="blade-card">
          <div class="card-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </div>
          <div class="blade-card-content">
            <h3>Betere uitkomst</h3>
            <p class="blade-text">{{ useCase?.uitkomst }}</p>
          </div>
        </div>
        <div class="blade-card">
          <div class="card-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div class="blade-card-content">
            <h3>Proces</h3>
            <p class="blade-text">{{ useCase?.proces }}</p>
          </div>
        </div>
      </div>

      <div class="blade-kpi-section">
        <h3>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="20" x2="12" y2="10"/>
            <line x1="18" y1="20" x2="18" y2="4"/>
            <line x1="6" y1="20" x2="6" y2="16"/>
          </svg>
          Key Performance Indicators
        </h3>
        <div class="kpi-list">
          <div class="kpi-item">
            <span class="kpi-icon">📊</span>
            <span class="kpi-text">{{ useCase?.kpi }}</span>
          </div>
        </div>
      </div>

      <div class="blade-opportunities-section" v-if="useCase?.opportunities && useCase.opportunities.length > 0">
        <button class="opportunities-header" @click="opportunitiesExpanded = !opportunitiesExpanded">
          <h3>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            Opportunities ({{ useCase.opportunities.length }})
          </h3>
          <svg
            class="collapse-icon"
            :class="{ expanded: opportunitiesExpanded }"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
        <div class="opportunities-content" :class="{ expanded: opportunitiesExpanded }">
          <div class="opportunity-list">
            <div
              v-for="opportunity in opportunityDetails"
              :key="opportunity.id"
              class="opportunity-item"
            >
              <span class="opportunity-description">{{ opportunity.description }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="blade-timeline-section">
        <h3>Roadmap</h3>
        <div class="blade-timeline-viz">
          <div class="blade-timeline-axis">
            <div class="blade-axis-line"></div>
            <div class="blade-phase-marker" style="left: calc(16.67% - 8px);">
              <div class="marker-dot"></div>
              <span class="marker-text-wrapper">
                <span class="marker-label">Now</span>
              </span>
            </div>
            <div class="blade-phase-marker" style="left: calc(50% - 8px);">
              <div class="marker-dot"></div>
              <span class="marker-text-wrapper">
                <span class="marker-label">Next</span>
              </span>
            </div>
            <div class="blade-phase-marker" style="left: calc(83.33% - 8px);">
              <div class="marker-dot"></div>
              <span class="marker-text-wrapper">
                <span class="marker-label">Later</span>
              </span>
            </div>
          </div>
          <div class="blade-timeline-phases">
            <div class="blade-timeline-phase">
              <ul class="phase-items">
                <li v-if="!useCase?.now || useCase.now.length === 0" class="empty">
                  Geen items gepland
                </li>
                <li v-for="(item, index) in useCase?.now" :key="index">
                  {{ item }}
                </li>
              </ul>
            </div>
            <div class="blade-timeline-phase">
              <ul class="phase-items">
                <li v-if="!useCase?.next || useCase.next.length === 0" class="empty">
                  Geen items gepland
                </li>
                <li v-for="(item, index) in useCase?.next" :key="index">
                  {{ item }}
                </li>
              </ul>
            </div>
            <div class="blade-timeline-phase">
              <ul class="phase-items">
                <li v-if="!useCase?.later || useCase.later.length === 0" class="empty">
                  Geen items gepland
                </li>
                <li v-for="(item, index) in useCase?.later" :key="index">
                  {{ item }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  useCase: {
    type: Object,
    default: null
  }
})

defineEmits(['close'])

const opportunitiesExpanded = ref(false)
const opportunitiesData = ref([])

// Load opportunities data
onMounted(async () => {
  try {
    const response = await fetch('/opportunities.json')
    opportunitiesData.value = await response.json()
  } catch (error) {
    console.error('Error loading opportunities:', error)
  }
})

// Get opportunity details with descriptions
const opportunityDetails = computed(() => {
  if (!props.useCase?.opportunities || !opportunitiesData.value.length) return []

  return props.useCase.opportunities.map(oppId => {
    const opp = opportunitiesData.value.find(o => o.opportunityId === oppId)
    return {
      id: oppId,
      description: opp?.desiredOutcome || oppId
    }
  })
})
</script>
