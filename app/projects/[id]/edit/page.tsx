import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { auth } from "@clerk/nextjs/server"
import { ProjectForm } from "@/components/projects/project-form"
import { config } from "@/lib/config"
import { withRedirectParam } from "@/lib/redirect-config"

export const metadata: Metadata = { title: "Your project", robots: { index: false } }

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { userId } = await auth()
  // The email about a project that was sent back links here.
  if (!userId) redirect(withRedirectParam("/sign-in", `${config.thisAppUrl}/projects/${encodeURIComponent(id)}/edit`))
  return <ProjectForm id={id} />
}
