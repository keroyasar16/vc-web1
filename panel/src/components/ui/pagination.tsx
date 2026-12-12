'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: number[]
  showPageSize?: boolean
  className?: string
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  showPageSize = true,
  className,
}: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize)
  const start = page * pageSize + 1
  const end = Math.min((page + 1) * pageSize, total)

  if (totalPages <= 1 && !showPageSize) return null

  return (
    <div className={cn('flex flex-col sm:flex-row items-center justify-between gap-4', className)}>
      <div className="flex items-center gap-4">
        {showPageSize && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Sayfa başına:</span>
            <select
              value={pageSize}
              onChange={e => onPageSizeChange?.(parseInt(e.target.value))}
              className="h-8 rounded-lg border border-input bg-background px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {pageSizeOptions.map(size => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(0)}
            disabled={page === 0}
            className="btn-icon btn-ghost disabled:opacity-50"
            aria-label="İlk sayfa"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 0}
            className="btn-icon btn-ghost disabled:opacity-50"
            aria-label="Önceki sayfa"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1 mx-1">
            {getPageNumbers(page, totalPages).map(p => (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className={cn(
                  'btn btn-ghost h-8 w-8 p-0',
                  p === page && 'bg-primary text-primary-foreground'
                )}
                aria-label={`Sayfa ${p + 1}`}
                aria-current={p === page ? 'page' : undefined}
              >
                {p + 1}
              </button>
            ))}
          </div>

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages - 1}
            className="btn-icon btn-ghost disabled:opacity-50"
            aria-label="Sonraki sayfa"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => onPageChange(totalPages - 1)}
            disabled={page >= totalPages - 1}
            className="btn-icon btn-ghost disabled:opacity-50"
            aria-label="Son sayfa"
          >
            <ChevronsRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        {total > 0 ? `${start}–${end} / ${total} kayıt` : 'Kayıt yok'}
      </div>
    </div>
  )
}

function getPageNumbers(currentPage: number, totalPages: number): number[] {
  const pages: number[] = []
  const maxVisible = 5

  if (totalPages <= maxVisible) {
    for (let i = 0; i < totalPages; i++) pages.push(i)
  } else {
    const half = Math.floor(maxVisible / 2)
    let start = Math.max(0, currentPage - half)
    let end = Math.min(totalPages, start + maxVisible)

    if (end - start < maxVisible) {
      start = Math.max(0, end - maxVisible)
    }

    for (let i = start; i < end; i++) pages.push(i)
  }

  return pages
}