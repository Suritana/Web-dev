<script setup>
defineProps({
  modelValue: { type: String, required: true },
});
defineEmits(['update:modelValue']);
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
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>
