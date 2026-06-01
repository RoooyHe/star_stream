// 搜索栏组件
import { useState, useRef, useEffect } from 'react'
import { useSearchStore } from '../stores/searchStore'
import { useBookmarkStore } from '../stores/bookmarkStore'
import type { SearchEngine } from '../types'

const ENGINE_ICONS: Record<SearchEngine, string> = {
    bookmarks: 'fas fa-bookmark',
    baidu: 'fas fa-search',
    google: 'fas fa-search',
    bing: 'fas fa-search',
    duckduckgo: 'fas fa-search',
}

const ENGINE_LABELS: Record<SearchEngine, string> = {
    bookmarks: '在书签中搜索',
    baidu: '使用百度搜索',
    google: '使用Google搜索',
    bing: '使用Bing搜索',
    duckduckgo: '使用DuckDuckGo搜索',
}

export function SearchBar() {
    const { query, engine, isEnginesListOpen, setQuery, setEngine, toggleEnginesList, closeEnginesList, performWebSearch } =
        useSearchStore()
    const { searchBookmarks } = useBookmarkStore()
    const [inputValue, setInputValue] = useState(query)
    const listRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    // 点击外部关闭引擎列表
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (listRef.current && !listRef.current.contains(e.target as Node)) {
                closeEnginesList()
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [closeEnginesList])

    const handleSearch = () => {
        const term = inputValue.trim()
        if (!term) return

        setQuery(term)
        if (engine === 'bookmarks') {
            searchBookmarks(term)
        } else {
            performWebSearch(term)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch()
        }
    }

    const handleEngineSelect = (eng: SearchEngine) => {
        setEngine(eng)
        inputRef.current?.focus()
    }

    return (
        <div className="relative flex-1 max-w-2xl" ref={listRef}>
            <div className="flex items-center bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <button
                    onClick={toggleEnginesList}
                    className="px-3 py-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
                    title="选择搜索引擎"
                >
                    <i className="fas fa-search" />
                </button>
                <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="搜索书签或网络..."
                    className="flex-1 py-2.5 pr-4 outline-none text-gray-700 placeholder-gray-400 text-sm"
                />
            </div>

            {isEnginesListOpen && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="px-3 py-2 text-xs text-gray-500 border-b border-gray-100">选择搜索引擎：</div>
                    <div className="py-1">
                        {(Object.keys(ENGINE_LABELS) as SearchEngine[]).map((eng) => (
                            <button
                                key={eng}
                                onClick={() => handleEngineSelect(eng)}
                                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${
                                    eng === engine ? 'text-blue-600 bg-blue-50' : 'text-gray-700'
                                }`}
                            >
                                <i className={ENGINE_ICONS[eng]} />
                                {ENGINE_LABELS[eng]}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
