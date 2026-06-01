// 书签卡片组件 - 网格/列表视图
import { useBookmarkStore } from '../stores/bookmarkStore'
import { useSettingsStore } from '../stores/settingsStore'
import { getFaviconDomain } from '../utils/favicon'
import type { Bookmark, ViewType } from '../types'

interface BookmarkCardProps {
    bookmark: Bookmark
}

function BookmarkCard({ bookmark }: BookmarkCardProps) {
    const { navigateToFolder, loadFolder } = useBookmarkStore()
    const { settings } = useSettingsStore()

    const isFolder = !bookmark.url
    const domain = bookmark.url ? getFaviconDomain(bookmark.url) : ''
    const faviconUrl = bookmark.url
        ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`
        : ''

    const handleClick = () => {
        if (isFolder) {
            navigateToFolder(bookmark.id, bookmark.title || '未命名文件夹')
            loadFolder(bookmark.id)
        } else if (bookmark.url) {
            if (settings.openInNewTab) {
                chrome.tabs.create({ url: bookmark.url })
            } else {
                window.location.href = bookmark.url
            }
        }
    }

    return (
        <div
            onClick={handleClick}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group border border-transparent hover:border-gray-200"
        >
            <div className="w-8 h-8 flex items-center justify-center shrink-0">
                {isFolder ? (
                    <i className="fas fa-folder text-yellow-500 text-lg" />
                ) : settings.showFavicons && faviconUrl ? (
                    <img
                        src={faviconUrl}
                        alt=""
                        className="w-5 h-5"
                        onError={(e) => {
                            ;(e.target as HTMLImageElement).style.display = 'none'
                        }}
                    />
                ) : (
                    <i className="fas fa-globe text-gray-400" />
                )}
            </div>
            <div className="flex-1 min-w-0">
                <div className="text-sm text-gray-800 truncate group-hover:text-blue-600 transition-colors">
                    {bookmark.title || (isFolder ? '未命名文件夹' : '无标题')}
                </div>
                <div className="text-xs text-gray-400 truncate">
                    {isFolder ? `${bookmark.children?.length || 0} 项` : domain}
                </div>
            </div>
        </div>
    )
}

// 网格视图的书签卡片
function BookmarkGridCard({ bookmark }: BookmarkCardProps) {
    const { navigateToFolder, loadFolder } = useBookmarkStore()
    const { settings } = useSettingsStore()

    const isFolder = !bookmark.url
    const domain = bookmark.url ? getFaviconDomain(bookmark.url) : ''
    const faviconUrl = bookmark.url
        ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`
        : ''

    const handleClick = () => {
        if (isFolder) {
            navigateToFolder(bookmark.id, bookmark.title || '未命名文件夹')
            loadFolder(bookmark.id)
        } else if (bookmark.url) {
            if (settings.openInNewTab) {
                chrome.tabs.create({ url: bookmark.url })
            } else {
                window.location.href = bookmark.url
            }
        }
    }

    return (
        <div
            onClick={handleClick}
            className="flex flex-col items-center p-4 rounded-xl hover:bg-gray-50 cursor-pointer transition-all group hover:shadow-sm border border-transparent hover:border-gray-200"
        >
            <div className="w-12 h-12 flex items-center justify-center mb-2 rounded-lg bg-gray-100 group-hover:bg-white transition-colors">
                {isFolder ? (
                    <i className="fas fa-folder text-yellow-500 text-xl" />
                ) : settings.showFavicons && faviconUrl ? (
                    <img
                        src={faviconUrl}
                        alt=""
                        className="w-6 h-6"
                        onError={(e) => {
                            ;(e.target as HTMLImageElement).style.display = 'none'
                        }}
                    />
                ) : (
                    <i className="fas fa-globe text-gray-400 text-xl" />
                )}
            </div>
            <div className="text-sm text-gray-800 text-center truncate w-full group-hover:text-blue-600 transition-colors">
                {bookmark.title || (isFolder ? '未命名文件夹' : '无标题')}
            </div>
            <div className="text-xs text-gray-400 truncate w-full text-center">
                {isFolder ? `${bookmark.children?.length || 0} 项` : domain}
            </div>
        </div>
    )
}

// 书签列表视图
interface BookmarkViewProps {
    bookmarks: Bookmark[]
    view: ViewType
    itemsPerRow: number
    isLoading: boolean
}

export function BookmarkView({ bookmarks, view, itemsPerRow, isLoading }: BookmarkViewProps) {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-3" />
                <p className="text-sm">正在加载书签...</p>
            </div>
        )
    }

    if (bookmarks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <i className="fas fa-inbox text-4xl mb-3" />
                <p className="text-sm">此文件夹为空</p>
            </div>
        )
    }

    if (view === 'list') {
        return (
            <div className="space-y-0.5">
                {bookmarks.map((bookmark) => (
                    <BookmarkCard key={bookmark.id} bookmark={bookmark} />
                ))}
            </div>
        )
    }

    // Grid view
    return (
        <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${itemsPerRow}, minmax(0, 1fr))` }}
        >
            {bookmarks.map((bookmark) => (
                <BookmarkGridCard key={bookmark.id} bookmark={bookmark} />
            ))}
        </div>
    )
}
