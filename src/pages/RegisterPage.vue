<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import FormField from '../components/FormField.vue'
import type { RegistrationErrors } from '../types/user'
import { MIN_PASSWORD_LENGTH, useUserStore } from '../stores/user'

const userStore = useUserStore()
const router = useRouter()

const form = reactive({ email: '', password: '', confirmation: '' })
const errors = ref<RegistrationErrors>({})
const failure = ref('')
const busy = ref(false)

async function submit() {
  if (busy.value) return
  busy.value = true
  failure.value = ''
  try {
    errors.value = await userStore.register(
      form.email,
      form.password,
      form.confirmation
    )
    if (Object.keys(errors.value).length === 0) {
      router.push({ name: 'login', query: { registered: '1' } })
      return
    }
    await nextTick()
    document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus() // к первому полю с ошибкой
  } catch (e) {
    failure.value =
      e instanceof Error ? e.message : 'Не удалось зарегистрироваться.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="card" aria-labelledby="page-title">
    <h1 id="page-title" class="card__title" tabindex="-1">Регистрация</h1>

    <form class="form" novalidate @submit.prevent="submit">
      <FormField
        id="reg-email"
        v-model="form.email"
        label="Email"
        type="email"
        autocomplete="username"
        :error="errors.email"
      />
      <FormField
        id="reg-password"
        v-model="form.password"
        :label="`Пароль (не короче ${MIN_PASSWORD_LENGTH} символов)`"
        type="password"
        autocomplete="new-password"
        :error="errors.password"
      />
      <FormField
        id="reg-confirmation"
        v-model="form.confirmation"
        label="Пароль ещё раз"
        type="password"
        autocomplete="new-password"
        :error="errors.confirmation"
      />
      <p class="form__error" role="alert">{{ failure }}</p>
      <button type="submit" class="button button--primary">
        Зарегистрироваться
      </button>
    </form>

    <p class="card__note">
      Уже есть аккаунт?
      <RouterLink class="link" :to="{ name: 'login' }">Войдите</RouterLink>
    </p>
    <p class="card__note">
      Авторизация учебная: данные остаются только в этом браузере. Не вводите
      настоящий пароль.
    </p>
  </section>
</template>
