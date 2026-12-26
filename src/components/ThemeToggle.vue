<script setup>
defineProps({
  isDark: { type: Boolean, required: true },
});
defineEmits(['toggle']);
</script>

<template>
  <button type="button" class="icon-button" :aria-pressed="isDark" @click="$emit('toggle')">
    <span class="visually-hidden">Тёмная тема</span>
    <span aria-hidden="true">{{ isDark ? '☀️' : '🌙' }}</span>
  </button>
</template>
