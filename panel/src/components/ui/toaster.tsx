'use client'

import * as React from 'react'
import { ToastProvider, Toast, ToastViewport, ToastTitle, ToastDescription, ToastClose, ToastAction } from './toast'
import { ToastProps } from './toast'

interface ToasterProps {
  toastProps?: Partial<ToastProps>
}

export function Toaster({ toastProps }: ToasterProps = {}) {
  return (
    <ToastProvider>
      <ToastViewport className="fixed bottom-0 right-0 flex flex-col p-4 sm:bottom-4 sm:right-4 sm:flex-col md:bottom-0">
        <Toast
          {...toastProps}
          className={({ state }) => `
            group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-lg border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[--radix-toast-swipe-end-x] data-[swipe=move]:translate-x-[--radix-toast-swipe-move-x] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full
            ${state === 'open' ? 'opacity-100' : 'opacity-0'}
          `}
        >
          <div className="grid gap-1">
            <ToastTitle className="text-sm font-semibold" />
            <ToastDescription className="text-sm opacity-90" />
          </div>
          <ToastClose className="absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </ToastClose>
        </Toast>
      </ToastViewport>
    </ToastProvider>
  )
}