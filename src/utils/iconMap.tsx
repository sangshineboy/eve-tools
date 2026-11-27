import {
  BookOpen,
  Compass,
  Cpu,
  Crosshair,
  Factory,
  Globe,
  ShieldAlert,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  TrendingUp,
  Crosshair,
  Factory,
  Compass,
  ShieldAlert,
  Cpu,
  BookOpen,
  Globe,
  Users,
}

export function getCategoryIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Globe
}

export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  const minute = 60_000
  const hour = 3_600_000
  const day = 86_400_000

  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`
  return new Date(timestamp).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
  })
}
