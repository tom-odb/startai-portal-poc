<template>
  <div class="page-container" @click="handleClickOutside">
    <header class="main-header">
      <div class="header-content">
        <span class="subtitle">{{ clientName }}</span>
        <div class="title-nav">
          <h1>Horizon Timeline</h1>
          <RouterLink to="/opportunities" class="alt-page-link">Opportunities</RouterLink>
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

    <div ref="timelineWrapper" class="timeline-wrapper" @scroll="updateScrollIndicators">
      <!-- Timeline Axis -->
      <div class="timeline-axis">
        <div class="axis-line"></div>
        <div class="year-markers">
          <div
            v-for="year in years"
            :key="year"
            class="year-marker"
            :style="{ left: `${getYearPosition(year)}%` }"
          >
            <div class="year-line"></div>
            <span class="year-label">{{ year }}</span>
          </div>
        </div>
        <div class="phase-markers">
          <div
            v-for="(quarter, index) in quarters"
            :key="quarter.id"
            class="phase-marker"
            :data-phase="quarter.id"
            :style="{ left: `${getQuarterPosition(index)}%` }"
          >
            <div class="marker-dot" :class="{ active: isCurrentQuarter(quarter) }"></div>
            <span class="marker-text-wrapper">
              <span class="marker-label">{{ quarter.label }}</span>
              <span class="marker-desc">{{ quarter.description }}</span>
            </span>
          </div>
        </div>
      </div>

      <!-- Timeline Items -->
      <div class="timeline-items" :style="{ minHeight: `${containerHeight}px` }">
        <div
          v-for="item in positionedItems"
          :key="item.useCase.id"
          class="timeline-connector"
          :class="{ hover: hoveredItem === item.useCase.id }"
          :style="{
            left: `calc(${item.position}% + 20px)`,
            height: `${item.top}px`,
            top: '0px'
          }"
        ></div>
        <TimelineItem
          v-for="(item, index) in positionedItems"
          :key="item.useCase.id"
          :use-case="item.useCase"
          :index="index + 1"
          :position="item.position"
          :top="item.top"
          :phase-indicators="item.phaseIndicators"
          :is-active="activeItem === item.useCase.id"
          @toggle="togglePreview"
          @open-blade="openBlade"
          @hover="hoveredItem = $event"
          @unhover="hoveredItem = null"
        />
      </div>
    </div>

    <!-- Detail Blade -->
    <DetailBlade
      :is-open="isBladeOpen"
      :use-case="selectedUseCase"
      @close="closeBlade"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, onUnmounted } from 'vue'
import { useTimeline } from '@/composables/useTimeline'
import TimelineItem from '@/components/TimelineItem.vue'
import DetailBlade from '@/components/DetailBlade.vue'

const {
  timelineData,
  quarters,
  years,
  activeItem,
  isBladeOpen,
  selectedUseCase,
  clientName,
  loadTimelineData,
  dateToPosition,
  calculatePhaseIndicators,
  togglePreview: togglePreviewComposable,
  openBlade: openBladeComposable,
  closeBlade: closeBladeComposable
} = useTimeline()

const timelineWrapper = ref(null)
const hoveredItem = ref(null)
const showScrollLeft = ref(false)
const showScrollRight = ref(false)
const showScrollTop = ref(false)
const showScrollBottom = ref(false)
const containerHeight = ref(900)

// Get quarter position
function getQuarterPosition(index) {
  const totalQuarters = quarters.value.length
  const spacing = 85
  const startOffset = 5
  return startOffset + (index * (spacing / (totalQuarters - 1)))
}

// Get year position
function getYearPosition(year) {
  const firstQuarterOfYear = quarters.value.find(q => q.year === year && q.quarter === 1)
  if (!firstQuarterOfYear) return 0

  const q1Index = quarters.value.findIndex(q => q.id === firstQuarterOfYear.id)
  const totalQuarters = quarters.value.length
  const spacing = 85
  const startOffset = 5
  return startOffset + (q1Index * (spacing / (totalQuarters - 1))) - 2
}

// Check if quarter is the current quarter based on today's date
function isCurrentQuarter(quarter) {
  const today = new Date()
  const currentYear = today.getFullYear()
  const currentMonth = today.getMonth() + 1
  const currentQuarter = Math.ceil(currentMonth / 3)

  return quarter.year === currentYear && quarter.quarter === currentQuarter
}

