"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Building2, CalendarDays } from "lucide-react"
import { useMembers } from "@/hooks/queries/use-members"
import { useDepartments } from "@/hooks/queries/use-departments"
import { useEvents } from "@/hooks/queries/use-events"
import { getTranslation } from "@/lib/i18n"
import type { Language } from "@/lib/translations"

interface StatCardProps {
  icon: React.ReactNode
  title: string
  value: number | string
  description: string
}

interface StatCardPropsWithColor extends StatCardProps {
  iconBgColor: string
  iconColor: string
}

function StatCard({ icon, title, value, description, iconBgColor, iconColor }: StatCardPropsWithColor) {
  return (
    <Card className="bg-card border border-line rounded-lg flex-1 min-w-0">
      <CardContent className="p-3 sm:p-4 md:p-6 flex flex-col items-center justify-center text-center">
        <div className="flex flex-col items-center justify-center gap-2 mb-2 md:mb-3">
          <div className={`p-2 md:p-3 ${iconBgColor} rounded-lg`}>
            <div className={iconColor}>
              {icon}
            </div>
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium text-ink-3 uppercase">{title}</p>
          <p className="text-2xl md:text-3xl font-bold text-foreground">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          <p className="text-xs text-ink-3 hidden sm:block">{description}</p>
        </div>
      </CardContent>
    </Card>
  )
}

interface StatsSectionProps {
  lang: Language
}

export function StatsSection({ lang }: StatsSectionProps) {
  const t = (key: string) => getTranslation(lang, key)

  const { data: members } = useMembers()
  const { data: departments } = useDepartments()
  const { data: events } = useEvents()

  const membersCount = members?.length ?? 0
  const departmentsCount =
    (departments?.administrative?.length ?? 0) + (departments?.practical?.length ?? 0)
  const eventsCount = events?.length ?? 0

  return (
    <section className="container mx-auto px-4 py-8">
      <div className="flex flex-row justify-center items-stretch gap-3 sm:gap-4 md:gap-6 w-full">
        <StatCard
          icon={<Users className="h-5 w-5 md:h-6 md:w-6" />}
          title={t('stats.members.title')}
          value={membersCount}
          description={t('stats.members.description')}
          iconBgColor="bg-blue"
          iconColor="text-primary-foreground"
        />
        <StatCard
          icon={<Building2 className="h-5 w-5 md:h-6 md:w-6" />}
          title={t('stats.departments.title')}
          value={departmentsCount}
          description={t('stats.departments.description')}
          iconBgColor="bg-green"
          iconColor="text-primary-foreground"
        />
        <StatCard
          icon={<CalendarDays className="h-5 w-5 md:h-6 md:w-6" />}
          title={t('stats.events.title')}
          value={eventsCount}
          description={t('stats.events.description')}
          iconBgColor="bg-blue"
          iconColor="text-primary-foreground"
        />
      </div>
    </section>
  )
}
