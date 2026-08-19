import type { ChatMessage, Room, User } from './index'

// Contrato de eventos con el backend de Socket.IO.
// Mantené esto sincronizado con lo que implemente el servidor.
export interface ServerToClientEvents {
  'presence:update': (users: User[]) => void
  'presence:user:joined': (user: User) => void
  'presence:user:left': (userId: string) => void
  'chat:message:new': (message: ChatMessage) => void
  'chat:history': (payload: { roomId: string; messages: ChatMessage[] }) => void
  'chat:room:created': (room: Room) => void
}

export interface ClientToServerEvents {
  'chat:room:join': (roomId: string) => void
  'chat:message:send': (payload: { roomId: string; content: string }) => void
  'chat:group:create': (payload: { memberIds: string[] }) => void
}
