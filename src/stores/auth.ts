import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiLogin, isTokenValid, type User, type LoginPayload } from '@/api/mock'

const TOKEN_KEY = 'admin_access_token'

export const useAuthStore = defineStore('auth', () => {
  // Only the token is persisted in localStorage.
  // User object lives in memory only.
  const accessToken = ref<string | null>(localStorage.getItem(TOKEN_KEY))
  const user = ref<User | null>(null)

  const isAuthenticated = computed(() => isTokenValid(accessToken.value))

  async function login(credentials: LoginPayload): Promise<void> {
    const data = await apiLogin(credentials)
    accessToken.value = data.accessToken
    user.value = data.user
    localStorage.setItem(TOKEN_KEY, data.accessToken)
  }

  function logout(): void {
    accessToken.value = null
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
  }

  // Drop expired token on startup
  if (accessToken.value && !isTokenValid(accessToken.value)) {
    localStorage.removeItem(TOKEN_KEY)
    accessToken.value = null
  }

  return { accessToken, user, isAuthenticated, login, logout }
})
