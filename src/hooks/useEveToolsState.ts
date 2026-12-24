import { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_EVE_TOOLS } from '../data/tools'
import type {
  BackupPayload,
  CategoryId,
  EveTool,
  QuickFilterMode,
  RecentVisit,
  ServerScope,
  ThemeMode,
  ViewDensity,
} from '../types/tool'
import { useLocalStorage } from './useLocalStorage'
import { useSiteHealth } from './useSiteHealth'
import {
  readSkipOutbound,
  subscribeSkipOutbound,
  writeSkipOutbound,
} from '../utils/outbound'
import {
  applyThemeToDocument,
  readSyncedTheme,
  subscribeThemeSync,
  writeSyncedTheme,
} from '../utils/theme'

const STORAGE_KEYS = {
  favorites: 'eve-tools:favorites:v1',
  recents: 'eve-tools:recents:v1',
  customTools: 'eve-tools:custom-tools:v1',
  density: 'eve-tools:density:v1',
} as const

export type NavSection =
  | 'all'
  | 'favorites'
  | 'recent'
  | 'custom'
  | CategoryId

const MAX_RECENT_ITEMS = 16

export function useEveToolsState() {
  const [favorites, setFavorites] = useLocalStorage<string[]>(
    STORAGE_KEYS.favorites,
    ['ceve-market', 'janice', 'dotlan', 'zkillboard', 'huiji-wiki', 'pyfa']
  )
  const [recents, setRecents] = useLocalStorage<RecentVisit[]>(
    STORAGE_KEYS.recents,
    []
  )
  const [customTools, setCustomTools] = useLocalStorage<EveTool[]>(
    STORAGE_KEYS.customTools,
    []
  )
  const [theme, setTheme] = useState<ThemeMode>(readSyncedTheme)
  const [skipOutboundConfirm, setSkipOutboundConfirm] =
    useState<boolean>(readSkipOutbound)
  const [density, setDensity] = useLocalStorage<ViewDensity>(
    STORAGE_KEYS.density,
    'comfortable'
  )

  const [searchQuery, setSearchQuery] = useState('')
  const [serverFilter, setServerFilter] = useState<'any' | ServerScope>('any')
  const [quickFilter, setQuickFilter] = useState<QuickFilterMode>('all')
  const [activeNav, setActiveNav] = useState<NavSection>('all')
  const { healthMap, summary: healthSummary } = useSiteHealth()

  // Sync dark/light class to <html> & listen for cross-site / bfcache theme changes
  useEffect(() => {
    applyThemeToDocument(theme)
  }, [theme])

  useEffect(() => {
    return subscribeThemeSync(setTheme)
  }, [])

  useEffect(() => {
    return subscribeSkipOutbound(setSkipOutboundConfirm)
  }, [])

  const allTools = useMemo<EveTool[]>(
    () => [...customTools, ...DEFAULT_EVE_TOOLS],
    [customTools]
  )

  const toolMap = useMemo(() => {
    const map = new Map<string, EveTool>()
    for (const tool of allTools) {
      map.set(tool.id, tool)
    }
    return map
  }, [allTools])

  const favoriteSet = useMemo(() => new Set(favorites), [favorites])

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((id) => toolMap.get(id))
        .filter((tool): tool is EveTool => Boolean(tool)),
    [favorites, toolMap]
  )

  const recentTools = useMemo(
    () =>
      recents
        .map((entry) => {
          const tool = toolMap.get(entry.toolId)
          return tool ? { ...entry, tool } : null
        })
        .filter(
          (item): item is RecentVisit & { tool: EveTool } => item !== null
        ),
    [recents, toolMap]
  )

  const filteredTools = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    const tokens = normalizedQuery ? normalizedQuery.split(/\s+/) : []

    return allTools.filter((tool) => {
      // Nav view filter for special views
      if (activeNav === 'favorites' && !favoriteSet.has(tool.id)) return false
      if (activeNav === 'custom' && !tool.isCustom) return false
      if (activeNav === 'recent') {
        const visited = recents.some((r) => r.toolId === tool.id)
        if (!visited) return false
      }

      // Server filter
      if (serverFilter !== 'any') {
        if (serverFilter === 'all' && tool.server !== 'all') return false
        if (serverFilter === 'tq' && tool.server !== 'tq' && tool.server !== 'all') {
          return false
        }
        if (serverFilter === 'cn' && tool.server !== 'cn' && tool.server !== 'all') {
          return false
        }
      }

      // Quick attribute filter
      if (quickFilter === 'zh' && tool.language === 'en') return false
      if (quickFilter === 'desktop' && tool.platform !== 'desktop') return false
      if (quickFilter === 'opensource' && !tool.openSource) return false
      if (quickFilter === 'featured' && !tool.featured) return false
      if (
        quickFilter === 'direct' &&
        healthMap[tool.id]?.chinaDirect !== 'direct' &&
        healthMap[tool.id]?.chinaDirect !== 'slow'
      ) {
        return false
      }
      if (quickFilter === 'slow' && healthMap[tool.id]?.chinaDirect !== 'slow') return false
      if (quickFilter === 'proxy' && healthMap[tool.id]?.chinaDirect !== 'proxy') return false
      if (quickFilter === 'available' && healthMap[tool.id]?.available !== 'up') return false

      // Multi-token search across name, enName, url, description, tags, keywords
      if (tokens.length > 0) {
        const haystack = [
          tool.name,
          tool.enName ?? '',
          tool.url,
          tool.description,
          tool.detail ?? '',
          tool.serverNote ?? '',
          ...tool.tags,
          ...(tool.keywords ?? []),
        ]
          .join(' ')
          .toLowerCase()

        for (const token of tokens) {
          if (!haystack.includes(token)) return false
        }
      }

      return true
    })
  }, [allTools, activeNav, favoriteSet, recents, serverFilter, quickFilter, searchQuery, healthMap])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const tool of filteredTools) {
      counts[tool.category] = (counts[tool.category] ?? 0) + 1
    }
    return counts
  }, [filteredTools])

  const toggleFavorite = useCallback(
    (toolId: string) => {
      setFavorites((prev) =>
        prev.includes(toolId)
          ? prev.filter((id) => id !== toolId)
          : [toolId, ...prev]
      )
    },
    [setFavorites]
  )

  const recordVisit = useCallback(
    (toolId: string) => {
      setRecents((prev) => {
        const existing = prev.find((item) => item.toolId === toolId)
        const next: RecentVisit = {
          toolId,
          visitedAt: Date.now(),
          count: (existing?.count ?? 0) + 1,
        }
        return [next, ...prev.filter((item) => item.toolId !== toolId)].slice(
          0,
          MAX_RECENT_ITEMS
        )
      })
    },
    [setRecents]
  )

  const clearRecents = useCallback(() => {
    setRecents([])
  }, [setRecents])

  const addCustomTool = useCallback(
    (toolInput: Omit<EveTool, 'id' | 'isCustom' | 'createdAt'>) => {
      const newTool: EveTool = {
        ...toolInput,
        id: `custom-${Date.now().toString(36)}`,
        isCustom: true,
        createdAt: Date.now(),
      }
      setCustomTools((prev) => [newTool, ...prev])
      return newTool
    },
    [setCustomTools]
  )

  const updateCustomTool = useCallback(
    (toolId: string, patch: Partial<EveTool>) => {
      setCustomTools((prev) =>
        prev.map((item) => (item.id === toolId ? { ...item, ...patch } : item))
      )
    },
    [setCustomTools]
  )

  const deleteCustomTool = useCallback(
    (toolId: string) => {
      setCustomTools((prev) => prev.filter((item) => item.id !== toolId))
      setFavorites((prev) => prev.filter((id) => id !== toolId))
      setRecents((prev) => prev.filter((item) => item.toolId !== toolId))
    },
    [setCustomTools, setFavorites, setRecents]
  )

  const exportBackup = useCallback((): BackupPayload => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      favorites,
      recents,
      customTools,
    }
  }, [favorites, recents, customTools])

  const importBackup = useCallback(
    (payload: BackupPayload) => {
      if (Array.isArray(payload.favorites)) {
        setFavorites(payload.favorites.filter((x) => typeof x === 'string'))
      }
      if (Array.isArray(payload.recents)) {
        setRecents(
          payload.recents.filter(
            (x) =>
              x &&
              typeof x.toolId === 'string' &&
              typeof x.visitedAt === 'number'
          )
        )
      }
      if (Array.isArray(payload.customTools)) {
        setCustomTools(
          payload.customTools
            .filter((x) => x && typeof x.id === 'string' && typeof x.url === 'string')
            .map((x) => ({ ...x, isCustom: true }))
        )
      }
    },
    [setFavorites, setRecents, setCustomTools]
  )

  const resetAllLocalData = useCallback(() => {
    setFavorites(['ceve-market', 'janice', 'dotlan', 'zkillboard', 'huiji-wiki', 'pyfa'])
    setRecents([])
    setCustomTools([])
  }, [setFavorites, setRecents, setCustomTools])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark'
      writeSyncedTheme(next)
      applyThemeToDocument(next)
      return next
    })
  }, [])

  const toggleDensity = useCallback(() => {
    setDensity((prev) => (prev === 'comfortable' ? 'compact' : 'comfortable'))
  }, [setDensity])

  const toggleSkipOutboundConfirm = useCallback(() => {
    setSkipOutboundConfirm((prev) => {
      const next = !prev
      writeSkipOutbound(next)
      return next
    })
  }, [])

  return {
    allTools,
    filteredTools,
    favoriteTools,
    favoriteSet,
    recentTools,
    customTools,
    categoryCounts,
    healthMap,
    healthSummary,
    theme,
    density,
    skipOutboundConfirm,
    searchQuery,
    serverFilter,
    quickFilter,
    activeNav,
    setSearchQuery,
    setServerFilter,
    setQuickFilter,
    setActiveNav,
    toggleFavorite,
    recordVisit,
    clearRecents,
    addCustomTool,
    updateCustomTool,
    deleteCustomTool,
    exportBackup,
    importBackup,
    resetAllLocalData,
    toggleTheme,
    toggleDensity,
    toggleSkipOutboundConfirm,
  }
}
