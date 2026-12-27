<script setup lang="ts">
defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

function onInput(event: Event) {
  if (event.target instanceof HTMLInputElement)
    emit('update:modelValue', event.target.value)
}
</script>

<template>
  <div class="toolbar__search search" role="search">
    <label class="visually-hidden" for="search">Поиск задач</label>
    <input
      id="search"
      class="search__input"
      type="search"
      placeholder="Найти задачу…"
      autocomplete="off"
      :value="modelValue"
      @input="onInput"
    />
  </div>
</template>
