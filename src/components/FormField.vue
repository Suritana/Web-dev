<script setup lang="ts">
const { type = 'text', error = '' } = defineProps<{
  id: string
  label: string
  type?: 'text' | 'email' | 'password'
  autocomplete: 'username' | 'current-password' | 'new-password'
  error?: string
}>()
const model = defineModel<string>({ required: true })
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
