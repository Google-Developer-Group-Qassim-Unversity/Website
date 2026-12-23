"use client"

import * as React from 'react'
import { useAuth } from '@clerk/nextjs'
import { toast } from 'sonner'
import { Award, ChevronDown, Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { config } from '@/lib/config'
import { useTranslation } from 'react-i18next'
import '@/lib/i18n-client'

async function downloadCertificate(
  token: string | null,
  eventId: number,
  lang: string,
  format: string,
) {
  const url = `${config.backendApiUrl}/emails/download-certificate/${eventId}?lang=${lang}&format=${format}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    throw new Error(`Download failed: ${response.status}`)
  }

  const blob = await response.blob()
  const contentDisposition = response.headers.get('Content-Disposition')
  let filename = `certificate-${eventId}.${format}`
  if (contentDisposition) {
    const match = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
    if (match?.[1]) {
      filename = match[1].replace(/['"]/g, '')
    }
  }

  const blobUrl = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(blobUrl)
}

/** Downloads the Arabic PDF in one tap; the arrow beside it picks another language or format. */
export function CertificateDownloadButton({ eventId }: { eventId: number }) {
  const { getToken } = useAuth()
  const { t, i18n } = useTranslation()
  const [isDownloading, setIsDownloading] = React.useState(false)
  const [popoverOpen, setPopoverOpen] = React.useState(false)
  const [lang, setLang] = React.useState('ar')
  const [format, setFormat] = React.useState('pdf')

  const download = async (chosenLang: string, chosenFormat: string) => {
    setIsDownloading(true)
    try {
      const token = await getToken()
      await downloadCertificate(token, eventId, chosenLang, chosenFormat)
      toast.success(t('profile.downloadSuccess'))
      setPopoverOpen(false)
    } catch {
      toast.error(t('profile.downloadError'))
    } finally {
      setIsDownloading(false)
    }
  }

  const choices = [
    { id: 'lang', label: t('profile.language'), value: lang, set: setLang, options: [['ar', t('profile.langArabic')], ['en', t('profile.langEnglish')]] },
    { id: 'format', label: t('profile.format'), value: format, set: setFormat, options: [['pdf', t('profile.formatPdf')], ['png', t('profile.formatPng')]] },
  ]

  return (
    <div className="inline-flex gap-px">
      <Button type="button" variant="tonal" disabled={isDownloading} onClick={() => void download('ar', 'pdf')} className="rounded-e-none ps-4 pe-3.5">
        {isDownloading ? <Loader2 className="animate-spin" /> : <Award />}
        {t('profile.downloadCertificate')}
      </Button>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="tonal" disabled={isDownloading} aria-label={t('profile.customize')} className="rounded-s-none ps-2.5 pe-3.5">
            <ChevronDown />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="flex w-64 flex-col gap-4 rounded-3xl p-4" align="end" collisionPadding={16}>
          {choices.map((choice) => (
            <div key={choice.id} className="flex flex-col gap-2">
              <Label htmlFor={`${choice.id}-${eventId}`}>{choice.label}</Label>
              <Select value={choice.value} onValueChange={choice.set} dir={i18n.dir()}>
                <SelectTrigger id={`${choice.id}-${eventId}`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {choice.options.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          ))}
          <Button type="button" disabled={isDownloading} onClick={() => void download(lang, format)}>
            {isDownloading ? <Loader2 className="animate-spin" /> : <Download />}
            {t('profile.download')}
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  )
}
