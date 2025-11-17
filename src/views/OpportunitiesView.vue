<template>
  <div class="page-container opportunities-page">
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
        <OpportunityCard
          v-for="(opp, index) in positionedOpportunities"
          :key="opp.opportunityId"
          :opportunity="opp"
          :index="index + 1"
          :position="{ x: opp.x, y: opp.y, rotation: opp.rotation }"
          :is-flipped="flippedCards.has(opp.opportunityId)"
          @flip="toggleFlip(opp.opportunityId)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useInitiatives } from '@/composables/useInitiatives'
import OpportunityCard from '@/components/OpportunityCard.vue'

const route = useRoute()
const { loadTimelineData } = useInitiatives()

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
    const clientId = route.params.clientId
    await loadTimelineData(clientId) // Load client name
    const response = await fetch(`/clients/${clientId}/opportunities.json`)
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
