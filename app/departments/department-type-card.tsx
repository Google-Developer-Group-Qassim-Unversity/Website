import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LeaderboardCard } from "@/components/leaderboard-card"
import { LucideIcon } from "lucide-react"
import { ApiDepartmentPoints } from "@/lib/api/types"

interface DepartmentTypeCardProps {
  lang: string
  title: string
  description: string
  departments: ApiDepartmentPoints[]
  icon: LucideIcon
  tone: string
  semester?: number
}

export function DepartmentTypeCard({
  lang,
  title,
  description,
  departments,
  icon: Icon,
  tone,
  semester,
}: DepartmentTypeCardProps) {
  return (
    <Card className="bg-card border border-line rounded-lg">
      <CardHeader className="border-b border-line">
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-3">
          <div className={`p-2 ${tone} rounded-lg`}>
            <Icon className="h-5 w-5 text-primary-foreground" />
          </div>
          {title}
        </CardTitle>
        <CardDescription className="text-sm text-ink-2">{description}</CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-3">
          {departments.map((department, index) => (
            <LeaderboardCard
              key={department.department_id}
              id={department.department_id.toString()}
              name={lang === 'ar' ? department.ar_department_name : department.department_name}
              rank={index + 1}
              points={department.total_points}
              type="department"
              semester={semester}
            />
          ))}

          {departments.length === 0 && (
            <div className="text-center py-12">
              <div className="p-4 bg-surface-2 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Icon className="h-8 w-8 text-ink-3" />
              </div>
              <p className="text-sm text-ink-3 mb-1">No {title.toLowerCase()}</p>
              <p className="text-xs text-ink-3">Check back later</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
