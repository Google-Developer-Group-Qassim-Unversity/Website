import * as React from 'react'

import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'placeholder:text-muted-foreground border-input flex min-h-24 w-full rounded-lg border bg-card px-4 py-3 text-base leading-7 transition-[color,box-shadow] outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-[15px]',
        'focus-visible:border-ring focus-visible:ring-ring/20 focus-visible:ring-4',
        'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
