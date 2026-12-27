import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { createId } from '../utils/createId'
import type { RegistrationErrors, User } from '../types/user'
import { parseUsers } from '../utils/validate'
import { createSalt, hashPassword } from '../utils/password'
import { safeStorage } from '../utils/safeStorage'

export const MIN_PASSWORD_LENGTH = 6
const normalizeEmail = (email: string) => email.trim().toLowerCase()

export const useUserStore = defineStore(
  'user',
  () => {
    const users = ref<User[]>([])
    const currentUserId = ref<string | null>(null)

    const currentUser = computed(
      () => users.value.find((user) => user.id === currentUserId.value) ?? null
    )
    const isAuthenticated = computed(() => currentUser.value !== null)

    const findByEmail = (email: string) =>
      users.value.find((user) => user.email === normalizeEmail(email))

    /** Возвращает объект с ошибками по полям; пустой объект — регистрация прошла. */
    async function register(
      email: string,
      password: string,
      confirmation: string
    ): Promise<RegistrationErrors> {
      const errors: RegistrationErrors = {}
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email)))
        errors.email = 'Введите email в формате name@example.com.'
      else if (findByEmail(email))
        errors.email = 'Пользователь с таким email уже зарегистрирован.'
      if (password.length < MIN_PASSWORD_LENGTH)
        errors.password = `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов.`
      if (confirmation !== password)
        errors.confirmation = 'Пароли не совпадают.'
      if (Object.keys(errors).length > 0) return errors

      const salt = createSalt()
      const passwordHash = await hashPassword(password, salt)
      // повторная проверка: пока считался хеш, форму могли отправить ещё раз
      if (!findByEmail(email)) {
        users.value.push({
          id: createId(),
          email: normalizeEmail(email),
          salt,
          passwordHash
        })
      }
      return errors
    }

    async function login(email: string, password: string): Promise<boolean> {
      const user = findByEmail(email)
      if (
        !user ||
        (await hashPassword(password, user.salt)) !== user.passwordHash
      )
        return false
      currentUserId.value = user.id
      return true
    }

    function logout() {
      currentUserId.value = null // аккаунты и задачи остаются
    }

    return {
      users,
      currentUserId,
      currentUser,
      isAuthenticated,
      register,
      login,
      logout
    }
  },
  {
    persist: {
      key: 'todo-app:auth',
      storage: safeStorage,
      pick: ['users', 'currentUserId'],
      afterHydrate: ({ store }) => {
        const users = parseUsers(store.$state.users)
        const known = users.some(
          (user) => user.id === store.$state.currentUserId
        )
        store.$state.users = users
        if (!known) store.$state.currentUserId = null
      }
    }
  }
)
