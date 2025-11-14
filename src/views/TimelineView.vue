<template>
  <div class="page-container" @click="handleClickOutside">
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
      <TimelineAxis
        :quarters="quarters"
        :years="years"
        :quarter-groups="quarterGroups"
        :min-width="`${containerWidth}px`"
      />

      <!-- Timeline Items -->
      <div class="timeline-items" :style="{ minHeight: `${containerHeight}px`, minWidth: `${containerWidth}px` }">
        <div
          v-for="item in positionedItems"
          :key="`group-${item.useCase.id}`"
          class="timeline-item-group"
          @mouseenter="hoveredItem = item.useCase.id"
          @mouseleave="hoveredItem = null"
        >
          <div
            class="timeline-connector"
            :class="{
              hover: hoveredItem === item.useCase.id,
              active: activeItem === item.useCase.id
            }"
            :style="{
              left: `${item.position + 20}px`,
              height: `${item.top}px`,
              top: '0px'
            }"
          ></div>
          <TimelineItem
            :use-case="item.useCase"
            :index="positionedItems.findIndex(i => i.useCase.id === item.useCase.id) + 1"
            :position-px="item.position"
            :top="item.top"
            :phase-indicators="item.phaseIndicators"
            :is-active="activeItem === item.useCase.id"
            @toggle="togglePreview"
            @open-blade="openBlade"
          />
        </div>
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
import TimelineAxis from '@/components/TimelineAxis.vue'

const {
  timelineData,
  quarters,
  years,
  activeItem,
  isBladeOpen,
  selectedUseCase,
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
const containerWidth = ref(0)

// Group use cases by quarter for spacing calculations
const quarterGroups = computed(() => {
  if (!timelineData.value) return {}

  const groups = {}
  timelineData.value.useCases.forEach(useCase => {
    const quarter = useTimeline().getQuarter(useCase.startDate)
    if (!groups[quarter.id]) {
      groups[quarter.id] = []
    }
    groups[quarter.id].push(useCase)
  })
  return groups
})

// Position timeline items
const positionedItems = computed(() => {
  if (!timelineData.value) return []

  const quarterGroupsData = quarterGroups.value

  const items = []
  const rowHeight = 240
  const startY = 100
  const rowOccupancy = {}

  // Sort by start date
  const sortedUseCases = [...timelineData.value.useCases].sort((a, b) => {
    return new Date(a.startDate) - new Date(b.startDate)
  })

  sortedUseCases.forEach(useCase => {
    const basePosition = dateToPosition(useCase.startDate, quarterGroupsData)
    const quarter = useTimeline().getQuarter(useCase.startDate)
    const sameQuarterItems = quarterGroupsData[quarter.id]
    const indexInGroup = sameQuarterItems.findIndex(uc => uc.id === useCase.id)

    const staggerOffset = 140
    const horizontalOffset = indexInGroup * staggerOffset

    // Add small offset to first item in quarter to avoid overlapping with marker
    const markerOffset = indexInGroup === 0 ? 56 : 0

    const position = basePosition + horizontalOffset + markerOffset
    const phaseIndicators = calculatePhaseIndicators(useCase.startDate, useCase.endDate)

    // Find row with no overlap
    const cardWidthPx = 280 // timeline item width in pixels
    const itemLeft = position
    const itemRight = position + cardWidthPx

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

  // Calculate container width based on rightmost item
  // Find the item with the highest position + card width
  const cardWidthPx = 280
  const extraSpacePx = 700 // 25% of base unit (2800px)
  const maxPosition = items.length > 0
    ? Math.max(...items.map(item => item.position + cardWidthPx))
    : 1000
  containerWidth.value = maxPosition + extraSpacePx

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
        // item.position is already in pixels, add half card width for center
        const cardWidth = 280
        const itemCenterX = item.position + (cardWidth / 2)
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
