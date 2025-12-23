// Type definitions for Chrome Extension APIs
export interface BookmarkTreeNode {
    id: string;
    parentId?: string;
    index?: number;
    url?: string;
    title: string;
    dateAdded?: number;
    dateGroupModified?: number;
    children?: BookmarkTreeNode[];
}

export interface ChromeBookmarks {
    getTree(callback: (results: BookmarkTreeNode[]) => void): void;

    getSubTree(id: string, callback: (results: BookmarkTreeNode[]) => void): void;

    search(query: string | object, callback: (results: BookmarkTreeNode[]) => void): void;
}

export interface ChromeStorage {
    sync: {
        get(keys: string | string[] | object | null, callback: (items: { [key: string]: any }) => void): void;
        set(items: { [key: string]: any }, callback?: () => void): void;
    };
}

export interface ChromeRuntime {
    onInstalled: {
        addListener(callback: (details: { reason: string; previousVersion?: string; id?: string }) => void): void;
    };

    getURL(path: string): string;
}

export interface ChromeTabs {
    create(properties: { url: string }, callback?: (tab: any) => void): void;
}

declare global {
    interface Window {
        chrome: {
            bookmarks: ChromeBookmarks;
            storage: ChromeStorage;
            runtime: ChromeRuntime;
            tabs: ChromeTabs;
        };
    }
}