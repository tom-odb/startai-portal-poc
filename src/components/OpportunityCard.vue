<template>
  <div
    class="opportunity-card"
    :class="{ flipped: isFlipped }"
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
</template>

<script setup>
defineProps({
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
}
</style>
