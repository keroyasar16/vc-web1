'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { X, ChevronDown, MoreHorizontal } from 'lucide-react'

interface DropdownMenuProps {
  children: React.ReactNode
  align?: 'start' | 'end' | 'center'
  sideOffset?: number
}

interface DropdownMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode
  shortcut?: string
  destructive?: boolean
  inset?: boolean
}

const DropdownMenu = ({ children, align = 'end', sideOffset = 4 }: DropdownMenuProps) => {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (triggerRef.current?.contains(event.target as Node)) return
      if (contentRef.current?.contains(event.target as Node)) return
      setOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') setOpen(false)
  }

  // Only render the trigger outside the open state
  const trigger = React.Children.toArray(children).find(
    child => React.isValidElement(child) && child.type === DropdownMenuTrigger
  )

  // Render other children only when open
  const content = React.Children.toArray(children).filter(
    child => React.isValidElement(child) && child.type !== DropdownMenuTrigger
  )

  return (
    <div className="relative inline-block">
      {trigger && React.cloneElement(trigger as React.ReactElement, {
        ref: triggerRef,
        onClick: () => setOpen(!open),
      })}

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            ref={contentRef}
            className={cn(
              'z-50 min-w-[12rem] origin-top-right rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95 duration-100',
              align === 'end' && 'right-0',
              align === 'start' && 'left-0',
              align === 'center' && 'left-1/2 -translate-x-1/2'
            )}
            style={{ marginTop: sideOffset }}
            onKeyDown={handleKeyDown}
          >
            {content.map((child, index) => {
              if (!React.isValidElement(child)) return child
              return React.cloneElement(child, {
                key: child.key || index,
                onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
                  setOpen(false)
                  ;(child.props as DropdownMenuItemProps).onClick?.(e)
                },
              })
            })}
          </div>
        </>
      )}
    </div>
  )
}

interface DropdownMenuTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  hideChevron?: boolean
}

const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, DropdownMenuTriggerProps>(
  ({ children, className, hideChevron, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
        className
      )}
      {...props}
    >
      {children}
      {!hideChevron && <MoreHorizontal className="h-4 w-4" />}
    </button>
  )
)
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger'

const DropdownMenuItem = React.forwardRef<HTMLButtonElement, DropdownMenuItemProps>(
  ({ className, icon, shortcut, destructive, inset, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors',
        'hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
        destructive && 'text-destructive hover:bg-destructive/10 focus:bg-destructive/10',
        inset && 'pl-8',
        className
      )}
      {...props}
    >
      {icon && <span className="h-4 w-4 flex-shrink-0">{icon}</span>}
      <span className="flex-1 text-left">{children}</span>
      {shortcut && <span className="text-xs text-muted-foreground">{shortcut}</span>}
    </button>
  )
)
DropdownMenuItem.displayName = 'DropdownMenuItem'

const DropdownMenuSeparator = () => (
  <div className="h-px bg-border my-1" />
)

const DropdownMenuLabel = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn('px-2 py-1.5 text-sm font-semibold text-muted-foreground', className)}>
    {children}
  </div>
)

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel }