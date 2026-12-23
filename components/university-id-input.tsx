import * as React from 'react'
import { Input } from '@/components/ui/input'

/** The nine digits of a university email, with the rest of the address written beside them. */
export const UniversityIdInput = React.forwardRef<HTMLInputElement, Omit<React.ComponentProps<typeof Input>, 'onChange'> & { onChange: (value: string) => void }>(
  ({ onChange, ...props }, ref) => (
    <div dir="ltr" className="flex h-13 items-center overflow-hidden rounded-lg border border-input bg-card transition-shadow focus-within:border-ring focus-within:ring-4 focus-within:ring-ring/20">
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={9}
        autoComplete="username"
        dir="ltr"
        className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent text-left text-lg font-bold tracking-wide placeholder:font-medium focus-visible:ring-0 md:text-lg"
        onChange={event => {
          if (/^\d{0,9}$/.test(event.target.value)) onChange(event.target.value)
        }}
        {...props}
      />
      <span className="flex h-full shrink-0 items-center border-s border-input bg-surface-2 px-4 text-[15px]">@qu.edu.sa</span>
    </div>
  ),
)
UniversityIdInput.displayName = 'UniversityIdInput'
