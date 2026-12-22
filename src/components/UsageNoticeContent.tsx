import { useId, useState } from 'react'
import {
  FULL_NOTICE_SECTIONS,
  WELCOME_NOTICE_POINTS,
} from '../config/siteCompliance'

export function WelcomePointsList() {
  return (
    <ol className="list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-700 sm:text-[13px] dark:text-slate-300">
      {WELCOME_NOTICE_POINTS.map((point) => (
        <li key={point.title}>
          <strong className="font-semibold text-slate-900 dark:text-slate-100">
            {point.title}：
          </strong>
          {point.body}
        </li>
      ))}
    </ol>
  )
}

export function FullNoticeSections({ idPrefix }: { idPrefix?: string }) {
  const generatedId = useId()
  const prefix = idPrefix ?? generatedId
  const [active, setActive] = useState(0)
  const section = FULL_NOTICE_SECTIONS[active]

  return (
    <div className="space-y-2.5">
      <div
        role="tablist"
        aria-label="使用本站前必读声明分类"
        className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
      >
        {FULL_NOTICE_SECTIONS.map((item, index) => {
          const selected = active === index
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${prefix}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${prefix}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              className={`inline-flex min-h-8 items-center justify-center rounded-lg border px-1.5 py-1 text-center text-xs leading-snug font-semibold transition ${
                selected
                  ? 'border-sky-600 bg-sky-600 text-white shadow-xs shadow-sky-500/20 dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-sky-400/60 dark:hover:text-slate-100'
              }`}
            >
              {item.tab}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`${prefix}-panel-${section.id}`}
        aria-labelledby={`${prefix}-tab-${section.id}`}
        className="rounded-xl border border-slate-200/90 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-[#090f1d]"
      >
        <h4 className="mb-2 text-sm font-bold text-slate-900 dark:text-slate-100">
          {section.title}
        </h4>
        <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-600 sm:text-[13px] dark:text-slate-300">
          {section.items.map((item, index) => (
            <li key={`${section.id}-${index}`}>
              {item.heading && (
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  {item.heading}：
                </strong>
              )}
              {item.text}
              {item.termsUrl && (
                <>
                  <br /><span lang="en">{item.english}</span>
                  <br /><a className="underline" href={item.termsUrl} target="_blank" rel="noopener noreferrer">EVE Online 内容创作条款 ↗</a>
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
