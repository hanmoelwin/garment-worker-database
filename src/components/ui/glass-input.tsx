import { cn } from '@/lib/cn'
import { type InputHTMLAttributes, forwardRef } from 'react'

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, label, error, icon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full h-11 rounded-xl bg-white/20 border backdrop-blur-sm',
              'border-white/30 text-gray-800 placeholder-gray-400',
              'focus:outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-purple-400/60',
              'transition-all duration-300',
              icon && 'pl-10',
              error ? 'border-red-400 focus:ring-red-400/40 focus:border-red-400/60' : '',
              'px-4',
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    )
  }
)
GlassInput.displayName = 'GlassInput'

export { GlassInput }
