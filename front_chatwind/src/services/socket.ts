import { io, type Socket } from 'socket.io-client'
import { useAuthStore } from '@/stores/authStore'
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket-events'

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null

export function getSocket() {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:3000', {
      autoConnect: false,
      // Se evalúa en cada intento de (re)conexión, así siempre viaja el
      // token más reciente aunque el login haya pasado después de crear
      // esta instancia del socket.
      auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
    })
  }
  return socket
}

export function connectSocket() {
  const s = getSocket()
  if (!s.connected) s.connect()
  return s
}

export function disconnectSocket() {
  socket?.disconnect()
}
