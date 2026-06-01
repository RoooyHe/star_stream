// StarStream 类型定义

export type SearchEngine = 'bookmarks' | 'baidu' | 'google' | 'bing' | 'duckduckgo'
export type ViewType = 'grid' | 'list' | 'todo'
export type BackgroundType = 'color' | 'gradient' | 'image'

export interface Settings {
    background: BackgroundType
    backgroundColor: string
    gradientColor1: string
    gradientColor2: string
    backgroundImageUrl: string
    itemsPerRow: number
    defaultView: ViewType
    showFavicons: boolean
    openInNewTab: boolean
    defaultSearchEngine: SearchEngine
}

export interface Bookmark {
    id: string
    title: string
    url?: string
    children?: Bookmark[]
}

export interface Festival {
    name: string
    month: number
    day: number
    isLunar?: boolean
}

export interface LunarDate {
    year: number
    month: number
    day: number
    isLeap: boolean
    leapMonth: number
}

export interface SolarDate {
    year: number
    month: number
    day: number
}

export interface Task {
    id: number
    text: string
    completed: boolean
    parentId: number | null
    children: Task[]
    createdAt: string
    completedAt: string | null
    ddl: string | null
}

export interface WeeklyTodos {
    [weekNumber: number]: Task[]
}

// 搜索引擎URL映射
export const SEARCH_ENGINE_URLS: Record<Exclude<SearchEngine, 'bookmarks'>, string> = {
    google: 'https://www.google.com/search?q=',
    bing: 'https://www.bing.com/search?q=',
    baidu: 'https://www.baidu.com/s?wd=',
    duckduckgo: 'https://duckduckgo.com/?q=',
}

// 节日列表
export const FESTIVALS: readonly Festival[] = [
    { name: '元旦', month: 1, day: 1 },
    { name: '情人节', month: 2, day: 14 },
    { name: '春节', isLunar: true, month: 1, day: 1 },
    { name: '元宵节', isLunar: true, month: 1, day: 15 },
    { name: '清明节', month: 4, day: 5 },
    { name: '劳动节', month: 5, day: 1 },
    { name: '端午节', isLunar: true, month: 5, day: 5 },
    { name: '七夕节', isLunar: true, month: 7, day: 7 },
    { name: '中秋节', isLunar: true, month: 8, day: 15 },
    { name: '国庆节', month: 10, day: 1 },
    { name: '重阳节', isLunar: true, month: 9, day: 9 },
    { name: '圣诞节', month: 12, day: 25 },
] as const

// 默认设置
export const DEFAULT_SETTINGS: Settings = {
    background: 'color',
    backgroundColor: '#f5f5f5',
    gradientColor1: '#4285f4',
    gradientColor2: '#0f9d58',
    backgroundImageUrl: '',
    itemsPerRow: 5,
    defaultView: 'grid',
    showFavicons: true,
    openInNewTab: true,
    defaultSearchEngine: 'baidu',
}
