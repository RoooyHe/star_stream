// Project-specific type definitions

export interface Settings {
    background: 'color' | 'gradient' | 'image';
    backgroundColor: string;
    gradientColor1: string;
    gradientColor2: string;
    backgroundImageUrl: string;
    itemsPerRow: number;
    defaultView: 'grid' | 'list' | 'todo';
    showFavicons: boolean;
    openInNewTab: boolean;
    defaultSearchEngine: 'bookmarks' | 'baidu' | 'google' | 'bing' | 'duckduckgo';
}

export interface Bookmark {
    id: string;
    url?: string;
    title: string;
    children?: Bookmark[];
}

export interface Festival {
    name: string;
    month: number;
    day: number;
    isLunar?: boolean;
}

export interface LunarDate {
    lunarYear: number;
    lunarMonth: number;
    lunarDay: number;
    isLeap: boolean;
}

export interface SolarDate {
    year: number;
    month: number;
    day: number;
}

export interface Task {
    id: number;
    text: string;
    completed: boolean;
    parentId: number | null;
    children: Task[];
    createdAt: string;
    completedAt: string | null;
    ddl: string | null;
}

export interface WeeklyTodos {
    [weekNumber: number]: Task[];
}