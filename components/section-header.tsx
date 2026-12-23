import { LucideIcon } from 'lucide-react'

interface SectionHeaderProps {
  icon: LucideIcon
  title: string
  color: 'blue' | 'pink' | 'green'
}

const colorClasses = {
  blue: {
    badge: 'bg-blue',
  },
  pink: {
    badge: 'bg-red',
  },
  green: {
    badge: 'bg-green',
  }
}

export function SectionHeader({ icon: Icon, title, color }: SectionHeaderProps) {
  const classes = colorClasses[color]
  
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className={`p-1.5 ${classes.badge} rounded-lg`}>
        <Icon className="h-4 w-4 text-primary-foreground" />
      </div>
      <h3 className="text-sm font-semibold text-ink-2 uppercase tracking-wider">
        {title}
      </h3>
      <div className="flex-1 h-px bg-surface-3"></div>
    </div>
  )
}
