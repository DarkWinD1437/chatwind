import { useTranslation } from 'react-i18next'
import { MessageBubble } from './MessageBubble'
import type { ChatMessage } from '@/types'

interface MessageListProps {
  messages: ChatMessage[]
  currentUserId?: string
}

export function MessageList({ messages, currentUserId }: MessageListProps) {
  const { t } = useTranslation()

  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-sm text-neutral-500">{t('chat.noMessages')}</p>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-3 overflow-y-auto p-4">
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          isOwn={message.senderId === currentUserId}
        />
      ))}
    </div>
  )
}
