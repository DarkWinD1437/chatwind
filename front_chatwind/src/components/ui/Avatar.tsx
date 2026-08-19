import { cn } from '@/lib/utils'

interface AvatarProps {
  name: string
  size?: 'sm' | 'md'
  selected?: boolean
  className?: string
}

export function Avatar({ name, size = 'md', selected, className }: AvatarProps) {
  const initials = name.slice(0, 2).toUpperCase()

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border font-medium',
        size === 'sm' ? 'h-6 w-6 text-[9px]' : 'h-10 w-10 text-xs',
        selected
          ? 'border-emerald-400 bg-emerald-500/30 text-emerald-200'
          : 'border-neutral-700 bg-neutral-800 text-neutral-200',
        className,
      )}
    >
      {initials}
    </span>
  )
}
