'use client'

import Link from "next/link"
import { useTranslation } from 'react-i18next'
import '@/lib/i18n-client'
import { Badge } from "@/components/ui/badge"
import { withSemesterHref } from "@/lib/semester-param"

interface LeaderboardCardProps {
  id: string
  name: string
  rank: number
  points: number
  type: "member" | "department"
  semester?: number
}

const getPodiumStyles = (rank: number, type: "member" | "department") => {
  // For departments, only first place gets special styling
  if (type === "department") {
    if (rank === 1) {
      return {
        container: "bg-yellow-soft border border-yellow/30 hover:border-yellow/30",
        badge: "bg-yellow text-pill-ink border-0",
      }
    }
    return {
      container: "bg-card border border-line hover:border-line-strong",
      badge: "bg-[var(--silver)] text-pill-ink border-0",
    }
  }

  // For members, use rank-based styling with solid colors
  switch (rank) {
    case 1:
      return {
        container: "bg-yellow-soft border border-yellow/30 hover:border-yellow/30",
        badge: "bg-yellow text-pill-ink border-0",
      }
    case 2:
      return {
        container: "bg-surface-2 border border-line hover:border-line-strong",
        badge: "bg-[var(--silver)] text-pill-ink border-0",
      }
    case 3:
      return {
        container: "bg-surface-2 border border-line hover:border-line-strong",
        badge: "bg-[var(--bronze)] text-pill-ink border-0",
      }
    default:
      return {
        container: "bg-card border border-line hover:border-line-strong",
        badge: "bg-surface-3 text-ink-2 border-0",
      }
  }
}

export function LeaderboardCard({ id, name, rank, points, type, semester }: LeaderboardCardProps) {
  const { t } = useTranslation()
  const styles = getPodiumStyles(rank, type)
  const basePath = type === "member" ? `/members/${id}` : `/departments/${id}`

  return (
    <Link
      href={withSemesterHref(basePath, semester)}
      className={`flex items-center justify-between p-2.5 sm:p-3 rounded-lg transition-all duration-200 ${styles.container} w-full active:scale-[0.99] group cursor-pointer`}
      id={`member-row-${id}`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <Badge
          variant="default"
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md flex items-center justify-center font-bold text-xs sm:text-sm ${styles.badge} shrink-0 transition-transform group-hover:scale-110`}
        >
          {rank}
        </Badge>
        <p className="font-semibold text-base sm:text-lg text-foreground truncate group-hover:text-blue-ink transition-colors">
          {name}
        </p>
      </div>
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <div className="text-right">
          <p className="font-bold text-base sm:text-lg leading-tight group-hover:text-blue-ink transition-colors">
            {points}
          </p>
          <p className="text-[10px] sm:text-xs text-ink-3 mt-0.5">{t('leaderboard.points')}</p>
        </div>
      </div>
    </Link>
  )
}
