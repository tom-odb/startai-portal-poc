<template>
  <div
    class="timeline-item"
    :class="{ active: isActive }"
    :data-case="initiative.id"
    :data-category="initiative.category"
    :data-position="positionPx"
    :style="{ left: `${positionPx}px`, top: `${top}px` }"
    @mouseenter="$emit('hover', initiative.id)"
    @mouseleave="$emit('unhover', initiative.id)"
  >
    <div class="item-card" @click="$emit('toggle', initiative.id)">
      <div class="item-number">{{ String(index).padStart(2, '0') }}</div>
      <div class="item-title">{{ initiative.title }}</div>
      <div class="item-phase-indicator">
        <span
          v-for="(active, index) in phaseIndicators"
          :key="index"
          class="phase-dot"
          :class="{ active }"
        />
      </div>
    </div>
    <div class="item-preview">
      <div class="preview-section">
        <h4>Pijnpunten</h4>
        <p class="preview-text">{{ initiative.painPoints }}</p>
      </div>
      <div class="preview-section">
        <h4>Oplossing</h4>
        <p class="preview-text">{{ initiative.outcome }}</p>
      </div>
      <button class="details-btn" @click.stop="$emit('openBlade', initiative.id)">
        Meer details →
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  initiative: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    required: true
  },
  positionPx: {
    type: Number,
    required: true
  },
  top: {
    type: Number,
    default: 100
  },
  phaseIndicators: {
    type: Array,
    required: true
  },
  isActive: {
    type: Boolean,
    default: false
  }
})

defineEmits(['toggle', 'openBlade', 'hover', 'unhover'])
</script>
