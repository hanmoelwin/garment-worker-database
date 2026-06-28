import { cn } from '@/lib/cn'
import { type HTMLAttributes, forwardRef } from 'react'

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  float?: boolean
  as?: 'div' | 'section' | 'article'
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, hover = true, float = false, children, ...props }, ref) => {
    const Comp = props.as || 'div'
    const CompAsAny = Comp as any
    return (
      <CompAsAny
        ref={ref}
        className={cn(
          'glass-card rounded-2xl border border-white/30 bg-white/20 backdrop-blur-md shadow-lg shadow-black/10',
          hover && 'transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/15',
          float && 'animate-float',
          className
        )}
        {...props}
      >
        {children}
      </CompAsAny>
    )
  }
)
GlassCard.displayName = 'GlassCard'

export { GlassCard }
