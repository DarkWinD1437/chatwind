import { Avatar } from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/types'

interface MessageBubbleProps {
  message: ChatMessage
  isOwn: boolean
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <div className={cn('flex items-end gap-2', isOwn && 'flex-row-reverse')}>
      <Avatar name={message.senderName} size="sm" />
      <div
        className={cn(
          'max-w-[70%] rounded-lg px-3 py-2 text-sm',
          isOwn ? 'bg-emerald-500 text-neutral-950' : 'bg-neutral-800 text-neutral-100',
        )}
      >
        <p className="mb-1 text-[10px] opacity-70">{message.senderName}</p>
        <p>{message.content}</p>
      </div>
    </div>
  )
}
