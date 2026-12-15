import { useEffect, useMemo, useState } from 'react'
import type { EveTool } from '../types/tool'

type ToolIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

interface ToolIconProps {
  tool: Pick<EveTool, 'id' | 'name' | 'url' | 'iconUrl' | 'iconColor' | 'shortCode'>
  size?: ToolIconSize
  className?: string
  assetBasePrefix?: string
}

const SIZE_CLASSES: Record<
  ToolIconSize,
  { box: string; img: string; text: string; radius: string }
> = {
  xs: {
    box: 'h-4 w-4',
    img: 'h-3.5 w-3.5',
    text: 'text-[8px]',
    radius: 'rounded-[4px]',
  },
  sm: {
    box: 'h-7 w-7',
    img: 'h-5 w-5',
    text: 'text-[10px]',
    radius: 'rounded-md',
  },
  md: {
    box: 'h-9 w-9',
    img: 'h-6 w-6',
    text: 'text-xs',
    radius: 'rounded-xl',
  },
  lg: {
    box: 'h-11 w-11',
    img: 'h-7 w-7',
    text: 'text-sm',
    radius: 'rounded-xl',
  },
  xl: {
    box: 'h-12 w-12',
    img: 'h-8 w-8',
    text: 'text-base',
    radius: 'rounded-xl',
  },
}

function normalizeIconPath(iconUrl: string, assetBasePrefix?: string): string {
  if (!assetBasePrefix) return iconUrl
  if (iconUrl.startsWith('./')) {
    return `${assetBasePrefix.replace(/\/+$/, '')}/${iconUrl.slice(2)}`
  }
  return iconUrl
}

function buildCandidates(
  url: string,
  iconUrl?: string,
  assetBasePrefix?: string
): string[] {
  const list: string[] = []
  if (iconUrl) {
    list.push(normalizeIconPath(iconUrl, assetBasePrefix))
  }
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      if (!iconUrl) {
        list.push(`${parsed.origin}/favicon.ico`)
        list.push(`https://icons.duckduckgo.com/ip3/${parsed.hostname}.ico`)
      }
    }
  } catch {
    // Invalid URL; fallback directly to monogram
  }
  return list
}

export function ToolIcon({
  tool,
  size = 'lg',
  className = '',
  assetBasePrefix,
}: ToolIconProps) {
  const candidates = useMemo(
    () => buildCandidates(tool.url, tool.iconUrl, assetBasePrefix),
    [tool.url, tool.iconUrl, assetBasePrefix]
  )
  const [candidateIndex, setCandidateIndex] = useState(0)

  useEffect(() => {
    setCandidateIndex(0)
  }, [tool.id, tool.url, tool.iconUrl])

  const preset = SIZE_CLASSES[size]
  const badgeColor = tool.iconColor ?? '#0ea5e9'
  const monogram =
    tool.shortCode ??
    tool.name
      .replace(/[^A-Za-z0-9\u4e00-\u9fa5]/g, '')
      .slice(0, 2)
      .toUpperCase()

  const activeSrc = candidates[candidateIndex]

  if (!activeSrc) {
    return (
      <span
        className={`relative flex shrink-0 items-center justify-center border font-bold tracking-tight text-white shadow-sm ${preset.box} ${preset.radius} ${preset.text} ${className}`}
        style={{
          background: `linear-gradient(135deg, ${badgeColor}, ${badgeColor}bb)`,
          borderColor: `${badgeColor}80`,
          boxShadow: size === 'xs' ? undefined : `0 6px 16px -8px ${badgeColor}99`,
        }}
      >
        <span>{monogram}</span>
      </span>
    )
  }

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-slate-200/90 bg-slate-100/95 shadow-xs dark:border-slate-700/80 dark:bg-slate-800/90 ${preset.box} ${preset.radius} ${className}`}
      style={{
        boxShadow:
          size === 'xs' ? undefined : `0 6px 16px -10px ${badgeColor}88`,
      }}
    >
      <img
        src={activeSrc}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setCandidateIndex((i) => i + 1)}
        className={`object-contain ${preset.img} rounded-sm drop-shadow-[0_1px_1.5px_rgba(15,23,42,0.22)] dark:drop-shadow-[0_0_2px_rgba(255,255,255,0.22)]`}
      />
    </span>
  )
}
