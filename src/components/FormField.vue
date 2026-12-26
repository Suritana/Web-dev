<script setup>
defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  autocomplete: { type: String, required: true },
  error: { type: String, default: '' },
});
const model = defineModel({ type: String, required: true });
</script>

<template>
  <div class="form__field">
    <label class="form__label" :for="id">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      class="form__input"
      :type="type"
      :autocomplete="autocomplete"
      :aria-invalid="Boolean(error)"
      :aria-describedby="`${id}-error`"
      required
    />
    <p :id="`${id}-error`" class="form__error">{{ error }}</p>
  </div>
</template>
