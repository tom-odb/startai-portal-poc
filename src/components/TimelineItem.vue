<template>
  <div
    class="timeline-item"
    :class="{ active: isActive }"
    :data-case="useCase.id"
    :data-category="useCase.category"
    :data-position="positionPx"
    :style="{ left: `${positionPx}px`, top: `${top}px` }"
    @mouseenter="$emit('hover', useCase.id)"
    @mouseleave="$emit('unhover', useCase.id)"
  >
    <div class="item-card" @click="$emit('toggle', useCase.id)">
      <div class="item-number">{{ String(index).padStart(2, '0') }}</div>
      <div class="item-title">{{ useCase.title }}</div>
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
        <p class="preview-text">{{ useCase.pijnpunten }}</p>
      </div>
      <div class="preview-section">
        <h4>Oplossing</h4>
        <p class="preview-text">{{ useCase.uitkomst }}</p>
      </div>
      <button class="details-btn" @click.stop="$emit('openBlade', useCase.id)">
        Meer details →
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  useCase: {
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
