import { create } from 'zustand'
import type { User } from '@/types'

interface PresenceState {
  onlineUsers: User[]
  selectedUserIds: string[]
  setOnlineUsers: (users: User[]) => void
  userJoined: (user: User) => void
  userLeft: (userId: string) => void
  toggleSelected: (userId: string) => void
  clearSelection: () => void
}

export const usePresenceStore = create<PresenceState>((set) => ({
  onlineUsers: [],
  selectedUserIds: [],
  setOnlineUsers: (users) => set({ onlineUsers: users }),
  userJoined: (user) =>
    set((state) => ({
      onlineUsers: state.onlineUsers.some((u) => u.id === user.id)
        ? state.onlineUsers
        : [...state.onlineUsers, user],
    })),
  userLeft: (userId) =>
    set((state) => ({
      onlineUsers: state.onlineUsers.filter((u) => u.id !== userId),
      selectedUserIds: state.selectedUserIds.filter((id) => id !== userId),
    })),
  toggleSelected: (userId) =>
    set((state) => ({
      selectedUserIds: state.selectedUserIds.includes(userId)
        ? state.selectedUserIds.filter((id) => id !== userId)
        : [...state.selectedUserIds, userId],
    })),
  clearSelection: () => set({ selectedUserIds: [] }),
}))
