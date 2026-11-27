import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="返回顶部"
      title="返回顶部"
      className="fixed right-5 bottom-6 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-sky-400/35 bg-white/90 text-sky-600 shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-sky-500 hover:text-white dark:bg-[#0f182a]/90 dark:text-sky-300 dark:hover:bg-sky-500 dark:hover:text-slate-950"
    >
      <ArrowUp className="h-4.5 w-4.5" />
    </button>
  )
}
