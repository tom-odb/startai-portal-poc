<template>
  <div class="page-container opportunities-page">
    <header class="main-header">
      <div class="header-content">
        <span class="subtitle">{{ clientName }}</span>
        <div class="title-nav">
          <h1>Opportunities</h1>
          <RouterLink to="/timeline" class="alt-page-link">Horizon Timeline</RouterLink>
        </div>
      </div>
    </header>

    <!-- Scroll Indicators -->
    <div
      class="scroll-indicator scroll-indicator-left"
      :class="{ visible: showScrollLeft }"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="15 18 9 12 15 6"/>
      </svg>
    </div>
    <div
      class="scroll-indicator scroll-indicator-right"
      :class="{ visible: showScrollRight }"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </div>
    <div
      class="scroll-indicator scroll-indicator-top"
      :class="{ visible: showScrollTop }"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="18 15 12 9 6 15"/>
      </svg>
    </div>
    <div
      class="scroll-indicator scroll-indicator-bottom"
      :class="{ visible: showScrollBottom }"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="18 9 12 15 6 9"/>
      </svg>
    </div>

    <div ref="canvasWrapper" class="opportunities-wrapper" @scroll="updateScrollIndicators">
      <div
        class="opportunities-canvas"
        :style="{
          width: `${canvasSize.width}px`,
          height: `${canvasSize.height}px`
        }"
      >
        <div
          v-for="(opportunity, index) in positionedOpportunities"
          :key="opportunity.opportunityId"
          class="opportunity-card"
          :class="{ flipped: flippedCards.has(opportunity.opportunityId) }"
          :style="{
            left: `${opportunity.x}px`,
            top: `${opportunity.y}px`,
            transform: `rotate(${opportunity.rotation}deg)`
          }"
          @click="toggleFlip(opportunity.opportunityId)"
        >
          <div class="card-inner">
            <!-- Front of card -->
            <div class="card-front">
              <div class="card-header">
                <div class="card-number">{{ String(index + 1).padStart(2, '0') }}</div>
                <div class="card-id">{{ opportunity.opportunityId }}</div>
              </div>
              <div class="card-challenge">{{ opportunity.challenge }}</div>
              <div class="card-pain-point">
                <div class="pain-point-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 9v4"/>
                    <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636-2.87L13.637 3.59a1.914 1.914 0 0 0-3.274 0z"/>
                    <path d="M12 16h.01"/>
                  </svg>
                </div>
                <div class="pain-point-text">{{ opportunity.painPoint }}</div>
              </div>
            </div>

            <!-- Back of card -->
            <div class="card-back">
              <div class="card-back-content">
                <div class="detail-section">
                  <div class="detail-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                  </div>
                  <div class="detail-text">
                    <p>{{ opportunity.processName }} → {{ opportunity.processStep }}</p>
                  </div>
                </div>
                <div class="detail-section">
                  <div class="detail-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                      <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                  </div>
                  <div class="detail-text">
                    <p>{{ opportunity.desiredOutcome }}</p>
                  </div>
                </div>
                <div class="detail-section">
                  <div class="detail-icon ai-solution">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 3v3m0 12v3m9-9h-3M6 12H3m16.5 7.5l-2.1-2.1M6.6 6.6 4.5 4.5m12.9-.1 2.1-2.1m-13 13-2.1 2.1M12 8l-1.5 4h3L12 16"/>
                    </svg>
                  </div>
                  <div class="detail-text">
                    <p>{{ opportunity.suggestedAIUse }}</p>
                  </div>
                </div>
                <div class="detail-section">
                  <div class="detail-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="12" y1="20" x2="12" y2="10"/>
                      <line x1="18" y1="20" x2="18" y2="4"/>
                      <line x1="6" y1="20" x2="6" y2="16"/>
                    </svg>
                  </div>
                  <div class="detail-text">
                    <p>{{ opportunity.metricImpacted }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useTimeline } from '@/composables/useTimeline'

const { clientName, loadTimelineData } = useTimeline()

const opportunities = ref([])
const flippedCards = ref(new Set())
const canvasWrapper = ref(null)
const showScrollLeft = ref(false)
const showScrollRight = ref(false)
const showScrollTop = ref(false)
const showScrollBottom = ref(false)

