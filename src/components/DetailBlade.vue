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
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <circle cx="12" cy="12" r="10"/>
              <path d="M8 12h8M12 8v8"/>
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
              <circle cx="12" cy="12" r="10"/>
              <circle cx="12" cy="12" r="4"/>
            </svg>
          </div>
          <div class="blade-card-content">
            <h3>Doelen</h3>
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
        <div class="blade-card" v-if="useCase?.opportunities && useCase.opportunities.length > 0">
          <div class="card-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
          </div>
          <div class="blade-card-content">
            <h3>Opportuniteiten ({{ useCase.opportunities.length }})</h3>
            <ul class="blade-list">
              <li v-for="opportunity in opportunityDetails" :key="opportunity.id">
                {{ opportunity.description }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="blade-kpi-section" v-if="useCase?.kpi && useCase.kpi.length > 0">
        <h3>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
            <polyline points="16 7 22 7 22 13"/>
          </svg>
          KPI's
        </h3>
        <ul class="kpi-list">
          <li
            v-for="(kpi, index) in useCase.kpi"
            :key="index"
            class="kpi-item"
          >
            {{ kpi }}
          </li>
        </ul>
      </div>

      <div class="blade-timeline-section">
        <h3>Roadmap</h3>
        <div class="blade-timeline-viz">
          <div class="blade-timeline-axis">
            <div class="blade-axis-line"></div>
            <div class="blade-phase-marker" style="left: calc(16.67% - 8px);">
              <div class="marker-dot"></div>
              <span class="marker-text-wrapper">
                <span class="marker-label">Nu</span>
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
