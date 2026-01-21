import { defineStore } from 'pinia'

export const API_BASE_URL = 'http://localhost:3022'

export interface LoginPayload {
  username: string
  password: string
}

export interface RegisterPayload {
  username: string
  password: string
  passwordConfirmation?: string
}

interface AuthResponse {
  token: string
}

interface User {
  username: string
}

export const useAuthStore = defineStore('auth', () => {
  const token = useCookie<string | null>('auth_token', { maxAge: 604800 })
  const user = ref<User | null>(null)
  const isAuthenticated = computed(() => !!token.value)

  const login = async (payload: LoginPayload) => {
    const response = await $fetch<AuthResponse>('/login', {
      baseURL: API_BASE_URL,
      method: 'POST',
      body: payload,
    })

    token.value = response.token
    user.value = { username: payload.username }

    await navigateTo('/my-tickets')
  }

  const register = async (payload: RegisterPayload) => {
    const response = await $fetch<AuthResponse>('/register', {
      baseURL: API_BASE_URL,
      method: 'POST',
      body: {
        username: payload.username,
        password: payload.password,
      },
    })
    token.value = response.token
    user.value = { username: payload.username }
    await navigateTo('/my-tickets')
  }
  const logout = () => {
    token.value = null
    user.value = null
    navigateTo('/')
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    register,
    logout,
  }
})
