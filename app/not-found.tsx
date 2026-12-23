import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, Search } from "lucide-react"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default async function NotFound() {
  const lang = await getLanguageFromCookies()
  const t = (key: string) => getTranslation(lang, key)

  return (
    <div className="min-h-screen  flex items-center justify-center p-4">
      <Empty className="max-w-md mx-auto border-2">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Search />
          </EmptyMedia>
          <EmptyTitle>{t("notFound.pageTitle")}</EmptyTitle>
          <EmptyDescription>
            {t("notFound.pageDescription")}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/">
            <Button className="w-full">
              <Home className="h-4 w-4 mr-2" />
              {t("notFound.backHome")}
            </Button>
          </Link>
        </EmptyContent>
      </Empty>
    </div>
  )
}
