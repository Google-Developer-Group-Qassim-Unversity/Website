"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { ImagePlus, Loader2, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useApi } from "@/hooks/use-api"
import type { ApiProjectImage } from "@/lib/api/types"
import { projectErrorKey } from "@/lib/project-errors"

const MAX_IMAGES = 3
const MAX_BYTES = 8 * 1024 * 1024

export function ImagePicker({ projectId, value, onChange }: { projectId: string; value: ApiProjectImage[]; onChange: (update: (images: ApiProjectImage[]) => ApiProjectImage[]) => void }) {
  const { t } = useTranslation()
  const api = useApi()
  const input = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  const upload = async (files: File[]) => {
    const room = MAX_IMAGES - value.length
    if (files.length > room) toast.error(t("projects.error.too_many_images"))
    setIsUploading(true)
    for (const file of files.slice(0, room)) {
      if (file.size > MAX_BYTES) {
        toast.error(t("projects.error.image_too_large"))
        continue
      }
      try {
        const image = await api.upload<ApiProjectImage>(`/projects/${projectId}/images`, file)
        onChange((images) => [...images, image])
      } catch (error) {
        toast.error(t(projectErrorKey(error)))
      }
    }
    setIsUploading(false)
  }

  return (
    <>
      {value.length > 0 ? (
        <ul className="mb-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {value.map((image, index) => (
            <li key={image.id} className="min-w-0 rounded-xl border border-line p-2">
              <Image src={image.url} alt={t("projects.form.imageAlt", { number: index + 1 })} width={image.width} height={image.height} sizes="220px" className="aspect-[4/3] w-full rounded-lg bg-surface-2 object-contain" />
              <div className="mt-2 flex min-h-9 items-center justify-between gap-1">
                {index === 0 ? <Badge variant="secondary">{t("projects.form.cover")}</Badge> : (
                  <Button type="button" variant="ghost" size="sm" className="px-2.5 text-[13px]" onClick={() => onChange((images) => [image, ...images.filter((other) => other.id !== image.id)])}>{t("projects.form.makeCover")}</Button>
                )}
                <Button type="button" variant="ghost" size="icon" className="size-9" aria-label={t("projects.form.removeImage")} title={t("projects.form.removeImage")} onClick={() => onChange((images) => images.filter((other) => other.id !== image.id))}><Trash2 /></Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(event) => {
          const files = [...(event.target.files ?? [])]
          event.target.value = ""
          if (files.length > 0) void upload(files)
        }}
      />
      {value.length < MAX_IMAGES ? (
        <Button type="button" variant="outline" disabled={isUploading} onClick={() => input.current?.click()}>
          {isUploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
          {t(isUploading ? "projects.form.uploading" : "projects.form.addImage")}
        </Button>
      ) : null}
    </>
  )
}
