import { create } from 'zustand'
import type { ChatMessage, Room } from '@/types'

const GLOBAL_ROOM: Room = { id: 'global', type: 'global', name: 'Global', memberIds: [] }

interface ChatState {
  activeRoomId: string
  rooms: Record<string, Room>
  messagesByRoom: Record<string, ChatMessage[]>
  setActiveRoom: (roomId: string) => void
  upsertRoom: (room: Room) => void
  addMessage: (message: ChatMessage) => void
  setHistory: (roomId: string, messages: ChatMessage[]) => void
}

export const useChatStore = create<ChatState>((set) => ({
  activeRoomId: GLOBAL_ROOM.id,
  rooms: { [GLOBAL_ROOM.id]: GLOBAL_ROOM },
  messagesByRoom: {},
  setActiveRoom: (roomId) => set({ activeRoomId: roomId }),
  upsertRoom: (room) => set((state) => ({ rooms: { ...state.rooms, [room.id]: room } })),
  addMessage: (message) =>
    set((state) => ({
      messagesByRoom: {
        ...state.messagesByRoom,
        [message.roomId]: [...(state.messagesByRoom[message.roomId] ?? []), message],
      },
    })),
  setHistory: (roomId, messages) =>
    set((state) => ({
      messagesByRoom: { ...state.messagesByRoom, [roomId]: messages },
    })),
}))
