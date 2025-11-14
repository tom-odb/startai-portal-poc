<template>
  <div
    class="opportunity-card"
    :class="[
      { flipped: isFlipped },
      `importance-${importanceLevel}`
    ]"
    :style="{
      left: `${position.x}px`,
      top: `${position.y}px`,
      transform: `rotate(${position.rotation}deg)`
    }"
    @click="$emit('flip')"
  >
    <div class="card-inner">
      <!-- Front of card -->
      <div class="card-front">
        <div class="card-header">
          <div class="card-number">{{ String(index).padStart(2, '0') }}</div>
          <div class="card-id">{{ opportunity.opportunityId }}</div>
        </div>
        <div class="card-challenge">{{ opportunity.challenge }}</div>
        <div class="card-pain-point">
          <div class="pain-point-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <circle cx="12" cy="12" r="10"/>
              <path d="M8 12h8M12 8v8"/>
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
                <circle cx="12" cy="12" r="10"/>
                <circle cx="12" cy="12" r="4"/>
              </svg>
            </div>
            <div class="detail-text">
              <p>{{ opportunity.desiredOutcome }}</p>
            </div>
          </div>
          <div class="detail-section">
            <div class="detail-icon ai-solution">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/>
                <path d="M19 15l0.75 2.25L22 18l-2.25 0.75L19 21l-0.75-2.25L16 18l2.25-0.75L19 15z"/>
              </svg>
            </div>
            <div class="detail-text">
              <p>{{ opportunity.suggestedAIUse }}</p>
            </div>
          </div>
          <div class="detail-section">
            <div class="detail-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                <polyline points="16 7 22 7 22 13"/>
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
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  opportunity: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    required: true
  },
  position: {
    type: Object,
    required: true
  },
  isFlipped: {
    type: Boolean,
    default: false
  }
})

defineEmits(['flip'])

// Calculate importance level based on score
// Higher scores are better opportunities
// 0: none (light gray), 1-2: low (gray), 3-4: high (blue), 5: priority (green)
const importanceLevel = computed(() => {
  const score = props.opportunity.importance
  if (!score) return 'none'
  if (score >= 5) return 'priority'
  if (score >= 3) return 'high'
  return 'low'
})
</script>

<style scoped lang="scss">
.opportunity-card {
  position: absolute;
  width: 320px;
  height: 260px;
  cursor: pointer;
  perspective: 1000px;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;

  &:hover {
    z-index: 10;
    transform: scale(1.05) !important;
  }

  &.flipped {
    .card-inner {
      transform: rotateY(180deg);
    }
  }
}

.card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.6s;
  transform-style: preserve-3d;
}

.card-front,
.card-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-left: 3px solid var(--color-accent);
  padding: var(--spacing-md);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

// Importance-based colors (positive scale: muted purple → vibrant magenta)
// Scale uses brightness/saturation to show increasing value and opportunity
.importance-none {
  .card-front,
  .card-back {
    border-left-color: #d1d5db; // gray-300 - neutral, unscored
  }

  .card-number {
    background: linear-gradient(135deg, #d1d5db, #9ca3af);
  }

  .card-id {
    color: #9ca3af;
  }

  .pain-point-icon {
    background: linear-gradient(135deg, rgba(209, 213, 219, 0.15), rgba(156, 163, 175, 0.15));
    color: #9ca3af;
  }
}

.importance-low {
  .card-front,
  .card-back {
    border-left-color: #c4b5fd; // violet-300 - soft, emerging value
  }

  .card-number {
    background: linear-gradient(135deg, #c4b5fd, #a78bfa);
  }

  .card-id {
    color: #a78bfa;
  }

  .pain-point-icon {
    background: linear-gradient(135deg, rgba(196, 181, 253, 0.15), rgba(167, 139, 250, 0.15));
    color: #a78bfa;
  }
}

.importance-high {
  .card-front,
  .card-back {
    border-left-color: #a78bfa; // violet-400 - strong value
  }

  .card-number {
    background: linear-gradient(135deg, #a78bfa, #8b5cf6);
  }

  .card-id {
    color: #8b5cf6;
  }

  .pain-point-icon {
    background: linear-gradient(135deg, rgba(167, 139, 250, 0.15), rgba(139, 92, 246, 0.15));
    color: #8b5cf6;
  }
}

.importance-priority {
  .card-front,
  .card-back {
    border-left-color: #d946ef; // fuchsia-500 - maximum value, top opportunity
    box-shadow: 0 4px 16px rgba(217, 70, 239, 0.4);
  }

  .card-number {
    background: linear-gradient(135deg, #d946ef, #c026d3);
  }

  .card-id {
    color: #c026d3;
  }

  .pain-point-icon {
    background: linear-gradient(135deg, rgba(217, 70, 239, 0.15), rgba(192, 38, 211, 0.15));
    color: #c026d3;
  }
}

.card-front {
  justify-content: space-between;
}

.card-back {
  transform: rotateY(180deg);
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--color-border);
    border-radius: 2px;
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.card-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, var(--color-accent), var(--color-accent-light));
  color: white;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.card-id {
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--color-accent);
}

.card-challenge {
  font-size: 14px;
  color: var(--color-text-light);
  line-height: 1.3;
  margin-top: var(--spacing-sm);
}

.card-pain-point {
  display: flex;
  gap: var(--spacing-sm);
  align-items: flex-start;
  margin-top: auto;
}

.pain-point-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: linear-gradient(135deg, rgba(234, 179, 8, 0.15), rgba(202, 138, 4, 0.15));
  color: #eab308;

  svg {
    width: 20px;
    height: 20px;
  }
}

.pain-point-text {
  flex: 1;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  line-height: 1.4;
}

.card-back-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.detail-section {
  display: flex;
  gap: var(--spacing-sm);
  align-items: flex-start;

  p {
    font-size: 13px;
    line-height: 1.6;
    color: var(--color-text);
    margin: 0;
  }
}

.detail-icon {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
  color: var(--color-accent);
  margin-top: 2px;

  svg {
    width: 16px;
    height: 16px;
  }

  &.ai-solution {
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(109, 40, 217, 0.1));
    color: #8b5cf6;
  }
}

.detail-text {
  flex: 1;
  min-width: 0;
  margin-top: 4px;
}
</style>
