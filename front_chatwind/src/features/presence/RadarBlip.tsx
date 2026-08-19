import { motion } from 'motion/react'
import { Avatar } from '@/components/ui/Avatar'
import type { User } from '@/types'

interface RadarBlipProps {
  user: User
  x: number
  y: number
  selected: boolean
  onToggle: (userId: string) => void
}

export function RadarBlip({ user, x, y, selected, onToggle }: RadarBlipProps) {
  return (
    <motion.button
      type="button"
      onClick={() => onToggle(user.id)}
      title={user.username}
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      <Avatar name={user.username} selected={selected} />
    </motion.button>
  )
}
