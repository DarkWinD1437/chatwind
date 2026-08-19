import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { usePresenceStore } from '@/stores/presenceStore'
import { RadarBlip } from './RadarBlip'

const RADIUS = 120

export function RadarView() {
  const { t } = useTranslation()
  const onlineUsers = usePresenceStore((state) => state.onlineUsers)
  const selectedUserIds = usePresenceStore((state) => state.selectedUserIds)
  const toggleSelected = usePresenceStore((state) => state.toggleSelected)

  return (
    <div className="relative mx-auto flex h-70 w-70 items-center justify-center">
      <div className="absolute inset-0 rounded-full border border-emerald-500/20" />
      <div className="absolute inset-6 rounded-full border border-emerald-500/20" />
      <div className="absolute inset-12 rounded-full border border-emerald-500/20" />

      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'conic-gradient(from 0deg, rgba(16,185,129,0.35), transparent 30%)',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      />

      <div className="absolute h-2 w-2 rounded-full bg-emerald-400" />

      {onlineUsers.length === 0 && (
        <p className="max-w-40 text-center text-xs text-neutral-500">{t('radar.empty')}</p>
      )}

      {onlineUsers.map((user, index) => {
        const angle = (index / Math.max(onlineUsers.length, 1)) * Math.PI * 2
        return (
          <RadarBlip
            key={user.id}
            user={user}
            x={Math.cos(angle) * RADIUS}
            y={Math.sin(angle) * RADIUS}
            selected={selectedUserIds.includes(user.id)}
            onToggle={toggleSelected}
          />
        )
      })}
    </div>
  )
}
