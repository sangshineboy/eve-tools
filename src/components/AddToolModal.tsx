import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Save, X } from 'lucide-react'
import { TOOL_CATEGORIES } from '../data/categories'
import type {
  CategoryId,
  EveTool,
  ServerScope,
  ToolLanguage,
  ToolPlatform,
} from '../types/tool'

interface AddToolModalProps {
  open: boolean
  editingTool: EveTool | null
  onClose: () => void
  onSave: (
    data: Omit<EveTool, 'id' | 'isCustom' | 'createdAt'>,
    editingId?: string
  ) => void
}

const COLOR_PRESETS = [
  '#0ea5e9',
  '#f59e0b',
  '#10b981',
  '#8b5cf6',
  '#f43f5e',
  '#06b6d4',
  '#f97316',
  '#6366f1',
]

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function AddToolModal({
  open,
  editingTool,
  onClose,
  onSave,
}: AddToolModalProps) {
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState<CategoryId>('community')
  const [server, setServer] = useState<ServerScope>('all')
  const [language, setLanguage] = useState<ToolLanguage>('zh')
  const [platform, setPlatform] = useState<ToolPlatform>('web')
  const [description, setDescription] = useState('')
  const [tagsText, setTagsText] = useState('')
  const [shortCode, setShortCode] = useState('')
  const [iconColor, setIconColor] = useState(COLOR_PRESETS[0])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    if (editingTool) {
      setName(editingTool.name)
      setUrl(editingTool.url)
      setCategory(editingTool.category)
      setServer(editingTool.server)
      setLanguage(editingTool.language)
      setPlatform(editingTool.platform)
      setDescription(editingTool.description)
      setTagsText(editingTool.tags.join(', '))
      setShortCode(editingTool.shortCode ?? '')
      setIconColor(editingTool.iconColor ?? COLOR_PRESETS[0])
    } else {
      setName('')
      setUrl('')
      setCategory('community')
      setServer('all')
      setLanguage('zh')
      setPlatform('web')
      setDescription('')
      setTagsText('')
      setShortCode('')
      setIconColor(COLOR_PRESETS[0])
    }
    setError('')
  }, [open, editingTool])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanUrl = normalizeUrl(url)

    if (!cleanName) {
      setError('请输入工具名称')
      return
    }
    try {
      new URL(cleanUrl)
    } catch {
      setError('请输入有效的网址（例如 https://seat.your-corp.org）')
      return
    }

    const tags = tagsText
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5)

    onSave(
      {
        name: cleanName,
        url: cleanUrl,
        category,
        server,
        language,
        platform,
        description: description.trim() || '飞行员自定义添加的常用 EVE 工具链接。',
        tags: tags.length > 0 ? tags : ['自定义'],
        shortCode: shortCode.trim().slice(0, 3) || undefined,
        iconColor,
      },
      editingTool?.id
    )
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-sky-400/25 dark:bg-[#0d1526]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {editingTool ? '编辑自定义工具' : '添加自定义 EVE 工具'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              可添加军团 SeAT / 联盟 Auth / 私有虫洞站等链接，保存在本地浏览器
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
          {error && (
            <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                工具名称 *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：军团 SeAT 认证中心"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                图标简称
              </label>
              <input
                type="text"
                maxLength={3}
                value={shortCode}
                onChange={(e) => setShortCode(e.target.value)}
                placeholder="如 ST"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              网址 URL *
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                所属分类
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {TOOL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                适用服务器
              </label>
              <select
                value={server}
                onChange={(e) => setServer(e.target.value as ServerScope)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="all">全服通用</option>
                <option value="cn">国服（晨曦/曙光）</option>
                <option value="tq">欧服（宁静）</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                语言 / 形态
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as ToolLanguage)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="zh">中文</option>
                  <option value="en">EN</option>
                  <option value="bilingual">中英</option>
                </select>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as ToolPlatform)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="web">网页</option>
                  <option value="desktop">客户端</option>
                  <option value="plugin">插件</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              用途简介
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="一句话说明这个网站的用途..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                搜索标签（逗号分隔）
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="军团, 补损, SRP"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                徽章配色
              </label>
              <div className="flex flex-wrap items-center gap-2 pt-1.5">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setIconColor(color)}
                    className={`h-6 w-6 rounded-full transition ${
                      iconColor === color
                        ? 'scale-110 ring-2 ring-sky-400 ring-offset-2 ring-offset-white dark:ring-offset-[#0d1526]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`选择颜色 ${color}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              取消
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-500/25 hover:bg-sky-400 dark:text-slate-950"
            >
              {editingTool ? (
                <>
                  <Save className="h-3.5 w-3.5" />
                  保存修改
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  添加到导航
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
