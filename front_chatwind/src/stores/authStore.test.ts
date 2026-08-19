import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from './authStore'

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null, isAuthenticated: false })
  })

  it('starts unauthenticated', () => {
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })

  it('logs a user in', () => {
    useAuthStore.getState().login({ id: '1', username: 'darkwind' }, 'token123')

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.user?.username).toBe('darkwind')
    expect(state.accessToken).toBe('token123')
  })

  it('clears state on logout', () => {
    useAuthStore.getState().login({ id: '1', username: 'darkwind' }, 'token123')
    useAuthStore.getState().logout()

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
  })
})
