import { cn } from 'cn'

/** The summary panel shared by the download detail screens. */
export function HeroBand({
  className,
  children
}: {
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className={cn('border-b border-border bg-card px-5 py-[18px] text-foreground', className)}>
      {children}
    </div>
  )
}
