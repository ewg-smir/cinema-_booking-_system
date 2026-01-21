import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '~/stores/auth'
import { ref } from 'vue'

vi.stubGlobal('useCookie', () => ref(null))
vi.stubGlobal('navigateTo', vi.fn())
vi.stubGlobal('$fetch', vi.fn())

describe('Store: Auth', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('изначально пользователь не авторизован', () => {
    const authStore = useAuthStore()
    expect(authStore.isAuthenticated).toBe(false)
    expect(authStore.user).toBeNull()
  })

  it('logout очищает данные', () => {
    const authStore = useAuthStore()

    authStore.token = 'fake-token'
    authStore.user = { username: 'testuser' }

    expect(authStore.isAuthenticated).toBe(true)

    authStore.logout()

    expect(authStore.token).toBeNull()
    expect(authStore.user).toBeNull()
  })
})
