import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { Room } from '@/types'

interface RoomTabsProps {
  rooms: Room[]
  activeRoomId: string
  onSelect: (roomId: string) => void
  canStartPrivate: boolean
  canStartGroup: boolean
  onStartPrivate: () => void
  onStartGroup: () => void
}

export function RoomTabs({
  rooms,
  activeRoomId,
  onSelect,
  canStartPrivate,
  canStartGroup,
  onStartPrivate,
  onStartGroup,
}: RoomTabsProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-neutral-800 p-3">
      {rooms.map((room) => (
        <button
          key={room.id}
          type="button"
          onClick={() => onSelect(room.id)}
          className={cn(
            'rounded-full px-3 py-1 text-sm transition',
            room.id === activeRoomId
              ? 'bg-emerald-500 text-neutral-950'
              : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700',
          )}
        >
          {room.type === 'global' ? t('chat.global') : room.name}
        </button>
      ))}

      <div className="ml-auto flex gap-3">
        {canStartPrivate && (
          <Button variant="link" onClick={onStartPrivate}>
            {t('chat.private')}
          </Button>
        )}
        {canStartGroup && (
          <Button variant="link" onClick={onStartGroup}>
            {t('chat.startGroup')}
          </Button>
        )}
      </div>
    </div>
  )
}
