import { notFound } from "next/navigation"
import { InitialAvatar } from "@/components/leaderboard"
import { PointsPage, type PointsPageSemester } from "@/components/points-page"
import { ProjectSection } from "@/components/projects/project-section"
import { fetchMemberById } from "@/lib/api/api"
import { NotFoundError } from "@/lib/api/errors"
import { getTranslation } from "@/lib/server-i18n"

export async function MemberDetailContent({ id, ...page }: PointsPageSemester & { id: string }) {
  const t = (key: string) => getTranslation(page.lang, key)

  let data
  try {
    data = await fetchMemberById(id, page.querySemester)
  } catch (error) {
    if (error instanceof NotFoundError) notFound()
    throw error
  }

  return (
    <>
      <PointsPage
        {...page}
        name={data.member.member_name}
        kind={t("memberDetail.member")}
        tile={<InitialAvatar name={data.member.member_name} seed={data.member.member_id} className="size-24 text-[42px]" />}
        points={data.member.total_points ?? 0}
        history={data.history}
        events={data.events}
        emptyText={t("memberDetail.noHistory")}
        ranking={{ label: t("nav.leaderboard"), href: "/leaderboard" }}
      />
      <ProjectSection memberId={data.member.member_id} title={t("projects.member.title")} lang={page.lang} className="mt-13 lg:mt-22" />
    </>
  )
}
