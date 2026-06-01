// 书签状态管理
import { create } from 'zustand'
import type { Bookmark, ViewType } from '../types'

interface FolderPathItem {
    id: string
    title: string
}

interface BookmarkState {
    bookmarks: Bookmark[]
    currentFolderId: string
    folderPath: FolderPathItem[]
    currentView: ViewType
    searchQuery: string
    isLoading: boolean

    loadFolder: (folderId: string) => Promise<void>
    searchBookmarks: (query: string) => Promise<void>
    setView: (view: ViewType) => void
    navigateToFolder: (folderId: string, folderTitle: string) => void
    navigateToPathIndex: (index: number) => void
}

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
    bookmarks: [],
    currentFolderId: '1',
    folderPath: [{ id: '1', title: '书签栏' }],
    currentView: 'grid',
    searchQuery: '',
    isLoading: false,

    loadFolder: async (folderId: string) => {
        set({ isLoading: true, currentFolderId: folderId, searchQuery: '' })
        return new Promise<void>((resolve) => {
            chrome.bookmarks.getSubTree(folderId, (results) => {
                if (results && results[0]) {
                    const node = results[0]
                    const bookmarks: Bookmark[] = (node.children || []).map((child) => ({
                        id: child.id,
                        title: child.title,
                        url: child.url,
                        children: child.children
                            ? child.children.map((c) => ({
                                  id: c.id,
                                  title: c.title,
                                  url: c.url,
                              }))
                            : undefined,
                    }))
                    set({
                        bookmarks,
                        isLoading: false,
                    })
                } else {
                    set({ bookmarks: [], isLoading: false })
                }
                resolve()
            })
        })
    },

    searchBookmarks: async (query: string) => {
        if (!query.trim()) {
            // 空查询则重新加载当前文件夹
            const { currentFolderId, loadFolder } = get()
            await loadFolder(currentFolderId)
            return
        }
        set({ isLoading: true, searchQuery: query })
        return new Promise<void>((resolve) => {
            chrome.bookmarks.search(query, (results) => {
                const bookmarks: Bookmark[] = results
                    .filter((r) => r.url) // 只保留有URL的书签(排除文件夹)
                    .map((r) => ({
                        id: r.id,
                        title: r.title,
                        url: r.url,
                    }))
                set({
                    bookmarks,
                    isLoading: false,
                })
                resolve()
            })
        })
    },

    setView: (view: ViewType) => {
        set({ currentView: view })
    },

    navigateToFolder: (folderId: string, folderTitle: string) => {
        set((state) => ({
            currentFolderId: folderId,
            folderPath: [...state.folderPath, { id: folderId, title: folderTitle }],
        }))
    },

    navigateToPathIndex: (index: number) => {
        set((state) => {
            const newPath = state.folderPath.slice(0, index + 1)
            const targetFolder = newPath[newPath.length - 1]
            return {
                folderPath: newPath,
                currentFolderId: targetFolder.id,
            }
        })
    },
}))
