import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[15px] font-bold transition-[background-color,color,border-color,box-shadow,scale] duration-150 active:scale-[.97] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:bg-surface-3 disabled:text-ink-3 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary/85',
        destructive:
          'bg-destructive text-white hover:bg-destructive/90 dark:text-pill-ink',
        outline:
          'border border-line-strong bg-card text-foreground hover:bg-surface-2',
        secondary:
          'bg-surface-2 text-foreground hover:bg-surface-3',
        ghost:
          'text-ink-2 hover:bg-surface-2 hover:text-foreground',
        tonal: 'bg-blue-soft text-blue-ink hover:bg-blue-soft/70',
        link: 'text-blue underline-offset-4 hover:underline disabled:bg-transparent',
      },
      size: {
        default: 'h-11 px-5',
        sm: 'h-9 pointer-coarse:h-11 gap-1.5 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
