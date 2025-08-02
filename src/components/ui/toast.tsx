import { type HTMLAttributes, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { type Toast } from '@/hooks/use-toast'
import { Button } from './button'

interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  toast: Toast
  onClose: (id: string) => void
}

const toastVariants = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
}

const iconVariants = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
}

export function Toast({ toast, onClose, className, ...props }: ToastProps) {
  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => {
        onClose(toast.id)
      }, toast.duration)

      return () => clearTimeout(timer)
    }
  }, [toast.duration, toast.id, onClose])

  return (
    <div
      className={cn(
        'relative flex items-start gap-3 p-4 border rounded-lg shadow-lg transition-all duration-300 ease-in-out',
        toastVariants[toast.type],
        className
      )}
      {...props}
    >
      <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-sm font-bold">
        {iconVariants[toast.type]}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm">{toast.title}</div>
        {toast.message && (
          <div className="mt-1 text-sm opacity-90">{toast.message}</div>
        )}
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="flex-shrink-0 h-6 w-6 p-0 hover:bg-black/10"
        onClick={() => onClose(toast.id)}
      >
        ✕
      </Button>
    </div>
  )
}

interface ToastContainerProps {
  toasts: Toast[]
  onClose: (id: string) => void
}

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  )
}