// Position timeline items
const positionedItems = computed(() => {
  if (!timelineData.value) return []

  // Group use cases by their start quarter
  const quarterGroups = {}
  timelineData.value.useCases.forEach(useCase => {
    const quarter = useTimeline().getQuarter(useCase.startDate)
    if (!quarterGroups[quarter.id]) {
      quarterGroups[quarter.id] = []
    }
    quarterGroups[quarter.id].push(useCase)
  })

  const items = []
  const rowHeight = 240
  const startY = 100
  const rowOccupancy = {}

  // Sort by start date
  const sortedUseCases = [...timelineData.value.useCases].sort((a, b) => {
    return new Date(a.startDate) - new Date(b.startDate)
  })

  sortedUseCases.forEach(useCase => {
    const basePosition = dateToPosition(useCase.startDate)
    const quarter = useTimeline().getQuarter(useCase.startDate)
    const sameQuarterItems = quarterGroups[quarter.id]
    const indexInGroup = sameQuarterItems.findIndex(uc => uc.id === useCase.id)
    const horizontalOffset = indexInGroup * 5

    // Add small offset to first item in quarter to avoid overlapping with marker
    const markerOffset = indexInGroup === 0 ? 2 : 0

    const position = basePosition + horizontalOffset + markerOffset
    const phaseIndicators = calculatePhaseIndicators(useCase.startDate, useCase.endDate)

    // Find row with no overlap
    const cardWidthPercent = 20
    const itemLeft = position
    const itemRight = position + cardWidthPercent

    let rowIndex = 0
    let placed = false

    while (!placed) {
      if (!rowOccupancy[rowIndex]) {
        rowOccupancy[rowIndex] = []
      }

      const hasOverlap = rowOccupancy[rowIndex].some(occupied => {
        return itemRight > occupied.left && itemLeft < occupied.right
      })

      if (!hasOverlap) {
        const top = startY + (rowIndex * rowHeight)
        items.push({
          useCase,
          position,
          top,
          phaseIndicators
        })

        rowOccupancy[rowIndex].push({
          left: itemLeft,
          right: itemRight
        })

        placed = true
      } else {
        rowIndex++
      }
    }
  })

  // Update container height
  const maxRow = Math.max(...Object.keys(rowOccupancy).map(k => parseInt(k)))
  containerHeight.value = startY + (maxRow * 240) + 400

  return items
})

// Update scroll indicators
function updateScrollIndicators() {
  if (!timelineWrapper.value) return

  const wrapper = timelineWrapper.value
  const scrollLeftPos = wrapper.scrollLeft
  const scrollTopPos = wrapper.scrollTop
  const maxScrollLeft = wrapper.scrollWidth - wrapper.clientWidth
  const maxScrollTop = wrapper.scrollHeight - wrapper.clientHeight

  showScrollLeft.value = scrollLeftPos > 50
  showScrollRight.value = scrollLeftPos < maxScrollLeft - 50
  showScrollTop.value = scrollTopPos > 50
  showScrollBottom.value = scrollTopPos < maxScrollTop - 50
}

// Toggle preview
function togglePreview(useCaseId) {
  togglePreviewComposable(useCaseId)

  if (activeItem.value) {
    nextTick(() => {
      const item = positionedItems.value.find(i => i.useCase.id === useCaseId)
      if (item && timelineWrapper.value) {
        const itemCenterX = (item.position / 100) * timelineWrapper.value.scrollWidth
        const itemCenterY = item.top + 200

        const targetScrollLeft = itemCenterX - (timelineWrapper.value.clientWidth / 2)
        const targetScrollTop = itemCenterY - (timelineWrapper.value.clientHeight / 2)

        timelineWrapper.value.scrollTo({
          left: targetScrollLeft,
          top: targetScrollTop,
          behavior: 'smooth'
        })
      }
    })
  }
}

// Open blade
function openBlade(useCaseId) {
  openBladeComposable(useCaseId)
}

// Close blade
function closeBlade() {
  closeBladeComposable()
  // Also collapse any active timeline item
  if (activeItem.value) {
    togglePreviewComposable(null)
  }
}

// Handle click outside to collapse active item
function handleClickOutside(e) {
  // Check if click is outside timeline items
  const clickedOnItem = e.target.closest('.timeline-item')
  if (!clickedOnItem && activeItem.value) {
    togglePreviewComposable(null)
  }
}

// Handle escape key
function handleEscape(e) {
  if (e.key === 'Escape' && isBladeOpen.value) {
    closeBlade()
  }
}

// Initialize
onMounted(async () => {
  await loadTimelineData()
  nextTick(() => {
    updateScrollIndicators()
  })
  window.addEventListener('resize', updateScrollIndicators)
  document.addEventListener('keydown', handleEscape)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateScrollIndicators)
  document.removeEventListener('keydown', handleEscape)
})
</script>
