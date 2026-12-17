import { ExternalLink, Link2, X } from 'lucide-react'
import type { Ref } from 'react'

const FRIEND_LINKS = [
  {
    name: '星海漫游笔记',
    url: 'https://xn--eve-0i3e503eduh.top/',
    displayHost: 'eve梗指南.top',
    description: '个人太空科幻名词解释、读书心得与日常随笔记录，以及同系列子站点入口。',
  },
  {
    name: '星海漫游笔记 · 工具箱',
    url: 'https://tools.xn--eve-0i3e503eduh.top/',
    displayHost: 'tools.eve梗指南.top',
    description: '个人学习与资料归档用途的常用工具索引，按用途分类整理实用站点。',
  },
  {
    name: '星海漫游笔记 · 视频榜',
    url: 'https://videos.xn--eve-0i3e503eduh.top/',
    displayHost: 'videos.eve梗指南.top',
    description: '整理 B 站 EVE 端游与手游《无烬星河》的历史热门视频排名，并按条件筛选和查看计分依据。',
  },
  {
    name: '星海漫游笔记 · 故事榜',
    url: 'https://tieba.xn--eve-0i3e503eduh.top/',
    displayHost: 'tieba.eve梗指南.top',
    description: '整理经典故事与玩家回忆内容，方便个人查阅与回顾。',
  },
]

export function FriendLinksDialog({ ref }: { ref: Ref<HTMLDialogElement> }) {
  return (
    <dialog
      ref={ref}
      aria-labelledby="friend-links-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-xs dark:border-sky-400/25 dark:bg-[#0d1526] dark:text-slate-100"
    >
      <div>
        <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-5 dark:border-slate-800 dark:bg-[#0d1526]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/12 text-sky-700 dark:text-sky-300">
              <Link2 aria-hidden="true" className="h-4.5 w-4.5" />
            </span>
            <h2 id="friend-links-title" className="text-base font-bold">友情链接</h2>
          </div>
          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label="关闭友情链接"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </form>
        </div>
        <ul className="space-y-3 p-4 sm:p-5">
          {FRIEND_LINKS.map((site) => (
            <li key={site.url}>
              <a
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-sky-500/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-400/50"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold group-hover:text-sky-700 dark:group-hover:text-sky-300">{site.name}</h3>
                  <p className="mt-1 wrap-anywhere text-xs text-slate-500 dark:text-slate-400">{site.displayHost}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{site.description}</p>
                </div>
                <ExternalLink aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 group-hover:text-sky-700 dark:text-slate-400 dark:group-hover:text-sky-300" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  )
}
