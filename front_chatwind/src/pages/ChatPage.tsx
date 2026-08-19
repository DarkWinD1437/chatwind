import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'
import { usePresenceStore } from '@/stores/presenceStore'
import { useChatStore } from '@/stores/chatStore'
import { connectSocket, disconnectSocket } from '@/services/socket'
import { RadarView } from '@/features/presence/RadarView'
import { ChatPanel } from '@/features/chat/ChatPanel'

export default function ChatPage() {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const setOnlineUsers = usePresenceStore((state) => state.setOnlineUsers)
  const userJoined = usePresenceStore((state) => state.userJoined)
  const userLeft = usePresenceStore((state) => state.userLeft)

  const addMessage = useChatStore((state) => state.addMessage)
  const setHistory = useChatStore((state) => state.setHistory)
  const upsertRoom = useChatStore((state) => state.upsertRoom)

  useEffect(() => {
    const socket = connectSocket()

    socket.on('presence:update', (users) => setOnlineUsers(users))
    socket.on('presence:user:joined', (joinedUser) => userJoined(joinedUser))
    socket.on('presence:user:left', (userId) => userLeft(userId))
    socket.on('chat:message:new', (message) => addMessage(message))
    socket.on('chat:history', ({ roomId, messages }) => setHistory(roomId, messages))
    socket.on('chat:room:created', (room) => upsertRoom(room))

    socket.emit('chat:room:join', useChatStore.getState().activeRoomId)

    return () => {
      socket.off('presence:update')
      socket.off('presence:user:joined')
      socket.off('presence:user:left')
      socket.off('chat:message:new')
      socket.off('chat:history')
      socket.off('chat:room:created')
      disconnectSocket()
    }
  }, [addMessage, setHistory, setOnlineUsers, upsertRoom, userJoined, userLeft])

  return (
    <div className="flex h-screen flex-col bg-neutral-950 text-neutral-100">
      <header className="flex items-center justify-between border-b border-neutral-800 px-4 py-3">
        <span className="font-semibold">{t('app.name')}</span>
        <div className="flex items-center gap-3 text-sm text-neutral-400">
          <span>{user?.username}</span>
          <Button variant="ghost" onClick={logout}>
            {t('nav.logout')}
          </Button>
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-4 overflow-hidden p-4 md:grid-cols-[300px_1fr]">
        <aside className="flex flex-col gap-4 overflow-y-auto rounded-xl border border-neutral-800 p-4">
          <h2 className="text-sm font-medium text-neutral-400">{t('radar.title')}</h2>
          <RadarView />
          <p className="text-center text-xs text-neutral-500">{t('radar.selectHint')}</p>
        </aside>

        <ChatPanel />
      </div>
    </div>
  )
}
