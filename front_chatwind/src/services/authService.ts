import { api } from './api'
import type { User } from '@/types'

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResponse {
  user: User
  accessToken: string
}

export const authService = {
  login: (payload: LoginPayload) =>
    api.post<LoginResponse>('/auth/login', payload).then((res) => res.data),
  me: () => api.get<User>('/auth/me').then((res) => res.data),
  logout: () => api.post('/auth/logout'),
}
