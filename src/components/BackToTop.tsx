import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { ArrowUp } from 'lucide-react'

interface BackToTopProps {
  targetRef: RefObject<HTMLElement | null>
  focusRef: RefObject<HTMLElement | null>
}

export function BackToTop({ targetRef, focusRef }: BackToTopProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const updateVisibility = () => {
      const target = targetRef.current
      if (!target) return
      const margin = Number.parseFloat(window.getComputedStyle(target).scrollMarginTop)
      setVisible(target.getBoundingClientRect().top < margin - 48)
    }
    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility)
    return () => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
    }
  }, [targetRef])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => {
        const target = targetRef.current
        focusRef.current?.focus({ preventScroll: true })
        target?.scrollIntoView({ block: 'start', behavior: 'smooth' })
      }}
      aria-label="回到筛选"
      title="回到筛选"
      className="flex h-11 w-11 items-center justify-center rounded-full border border-sky-400/35 bg-white/90 text-sky-600 shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-sky-500 hover:text-white dark:bg-[#0f182a]/90 dark:text-sky-300 dark:hover:bg-sky-500 dark:hover:text-slate-950"
    >
      <ArrowUp className="h-4.5 w-4.5" />
    </button>
  )
}
