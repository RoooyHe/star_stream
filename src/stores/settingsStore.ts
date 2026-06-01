// 设置状态管理
import { create } from 'zustand'
import type { Settings, SearchEngine, BackgroundType } from '../types'
import { DEFAULT_SETTINGS } from '../types'

const SETTINGS_KEY = 'starStreamSettings'

interface SettingsState {
    settings: Settings
    isPanelOpen: boolean
    currentSearchEngine: SearchEngine
    load: () => Promise<void>
    update: (partial: Partial<Settings>) => void
    save: () => Promise<void>
    reset: () => Promise<void>
    togglePanel: () => void
    setBackground: (type: BackgroundType) => void
    setSearchEngine: (engine: SearchEngine) => void
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
    settings: { ...DEFAULT_SETTINGS },
    isPanelOpen: false,
    currentSearchEngine: 'baidu',

    load: async () => {
        return new Promise<void>((resolve) => {
            chrome.storage.sync.get(SETTINGS_KEY, (data) => {
                if (data[SETTINGS_KEY]) {
                    const loaded = { ...DEFAULT_SETTINGS, ...data[SETTINGS_KEY] } as Settings
                    set({
                        settings: loaded,
                        currentSearchEngine: loaded.defaultSearchEngine || 'baidu',
                    })
                }
                resolve()
            })
        })
    },

    update: (partial) => {
        set((state) => ({
            settings: { ...state.settings, ...partial },
        }))
    },

    save: async () => {
        const { settings, currentSearchEngine } = get()
        const toSave = { ...settings, defaultSearchEngine: currentSearchEngine }
        return new Promise<void>((resolve) => {
            chrome.storage.sync.set({ [SETTINGS_KEY]: toSave }, () => {
                set({ settings: toSave })
                resolve()
            })
        })
    },

    reset: async () => {
        return new Promise<void>((resolve) => {
            set({
                settings: { ...DEFAULT_SETTINGS },
                currentSearchEngine: DEFAULT_SETTINGS.defaultSearchEngine,
            })
            chrome.storage.sync.set({ [SETTINGS_KEY]: DEFAULT_SETTINGS }, () => {
                resolve()
            })
        })
    },

    togglePanel: () => {
        set((state) => ({ isPanelOpen: !state.isPanelOpen }))
    },

    setBackground: (type: BackgroundType) => {
        set((state) => ({
            settings: { ...state.settings, background: type },
        }))
    },

    setSearchEngine: (engine: SearchEngine) => {
        set({ currentSearchEngine: engine })
    },
}))
