import { useEffect } from 'react'
import { Info, X } from 'lucide-react'
import {
  ABOUT_SITE_PARAGRAPHS,
  NOTICE_VERSION,
} from '../config/siteCompliance'

interface AboutSiteModalProps {
  open: boolean
  onClose: () => void
}

export function AboutSiteModal({ open, onClose }: AboutSiteModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-site-title"
        className="max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526] sm:max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/18 dark:text-sky-400">
              <Info aria-hidden="true" className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="about-site-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                关于本站
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                网站定位与内容说明
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭关于本站"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X aria-hidden="true" className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="space-y-3 p-4 text-xs leading-relaxed text-slate-600 sm:p-5 sm:text-[13px] dark:text-slate-300">
          {ABOUT_SITE_PARAGRAPHS.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            须知版本：{NOTICE_VERSION}
          </p>
        </div>
      </div>
    </div>
  )
}