// Load opportunities data and client name
onMounted(async () => {
  try {
    await loadTimelineData() // Load client name
    const response = await fetch('/opportunities.json')
    opportunities.value = await response.json()
    nextTick(() => {
      updateScrollIndicators()
    })
  } catch (error) {
    console.error('Error loading opportunities:', error)
  }
  window.addEventListener('resize', updateScrollIndicators)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateScrollIndicators)
})

// Calculate canvas size based on number of cards
const canvasSize = computed(() => {
  const cardCount = opportunities.value.length
  const cardWidth = 320
  const cardHeight = 260
  const minDistance = 200

  // Calculate approximate area needed
  const cardArea = cardWidth * cardHeight
  const totalArea = cardArea * cardCount * 2.5 // 2.5x multiplier for spacing

  // Calculate dimensions maintaining 16:9 aspect ratio
  const aspectRatio = 16 / 9
  const height = Math.sqrt(totalArea / aspectRatio)
  const width = height * aspectRatio

  // Ensure minimum size
  const minWidth = Math.max(width, window.innerWidth * 1.5)
  const minHeight = Math.max(height, window.innerHeight * 1.5)

  // Add extra padding for rotated cards
  const extraPadding = 100

  return {
    width: Math.round(minWidth + extraPadding * 2),
    height: Math.round(minHeight + extraPadding * 2)
  }
})

// Generate random positions for cards with scattered effect and collision avoidance
const positionedOpportunities = computed(() => {
  const positions = []
  const cardWidth = 320 // px
  const cardHeight = 260 // px
  const minDistance = 200 // Minimum distance between card centers to prevent full overlap

  // Seeded random function
  const random = (s) => {
    const x = Math.sin(s) * 10000
    return x - Math.floor(x)
  }

  // Biased random function - creates more values toward 0 (top-left)
  const biasedRandom = (s) => {
    const r = random(s)
    // Square the value to bias toward lower numbers
    return r * r
  }

  // Check if position overlaps too much with existing positions
  const hasMinimumDistance = (x, y, existingPositions) => {
    return existingPositions.every(pos => {
      const dx = Math.abs(x - pos.x)
      const dy = Math.abs(y - pos.y)
      const distance = Math.sqrt(dx * dx + dy * dy)
      return distance >= minDistance
    })
  }

  const width = canvasSize.value.width
  const height = canvasSize.value.height
  const padding = 150 // px padding from edges (increased for rotated cards)

  opportunities.value.forEach((opp, index) => {
    const seed = index * 2654435761
    let x, y
    let attempts = 0
    const maxAttempts = 50

    // Try to find a position with minimum overlap
    // Use biased random to favor top-left positions
    do {
      x = Math.round(padding + biasedRandom(seed + attempts) * (width - cardWidth - padding * 2))
      y = Math.round(padding + biasedRandom(seed + attempts + 1000) * (height - cardHeight - padding * 2))
      attempts++
    } while (!hasMinimumDistance(x, y, positions) && attempts < maxAttempts)

    const rotation = Math.round(-15 + random(seed + 2) * 30)

    positions.push({ x, y })

    return {
      ...opp,
      x,
      y,
      rotation
    }
  })

  return opportunities.value.map((opp, index) => ({
    ...opp,
    x: Math.round(positions[index].x),
    y: Math.round(positions[index].y),
    rotation: Math.round(-15 + random(index * 2654435761 + 2) * 30)
  }))
})

// Update scroll indicators
function updateScrollIndicators() {
  if (!canvasWrapper.value) return

  const wrapper = canvasWrapper.value
  const scrollLeftPos = wrapper.scrollLeft
  const scrollTopPos = wrapper.scrollTop
  const maxScrollLeft = wrapper.scrollWidth - wrapper.clientWidth
  const maxScrollTop = wrapper.scrollHeight - wrapper.clientHeight

  showScrollLeft.value = scrollLeftPos > 50
  showScrollRight.value = scrollLeftPos < maxScrollLeft - 50
  showScrollTop.value = scrollTopPos > 50
  showScrollBottom.value = scrollTopPos < maxScrollTop - 50
}

// Toggle card flip
function toggleFlip(opportunityId) {
  if (flippedCards.value.has(opportunityId)) {
    flippedCards.value.delete(opportunityId)
  } else {
    flippedCards.value.add(opportunityId)
  }
  // Trigger reactivity
  flippedCards.value = new Set(flippedCards.value)
}
</script>
