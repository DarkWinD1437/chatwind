export interface User {
  id: string
  username: string
  color?: string
  connectedAt?: string
}

export type RoomType = 'global' | 'group' | 'private'

export interface Room {
  id: string
  type: RoomType
  name: string
  memberIds: string[]
}

export interface ChatMessage {
  id: string
  roomId: string
  senderId: string
  senderName: string
  content: string
  sentAt: string
}
