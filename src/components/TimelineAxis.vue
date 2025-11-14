<template>
  <div class="timeline-axis">
    <div class="axis-line"></div>
    <div class="year-markers">
      <div
        v-for="year in years"
        :key="year"
        v-show="getYearPosition(year) !== null"
        class="year-marker"
        :style="{ left: `${getYearPosition(year)}px` }"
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
        :style="{ left: `${getQuarterPosition(index)}px` }"
      >
        <div class="marker-dot" :class="{ active: isCurrentQuarter(quarter) }"></div>
        <span class="marker-text-wrapper">
          <span class="marker-label">{{ quarter.label }}</span>
          <span class="marker-desc">{{ quarter.description }}</span>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  quarters: {
    type: Array,
    required: true
  },
  years: {
    type: Array,
    required: true
  },
  quarterGroups: {
    type: Object,
    default: () => ({})
  },
  minWidth: {
    type: String,
    default: '150vw'
  }
})

// Get quarter position in pixels based on actual card count
function getQuarterPosition(index) {
  const cardWidth = 280
  const staggerOffset = 140
  const quarterGap = 200
  const startOffset = 140

  let position = startOffset

  for (let i = 0; i < index; i++) {
    const qId = props.quarters[i].id
    const cardsInQuarter = props.quarterGroups[qId]?.length || 0
    const quarterWidth = cardsInQuarter > 0
      ? cardWidth + (cardsInQuarter - 1) * staggerOffset
      : 0
    position += quarterWidth + quarterGap
  }

  return position
}

// Get year position in pixels - only show if Q1 exists
function getYearPosition(year) {
  const firstQuarterOfYear = props.quarters.find(q => q.year === year && q.quarter === 1)
  if (!firstQuarterOfYear) return 0

  const q1Index = props.quarters.findIndex(q => q.id === firstQuarterOfYear.id)

  // Don't show year label before first quarter
  if (q1Index === 0) return null

  return getQuarterPosition(q1Index) - 28 // offset for label positioning
}

// Check if quarter is the current quarter based on today's date
function isCurrentQuarter(quarter) {
  const today = new Date()
  const currentYear = today.getFullYear()
  const currentMonth = today.getMonth() + 1
  const currentQuarter = Math.ceil(currentMonth / 3)

  return quarter.year === currentYear && quarter.quarter === currentQuarter
}
</script>

<style scoped lang="scss">
.timeline-axis {
  position: relative;
  min-width: v-bind(minWidth);
}

.axis-line {
  height: 3px;
  background: linear-gradient(90deg,
    var(--color-accent) 0%,
    var(--color-accent) 33%,
    var(--color-accent-light) 66%,
    var(--color-border) 100%);
  border-radius: 2px;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    right: -8px;
    top: 50%;
    transform: translateY(-50%);
    width: 0;
    height: 0;
    border-left: 8px solid var(--color-border);
    border-top: 5px solid transparent;
    border-bottom: 5px solid transparent;
  }
}

.year-markers {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
}

.year-marker {
  position: absolute;
  top: -32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 2;
}

.year-line {
  width: 2px;
  height: 32px;
  background: linear-gradient(to bottom,
    rgba(102, 126, 234, 0.5) 0%,
    rgba(102, 126, 234, 0.1) 100%);
}

.year-label {
  position: absolute;
  top: -27px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: var(--color-accent);
  background: var(--color-bg);
  padding: 4px 12px;
  border: 2px solid var(--color-accent);
  border-radius: 0;
}

.phase-markers {
  display: flex;
  justify-content: space-between;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}

.phase-marker {
  position: absolute;
  top: -7px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xs);
}

.marker-dot {
  width: 16px;
  height: 16px;
  background: var(--color-surface);
  border: 3px solid var(--color-accent);
  border-radius: 50%;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
  position: relative;
  z-index: 10;

  &.active {
    animation: pulse 2s ease-in-out infinite;
  }
}

.marker-text-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--color-bg);
  position: relative;
  z-index: 2;
  transform: translateY(-8px);
  padding-bottom: 12px;
}

.marker-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  margin-top: var(--spacing-sm);
}

.marker-desc {
  font-size: 11px;
  color: var(--color-text-light);
  text-align: center;
  max-width: 120px;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(102, 126, 234, 0.3);
  }
}
</style>
