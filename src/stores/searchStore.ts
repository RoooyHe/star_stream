// 搜索状态管理
import { create } from 'zustand'
import type { SearchEngine } from '../types'
import { SEARCH_ENGINE_URLS } from '../types'

interface SearchState {
    query: string
    engine: SearchEngine
    selectedEngineIndex: number
    isEnginesListOpen: boolean

    setQuery: (query: string) => void
    setEngine: (engine: SearchEngine) => void
    setSelectedEngineIndex: (index: number) => void
    toggleEnginesList: () => void
    closeEnginesList: () => void
    performWebSearch: (query?: string) => void
}

export const useSearchStore = create<SearchState>((set, get) => ({
    query: '',
    engine: 'baidu',
    selectedEngineIndex: -1,
    isEnginesListOpen: false,

    setQuery: (query: string) => set({ query }),

    setEngine: (engine: SearchEngine) => set({ engine, isEnginesListOpen: false, selectedEngineIndex: -1 }),

    setSelectedEngineIndex: (index: number) => set({ selectedEngineIndex: index }),

    toggleEnginesList: () => set((state) => ({ isEnginesListOpen: !state.isEnginesListOpen })),

    closeEnginesList: () => set({ isEnginesListOpen: false, selectedEngineIndex: -1 }),

    performWebSearch: (query?: string) => {
        const { engine } = get()
        const searchTerm = query || get().query
        if (!searchTerm) return

        if (engine === 'bookmarks') {
            // 书签搜索由 bookmarkStore 处理，不在此执行
            return
        }

        const searchUrl = SEARCH_ENGINE_URLS[engine]
        if (searchUrl) {
            const url = searchUrl + encodeURIComponent(searchTerm)
            chrome.tabs.create({ url })
        }
    },
}))
