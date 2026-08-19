import { useMemo } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { usePresenceStore } from '@/stores/presenceStore'
import { useChatStore } from '@/stores/chatStore'
import { getSocket } from '@/services/socket'
import { RoomTabs } from './RoomTabs'
import { MessageList } from './MessageList'
import { MessageComposer } from './MessageComposer'

export function ChatPanel() {
  const user = useAuthStore((state) => state.user)

  const selectedUserIds = usePresenceStore((state) => state.selectedUserIds)
  const onlineUsers = usePresenceStore((state) => state.onlineUsers)
  const clearSelection = usePresenceStore((state) => state.clearSelection)

  const rooms = useChatStore((state) => state.rooms)
  const activeRoomId = useChatStore((state) => state.activeRoomId)
  const setActiveRoom = useChatStore((state) => state.setActiveRoom)
  const upsertRoom = useChatStore((state) => state.upsertRoom)
  const messagesByRoom = useChatStore((state) => state.messagesByRoom)

  const activeMessages = messagesByRoom[activeRoomId] ?? []
  const roomList = useMemo(() => Object.values(rooms), [rooms])

  const selectRoom = (roomId: string) => {
    setActiveRoom(roomId)
    getSocket().emit('chat:room:join', roomId)
  }

  const startPrivateChat = () => {
    const otherId = selectedUserIds[0]
    const other = onlineUsers.find((candidate) => candidate.id === otherId)
    if (!other || !user) return

    const roomId = `private:${[user.id, otherId].sort().join(':')}`
    upsertRoom({ id: roomId, type: 'private', name: other.username, memberIds: [user.id, otherId] })
    selectRoom(roomId)
    clearSelection()
  }

  const startGroupChat = () => {
    getSocket().emit('chat:group:create', { memberIds: selectedUserIds })
    clearSelection()
  }

  const sendMessage = (content: string) => {
    getSocket().emit('chat:message:send', { roomId: activeRoomId, content })
  }

  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-neutral-800">
      <RoomTabs
        rooms={roomList}
        activeRoomId={activeRoomId}
        onSelect={selectRoom}
        canStartPrivate={selectedUserIds.length === 1}
        canStartGroup={selectedUserIds.length >= 2}
        onStartPrivate={startPrivateChat}
        onStartGroup={startGroupChat}
      />
      <MessageList messages={activeMessages} currentUserId={user?.id} />
      <MessageComposer onSend={sendMessage} />
    </section>
  )
}
